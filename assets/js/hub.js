// Data-centre pages: Players, Career, Stadiums, Transfers, Heatmaps.
// Rebuilt to follow the site's security rules: no innerHTML, no inline handlers, no inline styles.
// Anything a visitor types is kept only in their own browser (localStorage).
import { h, s } from "./dom.js";
import { t, getLang } from "./i18n.js";
import { pname } from "./data.js";

const KEYS = { transfers: "km_transfers_v1", careers: "km_careers_v1", venues: "km_venues_v1", heat: "km_heat_v1" };
const MAX_ROWS = 500, MAX_LEN = 80;

function read(key, fallback) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v && typeof v === typeof fallback ? v : fallback;
  } catch { return fallback; }
}
function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage blocked */ } }
const clean = (v) => String(v ?? "").trim().slice(0, MAX_LEN);
const num = (v) => { const n = parseInt(v, 10); return Number.isFinite(n) && n >= 0 && n < 100000 ? n : ""; };

const TABS = [["results", "results"], ["table", "table"], ["clubs", "clubs"], ["players", "players"], ["career", "career"], ["stadiums", "stadiums"], ["transfers", "transfers"], ["heatmaps", "heatmaps"]];

export function hubShell(active, intro, body) {
  return h("div", null,
    h("p", { class: "eyebrow-dark" }, t("hub.eyebrow")),
    h("div", { class: "page-head" }, h("h1", null, t(`nav.${active}`))),
    h("nav", { class: "tabs", "aria-label": t("hub.eyebrow") }, TABS.map(([key, path]) =>
      h("a", { href: `#/${path}`, "aria-current": key === active ? "page" : null }, t(`nav.${key}`)))),
    intro ? h("p", { class: "muted prose" }, intro) : null,
    body);
}

const field = (label, control) => h("label", { class: "field" }, label, control);
const input = (id, ph, type = "text") => h("input", { id, type, placeholder: ph, maxlength: type === "text" ? MAX_LEN : null, min: type === "number" ? 0 : null, autocomplete: "off" });
function selectEl(id, options, value) {
  return h("select", { id }, options.map(([v, text]) => h("option", { value: v, selected: v === value }, text)));
}
const val = (id) => document.getElementById(id)?.value ?? "";
const empty = () => h("div", { class: "notice" }, t("hub.empty"));

function table(head, rows, label) {
  return h("div", { class: "table-wrap", role: "region", tabindex: 0, "aria-label": label },
    h("table", null, h("thead", null, h("tr", null, head.map((c, i) => h("th", { scope: "col", class: i === 0 ? "l" : null }, c)))),
      h("tbody", null, rows)));
}
const cellsLeft = (cells) => cells.map((c, i) => h("td", { class: i === 0 ? "l" : null }, c === "" || c == null ? "—" : c));

