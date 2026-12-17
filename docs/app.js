// ParkMatch: the logic every page shares. Data comes from parks.js (window.PARKS).
const MONTHS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const NOW = new Date().getMonth();

const SEASONS = {
  now: { label: "This month", icon: "calendar", months: [NOW], name: MONTH_NAMES[NOW] },
  spring: { label: "Spring", icon: "flower-2", months: [2, 3, 4], name: "spring" },
  summer: { label: "Summer", icon: "sun", months: [5, 6, 7], name: "summer" },
  fall: { label: "Fall", icon: "leaf", months: [8, 9, 10], name: "fall" },
  winter: { label: "Winter", icon: "snowflake", months: [11, 0, 1], name: "winter" },
};

// NPS topics behind each scenery choice. Some parks have few or no topics (Great Smoky Mountains
// has none), so whole words in the name count too, and a few words in the description.
const VIBES = {
  mountains: { label: "Mountains", topics: ["Mountains", "Volcanoes", "Glaciers", "Tundra"], pick: "mora",
               nameWords: ["Mountain", "Volcano", "Glacier"], descWords: ["volcano", "volcanic"] },
  coast: { label: "Coast & islands", topics: ["Oceans", "Coasts, Islands and Atolls"], pick: "viis",
           nameWords: ["Seashore", "Island", "Isle", "Coast", "Beach"], descWords: [] },
  desert: { label: "Deserts & canyons", topics: ["Canyons and Canyonlands", "Arches", "Petrified Wood"], pick: "arch",
            nameWords: ["Canyon", "Desert", "Cactus"], descWords: ["desert", "canyon", "cactus", "cacti"] },
  forest: { label: "Forests & lakes", topics: ["Forests and Woodlands", "Coniferous Forests", "Deciduous Forests", "Lakes", "Waterfalls", "River and Riparian"], pick: "noca",
            nameWords: ["Forest", "Woods", "Lake"], descWords: ["forest"] },
};

// NPS activity names behind each activity choice
const ACTIVITIES = {
  hiking: { label: "Hiking", icon: "footprints", names: ["Hiking", "Front-Country Hiking", "Backcountry Hiking"] },
  camping: { label: "Camping", icon: "tent", names: ["Camping", "Backcountry Camping", "Car or Front Country Camping", "Group Camping", "RV Camping"] },
  wildlife: { label: "Wildlife", icon: "binoculars", names: ["Wildlife Watching", "Birdwatching"] },
  stars: { label: "Stargazing", icon: "sparkles", names: ["Stargazing", "Astronomy"] },
  water: { label: "On the water", icon: "waves", names: ["Paddling", "Kayaking", "Canoeing", "Boating", "Swimming", "Fishing", "Boat Tour", "Snorkeling", "Whitewater Rafting", "Sailing", "Stand Up Paddleboarding"] },
  history: { label: "History", icon: "landmark", names: ["Living History", "Museum Exhibits", "Cultural Demonstrations", "Historic Weapons Demonstration"] },
};

const NEEDS = {
  quiet: { label: "Avoid crowds", icon: "users" },
  free: { label: "Free entry", icon: "ticket" },
  access: { label: "Accessible", icon: "accessibility" },
  kids: { label: "Good for kids", icon: "baby" },
};

const ACTIVITY_ICONS = { "Hiking": "footprints", "Camping": "tent", "Stargazing": "sparkles", "Astronomy": "telescope", "Biking": "bike",
  "Fishing": "fish", "Wildlife Watching": "binoculars", "Birdwatching": "bird", "Climbing": "mountain", "Mountain Climbing": "mountain-snow",
  "Scenic Driving": "car", "Picnicking": "sandwich", "Skiing": "snowflake", "Snowshoeing": "snowflake", "Horseback Riding": "rabbit",
  "Guided Tours": "flag", "Junior Ranger Program": "badge", "Paddling": "sailboat", "Kayaking": "sailboat", "Canoeing": "sailboat",
  "Boating": "ship", "Swimming": "waves", "Museum Exhibits": "landmark", "Living History": "scroll", "Park Film": "film",
  "Food": "utensils", "Shopping": "shopping-bag", "Arts and Culture": "palette", "Backcountry Camping": "tent", "Snorkeling": "waves" };

const PARKS = window.PARKS;
const BY_CODE = Object.fromEntries(PARKS.map(p => [p.code, p]));

