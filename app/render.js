// DealHound render — one job: turn deals into HTML strings for the list
// and the detail page. It never touches the network and never fetches
// anything; every link it writes is a plain <a href> to the store.

import { discountPct, money, saved, SIGNAL_LABEL } from "./data.js";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function signalBadge(signal) {
  return (
    '<span class="signal signal-' +
    signal +
    '">' +
    esc(SIGNAL_LABEL[signal]) +
    "</span>"
  );
}

export function dealCard(d) {
  const pct = discountPct(d);
  return (
    '<article class="card" data-id="' +
    esc(d.id) +
    '">' +
    '<div class="card-top"><span class="store">' +
    esc(d.store) +
    '</span><span class="cat">' +
    esc(d.category) +
    "</span></div>" +
    '<h3 class="card-name"><a href="#/deal/' +
    esc(d.id) +
    '">' +
    esc(d.name) +
    "</a></h3>" +
    '<div class="price-row"><span class="sale">' +
    money(d.sale) +
    '</span><span class="regular">' +
    money(d.regular) +
    '</span><span class="pct">-' +
    pct +
    "%</span></div>" +
    '<div class="save-line">You save ' +
    money(saved(d)) +
    " " +
    signalBadge(d.signal) +
    "</div>" +
    '<p class="evidence">' +
    esc(d.evidence) +
    "</p>" +
    '<div class="meta">Checked ' +
    esc(d.checked) +
    " · " +
    esc(d.source) +
    "</div>" +
    '<a class="buy" href="' +
    esc(d.url) +
    '" target="_blank" rel="noopener">View at ' +
    esc(d.store) +
    " &rarr;</a>" +
    "</article>"
  );
}

export function dealDetail(d) {
  const pct = discountPct(d);
  return (
    '<article class="detail">' +
    '<p class="crumbs"><a href="#/">&larr; All deals</a> · ' +
    esc(d.category) +
    " · " +
    esc(d.store) +
    "</p>" +
    '<h2 class="detail-name">' +
    esc(d.name) +
    "</h2>" +
    '<div class="detail-price"><span class="sale big">' +
    money(d.sale) +
    '</span><span class="regular big">' +
    money(d.regular) +
    '</span><span class="pct big">-' +
    pct +
    "%</span></div>" +
    '<p class="save-line big">You save ' +
    money(saved(d)) +
    " " +
    signalBadge(d.signal) +
    "</p>" +
    '<h3>Why this is a deal</h3><p class="evidence big">' +
    esc(d.evidence) +
    "</p>" +
    '<h3>How it was checked</h3>' +
    '<p class="meta big">Price read ' +
    esc(d.checked) +
    " from " +
    esc(d.source) +
    ". Every price on this site was checked live on 28 Nov 2026; " +
    "prices can change before Cyber Monday (30 Nov), so confirm the price " +
    "on the store page before you buy.</p>" +
    '<a class="buy big" href="' +
    esc(d.url) +
    '" target="_blank" rel="noopener">View at ' +
    esc(d.store) +
    " &rarr;</a>" +
    "</article>"
  );
}

export function emptyState() {
  return (
    '<div class="empty"><h3>No deals match those filters</h3>' +
    "<p>Try clearing the search or lowering the minimum discount.</p></div>"
  );
}