// ---------- Players ----------
export function playersView(d) {
  // 1) Current squads of the 18 clubs
  const clubName = (id) => d.clubById.get(id)?.name || id;
  const clubIds = [...new Set(d.squads.map((p) => p.c))].sort((a, b) => clubName(a).localeCompare(clubName(b)));
  const POS = ["Goalkeeper", "Defender", "Midfielder", "Forward"];
  const sq = input("sq-q", t("players.search"));
  const sqClub = selectEl("sq-c", [["", t("allclubs")], ...clubIds.map((c) => [c, clubName(c)])], "");
  const sqPos = selectEl("sq-p", [["", t("allpos")], ...POS.map((x) => [x, t(`pos.${x.toLowerCase()}`)])], "");
  const sqList = h("div");
  const drawSq = () => {
    const q = val("sq-q").toLowerCase(), c = val("sq-c"), po = val("sq-p");
    const rows = d.squads.filter((p) => (!c || p.c === c) && (!po || p.pos === po) && (!q || p.n.toLowerCase().includes(q) || (p.a || "").includes(q)));
    sqList.replaceChildren(h("p", { class: "muted", "aria-live": "polite" }, t("players.count", { n: rows.length })),
      rows.length ? table([t("col.player"), t("club"), t("col.posi"), t("col.num"), t("col.mp"), t("col.min"), t("col.goals"), t("col.yc"), t("col.rc")],
        rows.slice(0, 300).map((p) => h("tr", null, cellsLeft([h("a", { href: `#/player/${p.id}` }, pname(p, getLang())), clubName(p.c), p.pos ? t(`pos.${p.pos.toLowerCase()}`) : "", p.num, p.ap, p.min, p.g, p.y, p.r]))), t("nav.players"))
        : h("p", { class: "muted" }, t("nomatches")));
  };
  sq.addEventListener("input", drawSq); sqClub.addEventListener("change", drawSq); sqPos.addEventListener("change", drawSq);

  const top = d.squads.filter((p) => p.g > 0).sort((a, b) => b.g - a.g || (a.ap ?? 99) - (b.ap ?? 99) || a.n.localeCompare(b.n)).slice(0, 15);
  const topSection = top.length ? h("section", null, h("h2", null, t("players.top")),
    table(["#", t("col.player"), t("club"), t("col.goals"), t("players.pen"), t("col.mp")],
      top.map((p, i) => h("tr", null, cellsLeft([i + 1, h("a", { href: `#/player/${p.id}` }, pname(p, getLang())), clubName(p.c), p.g, p.pg, p.ap]))), t("players.top"))) : null;

  const board = (key, titleKey, colKey) => {
    const rows = d.squads.filter((p) => p[key] > 0).sort((a, b) => b[key] - a[key] || a.n.localeCompare(b.n)).slice(0, 10);
    return rows.length ? h("section", null, h("h2", null, t(titleKey)),
      table(["#", t("col.player"), t("club"), t(colKey)], rows.map((p, i) => h("tr", null, cellsLeft([i + 1, h("a", { href: `#/player/${p.id}` }, pname(p, getLang())), clubName(p.c), p[key]]))), t(titleKey))) : null;
  };

  // 2) Season-by-season record (one club so far)
  const seasons = [...new Set(d.players.map((p) => p.s))].sort().reverse();
  const clubsIn = [...new Set(d.players.map((p) => p.club))];
  const search = input("pl-q", t("players.search"));
  const seasonSel = selectEl("pl-s", [["", t("allseasons")], ...seasons.map((x) => [x, x.replace("-", "/")])], "");
  const list = h("div");
  const draw = () => {
    const q = val("pl-q").toLowerCase(), se = val("pl-s");
    const rows = d.players.filter((p) => (!se || p.s === se) && (!q || p.n.toLowerCase().includes(q))).slice(0, 300);
    list.replaceChildren(rows.length
      ? table([t("col.player"), t("col.num"), t("col.posi"), t("col.nat"), t("col.age"), t("col.ht"), t("col.val"), t("col.mp"), t("col.goals"), t("season")],
          rows.map((p) => h("tr", null, cellsLeft([p.n, p.num, p.pos, p.nat, p.age, p.ht, p.val, p.mp, p.g, p.s.replace("-", "/")]))), t("nav.players"))
      : h("p", { class: "muted" }, t("nomatches")));
  };
  search.addEventListener("input", draw); seasonSel.addEventListener("change", draw);
  const names = new Set(d.players.map((p) => p.n)).size;
  const clubLabel = clubsIn.length === 1 ? clubsIn[0] : `${clubsIn.length}`;
  const body = h("div", null,
    topSection,
    board("as", "players.topast", "col.ast"),
    board("cs", "players.topcs", "col.cs"),
    d.squads.length ? h("section", null, h("h2", null, t("players.squads")), h("div", { class: "filters" }, field(t("players.search"), sq), field(t("club"), sqClub), field(t("col.posi"), sqPos)), sqList) : null,
    d.players.length ? h("section", null, h("h2", null, t("players.seasons")), h("p", { class: "muted" }, t("players.note", { club: clubLabel, n: names })),
      h("div", { class: "filters" }, field(t("players.search"), search), field(t("season"), seasonSel)), list) : null);
  queueMicrotask(() => { if (d.squads.length) drawSq(); if (d.players.length) draw(); });
  return hubShell("players", t("players.intro"), body);
}