// ---------- small facts about one park ----------
const has = (list, names) => names.some(n => list.includes(n));
// The dry Southwest, from the Sierra Nevada east to the 100th meridian. Dunes and desert words count
// as desert only here: coastal dunes and the Desert Storm memorial in Washington, DC are not deserts.
const inDrySouthwest = p => p.lat >= 25 && p.lat <= 42 && p.lon >= -119 && p.lon <= -100;
function hasScenery(p, vibe) {
  const v = VIBES[vibe];
  if (has(p.topics, v.topics)) return true;
  if (vibe === "forest" && p.name.includes("Petrified")) return false; // Petrified Forest is a desert
  // whole words only, with or without a plural ending: "Lakes" counts, "Woodson" doesn't
  const found = v.nameWords.some(w => new RegExp(`\\b${w}(s|es)?\\b`).test(p.name)) ||
    v.descWords.some(w => (p.description || "").toLowerCase().includes(w));
  if (vibe === "desert") return inDrySouthwest(p) && (found || p.topics.includes("Dunes"));
  return found;
}
// Same word lists as is_nature_site and the "accessible" need in the package
const NATURE_WORDS = ["Park", "Monument", "Preserve", "Recreation Area", "Seashore", "Lakeshore", "River",
  "Parkway", "Scenic Trail", "Reserve"];
const isNature = p => typeof p.designation === "string" && NATURE_WORDS.some(w => p.designation.includes(w)) &&
  !/Histor|Memorial|Battlefield|Military/.test(p.designation);
const isAccessible = p => p.amenities.some(a => a.includes("ccessib"));
const yearly = p => (p.months ? p.months.reduce((a, b) => a + b, 0) : null);
const avgIn = (p, months) => (p.months ? months.reduce((s, i) => s + p.months[i], 0) / months.length : null);

function feeLabel(p) {
  if (p.fee === null) return "Fee unknown";
  if (p.fee === 0) return "Free";
  return "$" + (Number.isInteger(p.fee) ? p.fee : p.fee.toFixed(2));
}
function shortNumber(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1e3) return Math.round(n / 1e3) + "K";
  return String(Math.round(n));
}
function busyQuiet(m) {
  const order = m.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  return { quiet: order.slice(0, 3).map(x => x[1]), busy: order.slice(-3).map(x => x[1]), peak: order[11][1], low: order[0][1] };
}
// The least busy month that still gets at least half of the peak's visits, not one of the top two.
// If no other month is that busy, the third busiest month. Same rule as sweet_spot in the package.
function sweetSpot(p) {
  if (!p.months) return null;
  const m = p.months, order = m.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
  const top2 = [order[0][1], order[1][1]];
  // least busy first; when two months tie, the later one wins, as in the package
  const season = m.map((v, i) => [v, i]).filter(([v, i]) => v >= 0.5 * order[0][0] && !top2.includes(i))
    .sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const month = season.length ? season[0][1] : order[2][1];
  return { month, peak: order[0][1], fewer: Math.round((1 - m[month] / order[0][0]) * 100) };
}
function quietText(p) {
  if (!p.months) return "No crowd data";
  return "Quiet in " + busyQuiet(p.months).quiet.sort((a, b) => a - b).map(i => MONTH_NAMES[i].slice(0, 3)).join(", ");
}

// ---------- matching ----------
function readChoices(search = location.search) {
  const q = new URLSearchParams(search);
  const list = key => (q.get(key) || "").split(",").filter(Boolean);
  return {
    vibe: VIBES[q.get("vibe")] ? q.get("vibe") : null,
    acts: list("do").filter(a => ACTIVITIES[a]),
    when: SEASONS[q.get("when")] ? q.get("when") : null,
    needs: list("need").filter(n => NEEDS[n]),
    state: (q.get("state") || "").toUpperCase() || null,
  };
}
function choicesLabel(c) {
  const parts = [];
  if (c.vibe) parts.push(VIBES[c.vibe].label);
  c.acts.forEach(a => parts.push(ACTIVITIES[a].label));
  if (c.when) parts.push(c.when === "now" ? MONTH_NAMES[NOW] : SEASONS[c.when].label);
  c.needs.forEach(n => parts.push(NEEDS[n].label));
  if (c.state) parts.push(c.state);
  return parts.join(" · ") || "Popular parks";
}

