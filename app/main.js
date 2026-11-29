// DealHound boot — one job: wire the page together. It builds the filter
// controls, renders the list, and routes between the list (#/) and one
// deal's page (#/deal/<id>). All data lives in data.js; all filtering in
// filters.js; all HTML in render.js.

import { CHECKED_AT, CATEGORIES, DEALS, SALE_NOTE, STORES, money } from "./data.js";
import { applyFilters, emptyFilters, totals, SORTS } from "./filters.js";
import { dealCard, dealDetail, emptyState } from "./render.js";

const state = emptyFilters();
const listEl = document.getElementById("deal-list");
const countEl = document.getElementById("result-count");
const statsEl = document.getElementById("stats");
const detailEl = document.getElementById("deal-detail");
const searchEl = document.getElementById("search");
const chipsEl = document.getElementById("category-chips");
const storeEl = document.getElementById("store-filter");
const pctEl = document.getElementById("discount-filter");
const sortEl = document.getElementById("sort-filter");

function renderStats() {
  const t = totals(DEALS);
  statsEl.innerHTML =
    "<strong>" +
    t.count +
    " verified deals</strong> · " +
    t.stores +
    " stores · average " +
    t.avgPct +
    "% off · <strong>" +
    money(t.savedTotal) +
    " total savings</strong> · all prices checked " +
    CHECKED_AT;
}

function renderChips() {
  chipsEl.innerHTML = CATEGORIES.map(
    (c) =>
      '<button type="button" class="chip' +
      (state.category === c ? " active" : "") +
      '" data-cat="' +
      c +
      '">' +
      c +
      "</button>",
  ).join("");
  chipsEl.querySelectorAll(".chip").forEach((b) =>
    b.addEventListener("click", () => {
      state.category = b.dataset.cat;
      renderChips();
      renderList();
    }),
  );
}

function renderList() {
  const shown = applyFilters(DEALS, state);
  listEl.innerHTML = shown.length
    ? shown.map(dealCard).join("")
    : emptyState();
  countEl.textContent =
    shown.length +
    " of " +
    DEALS.length +
    " deals" +
    (state.q || state.category !== "All" || state.store !== "All" || state.minPct > 0
      ? " match your filters"
      : " — sorted by best deal first");
}

function renderRoute() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    const deal = DEALS.find((d) => d.id === m[1]);
    if (deal) {
      detailEl.innerHTML = dealDetail(deal);
      detailEl.hidden = false;
      listEl.hidden = true;
      countEl.textContent = "";
      window.scrollTo(0, 0);
      return;
    }
  }
  detailEl.hidden = true;
  detailEl.innerHTML = "";
  listEl.hidden = false;
  renderList();
  window.scrollTo(0, 0);
}

function fillSelect(el, options, labels) {
  el.innerHTML = options
    .map((v) => '<option value="' + v + '">' + (labels ? labels[v] : v) + "</option>")
    .join("");
}

fillSelect(storeEl, STORES);
fillSelect(pctEl, ["0", "15", "25", "40", "50"], {
  0: "Any discount",
  15: "15% off or more",
  25: "25% off or more",
  40: "40% off or more",
  50: "50% off or more",
});
fillSelect(sortEl, Object.keys(SORTS), SORTS);

searchEl.addEventListener("input", () => {
  state.q = searchEl.value;
  renderList();
});
storeEl.addEventListener("change", () => {
  state.store = storeEl.value;
  renderList();
});
pctEl.addEventListener("change", () => {
  state.minPct = Number(pctEl.value);
  renderList();
});
sortEl.addEventListener("change", () => {
  state.sort = sortEl.value;
  renderList();
});
window.addEventListener("hashchange", renderRoute);

document.getElementById("sale-note").textContent = SALE_NOTE;
renderStats();
renderChips();
renderRoute();