// ---------- Career ----------
export function careerView(d) {
  const custom = () => read(KEYS.careers, []);
  const names = () => [...new Set([...d.players.map((p) => p.n), ...custom().map((c) => c.player)])].filter(Boolean).sort((a, b) => a.localeCompare(b));
  const host = h("div");
  const sel = selectEl("car-p", names().map((n) => [n, n]), names()[0] || "");
  const draw = () => {
    const name = val("car-p");
    const base = d.players.filter((p) => p.n === name).map((p) => ({ season: p.s, club: p.club, apps: p.mp, goals: p.g, source: "Kuas-Meda" }));
    const mine = custom().filter((r) => r.player === name).map((r) => ({ ...r, source: r.source || t("manual") }));
    const rows = [...base, ...mine].sort((a, b) => String(b.season).localeCompare(String(a.season)));
    host.replaceChildren(rows.length ? table([t("season"), t("club"), t("col.mp"), t("col.goals"), t("f.source")],
      rows.map((r) => h("tr", null, cellsLeft([String(r.season).replace("-", "/"), r.club, r.apps, r.goals, r.source]))), t("nav.career")) : empty());
  };
  sel.addEventListener("change", draw);
  const add = h("button", { class: "btn", type: "button" }, t("f.add"));
  add.addEventListener("click", () => {
    const player = val("car-p"), season = clean(val("car-s")), club = clean(val("car-c"));
    if (!player || (!season && !club)) return;
    const rows = custom(); rows.push({ player, season, club, apps: num(val("car-a")), goals: num(val("car-g")), source: clean(val("car-src")) });
    write(KEYS.careers, rows.slice(-MAX_ROWS)); draw();
  });
  const form = h("div", { class: "formgrid" }, field(t("f.player"), sel), field(t("season"), input("car-s", "2025-26")), field(t("club"), input("car-c", "")),
    field(t("col.mp"), input("car-a", "—", "number")), field(t("col.goals"), input("car-g", "—", "number")), field(t("f.source"), input("car-src", "")));
  queueMicrotask(draw);
  return hubShell("career", t("car.intro"), h("div", null, h("section", { class: "card" }, form, h("p", null, add)), host));
}

// ---------- Stadiums ----------
export function stadiumsView(d) {
  const host = h("div");
  const mine = () => read(KEYS.venues, []);
  const draw = () => {
    const rows = mine();
    host.replaceChildren(
      rows.length ? table([t("f.venue"), t("f.city"), t("club"), t("f.capacity"), t("f.surface")],
        rows.map((r, i) => {
          const del = h("button", { class: "btn outline small", type: "button", "aria-label": `${t("f.remove")} ${r.name}` }, "✕");
          del.addEventListener("click", () => { const a = mine(); a.splice(i, 1); write(KEYS.venues, a); draw(); });
          return h("tr", null, cellsLeft([r.name, r.city, r.club, r.capacity, r.surface]), h("td", null, del));
        }), t("nav.stadiums")) : empty(),
      d.stadiums.length ? h("section", { class: "card" }, h("h2", null, t("sta.listed", { n: d.stadiums.length })),
        h("ul", { class: "chips" }, d.stadiums.map((x) => h("li", null, x.name)))) : null);
  };
  const add = h("button", { class: "btn", type: "button" }, t("f.add"));
  add.addEventListener("click", () => {
    const name = clean(val("st-n")); if (!name) return;
    const rows = mine(); rows.push({ name, city: clean(val("st-c")), club: clean(val("st-k")), capacity: num(val("st-p")), surface: clean(val("st-s")) });
    write(KEYS.venues, rows.slice(-MAX_ROWS)); draw();
  });
  const form = h("div", { class: "formgrid" }, field(t("f.venue"), input("st-n", "")), field(t("f.city"), input("st-c", "")), field(t("club"), input("st-k", "")),
    field(t("f.capacity"), input("st-p", "—", "number")), field(t("f.surface"), input("st-s", "")));
  queueMicrotask(draw);
  return hubShell("stadiums", t("sta.intro"), h("div", null, h("section", { class: "card" }, form, h("p", null, add)), host));
}

// ---------- Transfers ----------
const STATUS = ["Rumour", "Talks", "Confirmed"];
export function transfersView(d) {
  const mine = () => read(KEYS.transfers, []);
  const host = h("div");
  const stLabel = (v) => t(`st.${String(v).toLowerCase()}`);
  const draw = () => {
    const f = val("tr-f"), club = val("tr-fc").toLowerCase();
    const rows = mine().map((r, i) => ({ r, i })).filter(({ r }) => (!f || r.status === f) && (!club || `${r.from} ${r.to}`.toLowerCase().includes(club)));
    host.replaceChildren(rows.length ? table([t("f.player"), t("f.from"), t("f.to"), t("season"), t("f.status"), t("f.source"), ""],
      rows.map(({ r, i }) => {
        const del = h("button", { class: "btn outline small", type: "button", "aria-label": `${t("f.remove")} ${r.player}` }, "✕");
        del.addEventListener("click", () => { const a = mine(); a.splice(i, 1); write(KEYS.transfers, a); draw(); });
        return h("tr", null, cellsLeft([r.player, r.from, r.to, r.season, stLabel(r.status), r.source]), h("td", null, del));
      }), t("nav.transfers")) : empty());
  };
  const add = h("button", { class: "btn", type: "button" }, t("f.add"));
  add.addEventListener("click", () => {
    const player = clean(val("tr-p")); if (!player) return;
    const status = STATUS.includes(val("tr-s")) ? val("tr-s") : "Rumour";
    const rows = mine(); rows.unshift({ player, from: clean(val("tr-from")), to: clean(val("tr-to")), season: clean(val("tr-se")), status, source: clean(val("tr-src")) });
    write(KEYS.transfers, rows.slice(0, MAX_ROWS)); document.getElementById("tr-p").value = ""; draw();
  });
  const statusOpts = STATUS.map((x) => [x, stLabel(x)]);
  const filt = selectEl("tr-f", [["", t("f.allstatus")], ...statusOpts], "");
  const clubFilter = input("tr-fc", t("f.club.filter"));
  filt.addEventListener("change", draw); clubFilter.addEventListener("input", draw);
  const form = h("div", { class: "formgrid" }, field(t("f.player"), input("tr-p", "")), field(t("f.from"), input("tr-from", "")), field(t("f.to"), input("tr-to", "")),
    field(t("season"), input("tr-se", "2026-27")), field(t("f.status"), selectEl("tr-s", statusOpts, "Rumour")), field(t("f.source"), input("tr-src", "")));
  queueMicrotask(draw);
  return hubShell("transfers", t("tr.intro"), h("div", null, h("section", { class: "card" }, form, h("p", null, add)),
    h("div", { class: "filters" }, field(t("f.status"), filt), field(t("club"), clubFilter)), host));
}

