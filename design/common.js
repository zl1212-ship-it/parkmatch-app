// Small helpers shared by the three mockup pages.
const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const THIS_MONTH = 11; // December, the month the mockups are set in

function shortNumber(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1e3) return Math.round(n / 1e3) + "K";
  return String(n);
}

// The quietest stretch that still has visitors: the three months with the fewest visits.
function quietMonths(months) {
  if (!months) return [];
  return months.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(p => p[1]);
}

function sparkline(months, highlight = THIS_MONTH) {
  if (!months) return '<div class="spark-none">No monthly visit counts</div>';
  const top = Math.max(...months) || 1;
  const quiet = quietMonths(months);
  const bars = months.map((v, i) => {
    const cls = i === highlight ? "now" : quiet.includes(i) ? "quiet" : "";
    return `<span class="${cls}" style="height:${Math.max(6, (v / top) * 100)}%" title="${MONTH_NAMES[i]}: ${v.toLocaleString()} visits"></span>`;
  }).join("");
  return `<div class="spark">${bars}</div><div class="spark-labels">${MONTHS.map(m => `<span>${m}</span>`).join("")}</div>`;
}

// "Has Hiking and Camping; missing Wildlife Watching; entrance fee $15." -> have / missing lists
function readReasons(text) {
  const have = [], missing = [];
  for (const part of text.replace(/\.$/, "").split("; ")) {
    if (part.startsWith("Has ")) have.push(...part.slice(4).split(/, | and /));
    if (part.startsWith("missing ")) missing.push(...part.slice(8).split(/, | and /));
  }
  return { have, missing };
}

function feeLabel(fee) {
  return fee.replace(/^entrance fee /, "").replace("free entrance", "Free").replace("unknown", "Fee unknown");
}