// Score = share of the things you asked for that a park has ("Avoid crowds" is one of them).
// Ties go to the best-known parks (most visits a year), then to parks with a photo.
function match(c, limit = 24) {
  const months = c.when ? SEASONS[c.when].months : null;
  const withData = PARKS.filter(p => p.months && months);
  const seasonVisits = withData.map(p => avgIn(p, months)).sort((a, b) => a - b);
  const n = seasonVisits.length, mid = Math.floor(n / 2);
  const median = !n ? null : n % 2 ? seasonVisits[mid] : (seasonVisits[mid - 1] + seasonVisits[mid]) / 2;
  const asked = Boolean(c.vibe || c.acts.length || c.when || c.needs.length);

  const results = [];
  for (const p of PARKS) {
    if (c.state && !p.states.includes(c.state)) continue;
    const checks = [];
    if (c.vibe) {
      const v = VIBES[c.vibe];
      checks.push({ ok: hasScenery(p, c.vibe), yes: v.label, no: "Not " + v.label.toLowerCase() });
    }
    for (const a of c.acts) {
      const ok = has(p.activities, ACTIVITIES[a].names) || (a === "camping" && p.campgrounds > 0);
      checks.push({ ok, yes: ACTIVITIES[a].label, no: "No " + ACTIVITIES[a].label.toLowerCase() });
    }
    const visitsThen = months ? avgIn(p, months) : null;
    if (months && p.months) {
      const avg = yearly(p) / 12, name = SEASONS[c.when].name;
      checks.push({ ok: avg > 0 && visitsThen / avg >= 0.9, yes: "In season in " + name, no: "Off-season in " + name });
    }
    for (const n of c.needs) {
      if (n === "quiet") { if (visitsThen !== null) checks.push({ ok: visitsThen <= median, yes: "Fewer crowds", no: "Busy then" }); }
      if (n === "free") checks.push({ ok: p.fee === 0, yes: "Free entry", no: "Has a fee" });
      if (n === "access") checks.push({ ok: isAccessible(p), yes: "Accessible", no: "No access details" });
      if (n === "kids") checks.push({ ok: p.activities.includes("Junior Ranger Program"), yes: "Junior Ranger", no: "No kids program" });
    }
    const score = checks.length ? checks.filter(x => x.ok).length / checks.length : 1;
    if (checks.length && score === 0) continue;
    if (!checks.length && asked) continue; // nothing we could check, like a season with no visit counts
    results.push({ park: p, score, checks, visitsThen });
  }
  // when you pick scenery, nature sites go before historic sites that happen to share a landscape tag
  const nature = p => (c.vibe && isNature(p) ? 1 : 0);
  results.sort((a, b) => b.score - a.score || nature(b.park) - nature(a.park) ||
    (yearly(b.park) ?? -1) - (yearly(a.park) ?? -1) ||
    (b.park.image ? 1 : 0) - (a.park.image ? 1 : 0));
  return results.slice(0, limit);
}

// ---------- saved parks and the compare list (kept in this browser only) ----------
const store = {
  get(key) { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } },
  set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* private mode: skip */ } },
};
function toggleIn(key, code, limit) {
  let list = store.get(key);
  if (list.includes(code)) list = list.filter(x => x !== code);
  else { list.push(code); if (limit && list.length > limit) list = list.slice(-limit); }
  store.set(key, list);
  updateCounts();
  return list.includes(code);
}
function updateCounts() {
  document.querySelectorAll("[data-count]").forEach(el => { el.textContent = store.get(el.dataset.count).length; });
}

// ---------- bits of page ----------
function photoClass(p) { return p.image ? "" : " noimg"; }
function crowdStrip(p, highlight = NOW) {
  if (!p.months) return "";
  const { busy, quiet } = busyQuiet(p.months), top = Math.max(...p.months) || 1;
  return `<div class="crowd">${p.months.map((v, j) =>
    `<i data-h="${Math.max(8, v / top * 100)}" class="${busy.includes(j) ? "b" : quiet.includes(j) ? "q" : ""} ${j === highlight ? "now" : ""}" style="--k:${j}" title="${MONTH_NAMES[j]}: ${Math.round(v).toLocaleString()} visits"></i>`).join("")}</div>
    <div class="crowd-l">${MONTHS.map(x => `<span>${x}</span>`).join("")}</div>`;
}
function navHtml(extra = "") {
  return `<a class="logo${extra ? " slim" : ""}" href="index.html"><span class="mark"><i data-lucide="mountain-snow"></i></span><span class="word">ParkMatch</span></a>
    <span class="grow"></span>${extra}
    <span class="links">
      <a class="pill-btn" href="feed.html?saved=1"><i data-lucide="heart"></i><span class="txt">Saved</span><b class="n" data-count="saved">0</b></a>
      <a class="pill-btn" href="compare.html"><i data-lucide="columns-3"></i><span class="txt">Compare</span><b class="n" data-count="compare">0</b></a>
    </span>`;
}

// play entrance animations as things scroll into view
const reveal = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("in");
  e.target.querySelectorAll(".crowd i, .bar").forEach(b => { b.style.height = b.dataset.h + "%"; });
  e.target.querySelectorAll(".count").forEach(countUp);
  reveal.unobserve(e.target);
}), { threshold: 0.2 });
function playIn(root = document) {
  root.querySelectorAll(".rise, .pop, .reveal-bars").forEach(el => reveal.observe(el));
}
function countUp(el) {
  const to = Number(el.dataset.to), dec = Number(el.dataset.dec || 0), start = performance.now();
  (function tick(t) {
    const k = Math.min(1, (t - start) / 1100), e = 1 - Math.pow(1 - k, 3);
    el.textContent = (to * e).toFixed(dec);
    if (k < 1) requestAnimationFrame(tick);
  })(start);
}