// ---------- Heatmaps ----------
const EVENTS = ["Touch", "Shot", "Key pass", "Recovery"];
export function heatmapsView(d) {
  const names = [...new Set(d.players.map((p) => p.n))].sort((a, b) => a.localeCompare(b));
  const store = () => read(KEYS.heat, {});
  const count = h("span", { class: "muted", "aria-live": "polite" });
  const sel = selectEl("hm-p", names.map((n) => [n, n]), names[0] || "");
  const type = selectEl("hm-t", EVENTS.map((x) => [x, t(`ev.${x.replace(" ", "").toLowerCase()}`)]), "Touch");
  const marks = s("g");
  const pitch = s("svg", { class: "pitch", viewBox: "0 0 105 68", role: "img", "aria-label": t("hm.title"), preserveAspectRatio: "xMidYMid meet" },
    s("rect", { x: 0, y: 0, width: 105, height: 68, fill: "#0e7348" }),
    s("rect", { x: 1, y: 1, width: 103, height: 66, fill: "none", stroke: "#f5f3ea", "stroke-width": 0.5 }),
    s("line", { x1: 52.5, y1: 1, x2: 52.5, y2: 67, stroke: "#f5f3ea", "stroke-width": 0.5 }),
    s("circle", { cx: 52.5, cy: 34, r: 9.15, fill: "none", stroke: "#f5f3ea", "stroke-width": 0.5 }),
    s("rect", { x: 1, y: 13.8, width: 16.5, height: 40.3, fill: "none", stroke: "#f5f3ea", "stroke-width": 0.5 }),
    s("rect", { x: 87.5, y: 13.8, width: 16.5, height: 40.3, fill: "none", stroke: "#f5f3ea", "stroke-width": 0.5 }),
    marks);
  const draw = () => {
    const pts = store()[val("hm-p")] || [];
    marks.replaceChildren(...pts.map((p) => s("circle", { cx: p.x, cy: p.y, r: 2.6, fill: p.type === "Shot" ? "#d7263d" : "#f2b705", "fill-opacity": 0.55 })));
    count.textContent = t("hm.events", { n: pts.length });
  };
  pitch.addEventListener("click", (ev) => {
    const player = val("hm-p"); if (!player) return;
    const r = pitch.getBoundingClientRect(); if (!r.width || !r.height) return;
    const x = Math.round(Math.max(0, Math.min(105, ((ev.clientX - r.left) / r.width) * 105)) * 10) / 10;
    const y = Math.round(Math.max(0, Math.min(68, ((ev.clientY - r.top) / r.height) * 68)) * 10) / 10;
    const all = store(); const list = all[player] || [];
    list.push({ x, y, type: EVENTS.includes(val("hm-t")) ? val("hm-t") : "Touch" });
    all[player] = list.slice(-MAX_ROWS); write(KEYS.heat, all); draw();
  });
  sel.addEventListener("change", draw);
  const clear = h("button", { class: "btn outline small", type: "button" }, t("hm.clear"));
  clear.addEventListener("click", () => { const all = store(); delete all[val("hm-p")]; write(KEYS.heat, all); draw(); });
  queueMicrotask(draw);
  return hubShell("heatmaps", t("hm.help"), h("section", { class: "card" },
    h("div", { class: "filters" }, field(t("f.player"), sel), field(t("hm.event"), type), clear, count), pitch));
}
