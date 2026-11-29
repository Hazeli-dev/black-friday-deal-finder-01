// DealHound filters — one job: take the deal list and a filter state and
// return the deals to show, in the chosen order. No DOM here, so the logic
// is testable on its own.

import { discountPct, saved } from "./data.js";

export const SORTS = {
  "best-deal": "Best deal first",
  "biggest-saving": "Biggest $ saving",
  "lowest-price": "Lowest price",
  "biggest-pct": "Biggest % off",
};

export function emptyFilters() {
  return { q: "", category: "All", store: "All", minPct: 0, sort: "best-deal" };
}

const SIGNAL_RANK = { "new-low": 0, strong: 1, fair: 2, "small-but-real": 3 };

// Deterministic order: ties on the main key used to fall back on the
// array's original order, so equal deals could swap places between
// renders. Break every tie on % off, then on dollars saved, then on name.
const tiebreak = (a, b) =>
  discountPct(b) - discountPct(a) || saved(b) - saved(a) ||
  a.name.localeCompare(b.name);

export function applyFilters(deals, f) {
  const q = f.q.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (f.category !== "All" && d.category !== f.category) return false;
    if (f.store !== "All" && d.store !== f.store) return false;
    if (discountPct(d) < f.minPct) return false;
    if (q) {
      const hay = (d.name + " " + d.store + " " + d.category).toLowerCase();
      if (!q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  });
  const by = {
    "best-deal": (a, b) =>
      SIGNAL_RANK[a.signal] - SIGNAL_RANK[b.signal] ||
      discountPct(b) - discountPct(a) ||
      saved(b) - saved(a) ||
      a.name.localeCompare(b.name),
    "biggest-saving": (a, b) => saved(b) - saved(a) || tiebreak(a, b),
    "lowest-price": (a, b) => a.sale - b.sale || tiebreak(a, b),
    "biggest-pct": (a, b) => discountPct(b) - discountPct(a) || tiebreak(a, b),
  }[f.sort] || (() => 0);
  return [...out].sort(by);
}

export function totals(deals) {
  const n = deals.length;
  const save = deals.reduce((s, d) => s + saved(d), 0);
  const pct = n
    ? Math.round(deals.reduce((s, d) => s + discountPct(d), 0) / n)
    : 0;
  const stores = [...new Set(deals.map((d) => d.store))].length;
  return { count: n, savedTotal: save, avgPct: pct, stores };
}
