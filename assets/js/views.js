import { h, s, badge, badgeColor, clear, logoMark } from "./dom.js";
import { t, getLang, fmtDate, fmtTime, dayKey, aboutExtra } from "./i18n.js";
import { record, headToHead, clubName, seasonLabel, formOf, topScorers, matchweek, pname, splitStandings, formBefore } from "./data.js";
import { shareCard } from "./share.js";
import { getMyClub, setMyClub, reportUrl } from "./prefs.js";
import { downloadIcs } from "./ics.js";

const PAGE = 60;
const nm = (d, id) => clubName(d, id, getLang());
const link = (href, text, cls) => h("a", { href, class: cls }, text);
const clubLink = (d, id) => link(`#/club/${id}`, nm(d, id));
const playerLink = (p) => link(`#/player/${p.id}`, pname(p, getLang()));
const clubCell = (d, id) => h("span", { class: "clubcell" }, badge(nm(d, id)), clubLink(d, id));

const ZONE_BOTTOM = 3; // number of clubs marked at the bottom of the current table; change if league rules say otherwise

function formDots(list) {
  return h("span", { class: "form", role: "img", "aria-label": `${t("form.label")}: ${list.map((f) => t(`col.${f}`)).join(" ")}` },
    list.map((f) => h("span", { class: `f f-${f}`, "aria-hidden": "true" }, t(`col.${f}`))));
}

function shareBtn(d, kind) {
  const b = h("button", { class: "btn outline small", type: "button" }, t("share"));
  b.addEventListener("click", async () => {
    b.disabled = true; b.textContent = t("share.busy");
    try { await shareCard(d, kind); b.textContent = t("share.done"); } catch { b.textContent = t("share.fail"); }
    setTimeout(() => { b.textContent = t("share"); b.disabled = false; }, 2500);
  });
  return b;
}

function countdown(ms) {
  const m = Math.max(0, Math.floor(ms / 60000)), dd = Math.floor(m / 1440), hh = Math.floor((m % 1440) / 60), mm = m % 60;
  return [dd ? `${dd}${t("unit.d")}` : "", dd || hh ? `${hh}${t("unit.h")}` : "", `${mm}${t("unit.m")}`].filter(Boolean).join(" ");
}

const isUpcoming = (m) => !Number.isInteger(m.hg) && Date.parse(m.d) >= Date.now() - 3 * 3600e3;
const icsEvent = (d, m) => ({ id: `${m.s}-${m.h}-${m.a}`, start: m.d, title: `${nm(d, m.h)} vs ${nm(d, m.a)}`, place: m.v || "", note: `${t("cal.note")} kuas-meda` });
function calBtn(d, list, label, fname) {
  const b = h("button", { class: "calbtn", type: "button" }, label);
  b.addEventListener("click", () => downloadIcs(fname, list.map((m) => icsEvent(d, m))));
  return b;
}
const reportLink = (what) => h("a", { class: "reportlink", href: reportUrl(what, t("report.q")), target: "_blank", rel: "noopener noreferrer" }, t("report"));
const starBtn = (id) => {
  const on = getMyClub() === id;
  const b = h("button", { class: `starbtn${on ? " on" : ""}`, type: "button", "aria-pressed": on ? "true" : "false" }, on ? t("club.following") : t("club.follow"));
  b.addEventListener("click", () => { setMyClub(on ? null : id); refresh(); });
  return b;
};
const copyLinkBtn = (path) => {
  const b = h("button", { class: "calbtn", type: "button" }, t("share.link"));
  b.addEventListener("click", async () => {
    const url = new URL(`s/${path}/`, new URL("./", location.href)).href;
    try { await navigator.clipboard.writeText(url); b.textContent = t("share.copied"); } catch { window.prompt(t("share.link"), url); }
    setTimeout(() => { b.textContent = t("share.link"); }, 2200);
  });
  return b;
};
const refresh = () => window.dispatchEvent(new Event("hashchange"));

function select(label, id, options, value, onChange) {
  const el = h("select", { id }, options.map(([v, text]) => h("option", { value: v, selected: v === value }, text)));
  el.addEventListener("change", () => onChange(el.value));
  return h("label", { class: "field", for: id }, label, el);
}

function matchRow(d, m, showDate = true) {
  const done = Number.isInteger(m.hg) && Number.isInteger(m.ag);
  return h("li", { class: "match" },
    h("span", { class: "team" }, badge(nm(d, m.h)), clubLink(d, m.h)),
    done ? h("a", { class: "score", href: `#/match/${m.id}`, "aria-label": `${nm(d, m.h)} ${m.hg} – ${m.ag} ${nm(d, m.a)}` }, `${m.hg} – ${m.ag}`)
         : h("a", { class: "score pending", href: `#/match/${m.id}` }, Date.parse(m.d) < Date.now() - 3 * 3600000 ? t("pending") : (fmtTime(m.d) || t("vs"))),
    h("span", { class: "team away" }, clubLink(d, m.a), badge(nm(d, m.a))),
    showDate ? h("span", { class: "when" }, `${fmtDate(m.d)} · ${seasonLabel(m.s)}`) : null,
    isUpcoming(m) ? h("span", { class: "cal" }, calBtn(d, [m], t("cal.add"), `${m.h}-vs-${m.a}.ics`)) : null,
    Array.isArray(m.g) && m.g.length ? h("span", { class: "scorers" }, m.g.map((g) => `${g.p} ${g.m}'${g.t === "pen" ? " (pen)" : g.t === "og" ? " (og)" : ""}`).join(" · ")) : null);
}

function matchList(d, list, showDate = true) {
  if (!list.length) return h("p", { class: "muted" }, t("nomatches"));
  return h("ul", { class: "matches" }, list.map((m) => matchRow(d, m, showDate)));
}

function standingsTable(d, season, limit, compact, override) {
  const rows = (override || d.standings[season] || []).slice(0, limit || Infinity);
  const md = rows.length ? rows[0].md : "";
  const cols = compact ? ["pos", "club", "p", "w", "d", "l", "gd", "pts"] : ["pos", "club", "p", "w", "d", "l", "gf", "ga", "gd", "pts"];
  const zones = !compact && !override && season === d.latestSeason && rows.length >= 12;
  const val = (r, k) => (k === "gd" ? r.gf - r.ga : k === "club" ? nm(d, r.club) : r[k]);
  let sortKey = "pos", dir = 1;
  const ths = new Map();
  const headCells = cols.map((c) => {
    const label = c === "club" ? t("club") : t(`col.${c}`);
    const th = h("th", { scope: "col", class: c === "club" ? "l" : null, title: c === "club" ? null : t(`col.${c}.f`), "aria-sort": c === "pos" ? "ascending" : null });
    if (compact) th.append(label);
    else th.append(h("button", { class: "sortbtn", type: "button", "aria-label": t("sort.by", { col: c === "club" ? t("club") : t(`col.${c}.f`) }) }, label));
    ths.set(c, th);
    if (!compact) th.firstChild.addEventListener("click", () => {
      if (sortKey === c) dir = -dir; else { sortKey = c; dir = c === "pos" || c === "club" || c === "l" || c === "ga" ? 1 : -1; }
      draw();
    });
    return th;
  });
  const head = h("tr", null, headCells, compact ? null : h("th", { scope: "col", class: "formcol" }, t("form")));
  const rowEls = new Map(rows.map((r) => {
    const gd = r.gf - r.ga;
    const zone = r.pos === 1 ? "champ" : !zones ? null : r.pos <= 3 ? "z-top" : r.pos > rows.length - ZONE_BOTTOM ? "z-rel" : null;
    return [r, h("tr", { class: zone },
      h("td", { class: "pos" }, r.pos), h("td", null, clubCell(d, r.club)), h("td", null, r.p), h("td", null, r.w), h("td", null, r.d),
      h("td", null, r.l), compact ? null : h("td", null, r.gf), compact ? null : h("td", null, r.ga),
      h("td", { class: gd > 0 ? "gd-pos" : gd < 0 ? "gd-neg" : null }, gd > 0 ? `+${gd}` : gd), h("td", { class: "pts" }, r.pts),
      compact ? null : h("td", { class: "formcol" }, formDots(formOf(d, season, r.club))))];
  }));
  const tbody = h("tbody");
  function draw() {
    const sorted = [...rows].sort((x, y) => {
      const a = val(x, sortKey), b = val(y, sortKey);
      const c = typeof a === "string" ? a.localeCompare(b) : a - b;
      return (c || x.pos - y.pos) * (sortKey === "pos" && dir === 1 ? 1 : dir);
    });
    tbody.replaceChildren(...sorted.map((r) => rowEls.get(r)));
    for (const [c, th] of ths) { if (c === sortKey) th.setAttribute("aria-sort", dir === 1 ? "ascending" : "descending"); else th.removeAttribute("aria-sort"); }
  }
  draw();
  const wrap = h("div", { class: "table-wrap", role: "region", tabindex: 0, "aria-label": `${t("nav.table")} ${seasonLabel(season)}` },
    h("table", { class: "standings" }, h("caption", null, `${seasonLabel(season)} · ${t("tablecap", { md })}`), h("thead", null, head), tbody));
  if (compact) return wrap;
  const key = h("p", { class: "muted tablekey" }, `${cols.filter((c) => c !== "club" && c !== "pos").map((c) => `${t(`col.${c}`)} ${t(`col.${c}.f`)}`).join(" · ")}. ${t("sort.hint")}`);
  return h("div", null, wrap, zones ? h("ul", { class: "legend", "aria-label": "Legend" },
    h("li", null, h("i", { class: "sw sw-gold" }), t("zone.leader")), h("li", null, h("i", { class: "sw sw-top" }), t("zone.top")), h("li", null, h("i", { class: "sw sw-rel" }), t("zone.bottom"))) : null, key);
}

function bars(items) {
  const max = Math.max(1, ...items.map((i) => i[1]));
  return h("ul", { class: "bars" }, items.map(([name, n, href]) => h("li", null,
    href ? link(href, name) : h("span", null, name),
    h("span", { class: "bar-track" }, h("span", { class: "bar-fill", vars: { "--w": `${(n / max) * 100}%` } })),
    h("b", null, n))));
}

// ---------- Views ----------
function myClubCard(d) {
  const id = getMyClub();
  if (!id || !d.clubById.has(id)) return h("p", { class: "notice hint" }, t("myclub.hint"));
  const latest = d.latestSeason, st = (d.standings[latest] || []).find((x) => x.club === id);
  const mine = d.matches.filter((m) => m.s === latest && (m.h === id || m.a === id));
  const next = mine.filter(isUpcoming).sort((a, b) => a.d.localeCompare(b.d));
  const last = mine.filter((m) => Number.isInteger(m.hg)).sort((a, b) => a.d.localeCompare(b.d)).pop();
  const stop = h("button", { class: "calbtn", type: "button" }, t("myclub.unfollow"));
  stop.addEventListener("click", () => { setMyClub(null); refresh(); });
  return h("section", { class: "card mycard", vars: { "--club": badgeColor(nm(d, id)) } },
    h("div", { class: "card-head" }, h("h2", null, h("span", { class: "clubcell" }, badge(nm(d, id)), `${t("myclub.title")} · `, clubLink(d, id))), stop),
    h("p", { class: "chips-line" }, st ? h("span", { class: "pill" }, t("club.standing", { pos: st.pos, season: seasonLabel(latest), pts: st.pts })) : null, formDots(formOf(d, latest, id))),
    h("div", { class: "grid cols-2" },
      h("div", null, h("h3", null, t("myclub.next")), next.length ? h("ul", { class: "matches flat" }, matchRow(d, next[0], true)) : h("p", { class: "muted" }, t("myclub.none"))),
      h("div", null, h("h3", null, t("myclub.last")), last ? h("ul", { class: "matches flat" }, matchRow(d, last, true)) : h("p", { class: "muted" }, t("nomatches")))),
    next.length ? h("p", null, calBtn(d, next, t("cal.all"), `${id}-fixtures.ics`)) : null);
}

export function home(d) {
  const latest = d.latestSeason;
  const lastPlayed = [...d.played].slice(-8).reverse();
  const goals = d.played.reduce((n, m) => n + m.hg + m.ag, 0);
  const tile = (n, label) => h("div", { class: "tile" }, h("b", null, n.toLocaleString("en-US")), h("span", null, label));
  const scorers = topScorers(d, 5);
  const lastDate = d.played.length ? [...d.played].sort((x, y) => x.d.localeCompare(y.d)).pop().d : null;

  // Matchweek centre with a live countdown
  const mw = matchweek(d, latest);
  let centre = null;
  if (mw) {
    const cd = h("span", { class: "countdown", "aria-live": "off" });
    const tick = () => {
      if (!cd.isConnected && cd.dataset.on) { clearInterval(timer); return; }
      cd.dataset.on = "1";
      const left = mw.nextKick ? mw.nextKick - Date.now() : null;
      cd.textContent = left === null ? "" : left > 0 ? t("mw.next", { x: countdown(left) }) : t("mw.live");
    };
    const timer = setInterval(tick, 30000); tick();
    const groups = new Map();
    for (const m of mw.list) { const k = dayKey(m.d); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); }
    centre = h("section", { class: "card centre" },
      h("div", { class: "centre-head" }, h("h2", null, `${t("mw.title", { n: mw.week })} · ${seasonLabel(latest)}`), cd),
      h("div", { class: "mw-days" }, [...groups.values()].map((ms) => h("div", { class: "dayblock" }, h("h3", { class: "day" }, fmtDate(ms[0].d)), h("ul", { class: "matches flat" }, ms.map((m) => matchRow(d, m, false)))))),
      mw.postponed.length ? [h("h3", { class: "day" }, t("mw.postponed")), h("ul", { class: "matches flat" }, mw.postponed.map((m) => matchRow(d, m, true)))] : null,
      h("p", null, link(`#/results?season=${latest}`, t("mw.link"))));
  }

  return h("div", null,
    h("section", { class: "masthead" },
      h("div", null, h("p", { class: "eyebrow" }, t("hero.eyebrow")), h("h1", null, t("tagline"))),
      lastDate ? h("p", { class: "stamp" }, t("updated", { date: fmtDate(lastDate) })) : null),
    myClubCard(d),
    centre,
    h("div", { class: "grid cols-2" },
      h("section", { class: "card" }, h("div", { class: "card-head" }, h("h2", null, `${t("leaders")} · ${seasonLabel(latest)}`), shareBtn(d, "table")),
        standingsTable(d, latest, 5, true), h("p", null, link("#/table", t("fulltable")))),
      h("section", { class: "card" }, h("div", { class: "card-head" }, h("h2", null, t("latest")), shareBtn(d, "results")),
        matchList(d, lastPlayed), h("p", null, link("#/results", t("allresults")))),
      scorers.length ? h("section", { class: "card" }, h("div", { class: "card-head" }, h("h2", null, `${t("home.scorers")} · ${seasonLabel(latest)}`), shareBtn(d, "scorers")),
        h("ol", { class: "scorelist" }, scorers.map((p) => h("li", null, h("span", { class: "who" }, h("b", null, playerLink(p)), clubLink(d, p.c)), h("span", { class: "goals" }, p.g)))),
        h("p", null, link("#/players", t("nav.players")))) : null,
      h("section", { class: "card" }, h("h2", null, t("titles")), bars(d.titles.slice(0, 6)), h("p", null, link("#/history", t("nav.history"))))),
    h("div", { class: "tiles spaced" }, tile(d.played.length, t("stat.matches")), tile(d.seasons.length, t("stat.seasons")),
      tile(d.clubs.filter((c) => c.current).length, t("stat.clubs")), tile(goals, t("stat.goals"))));
}

export function tableView(d, q, nav) {
  const season = d.seasons.includes(q.season) ? q.season : d.latestSeason;
  const opts = [...d.seasons].reverse().map((x) => [x, seasonLabel(x)]);
  const hasMatches = d.played.some((m) => m.s === season);
  const mode = hasMatches && (q.view === "home" || q.view === "away") ? q.view : "all";
  const tab = (key) => h("a", { href: `#/table?season=${season}${key === "all" ? "" : `&view=${key}`}`, "aria-current": mode === key ? "page" : null }, t(`tab.${key}`));
  return h("div", null,
    h("div", { class: "page-head" }, h("h1", null, t("nav.table")),
      h("div", { class: "filters" }, select(t("season"), "f-season", opts, season, (v) => nav(`#/table?season=${v}`)))),
    hasMatches ? h("nav", { class: "tabs", "aria-label": t("nav.table") }, tab("all"), tab("home"), tab("away")) : null,
    mode === "all" ? standingsTable(d, season) : standingsTable(d, season, 0, false, splitStandings(d, season, mode)),
    h("p", { class: "notice" }, mode === "all" ? (season === d.latestSeason ? `${t("inprogress")} ${t("tablenote")}` : t("tablenote")) : t("tab.note")));
}

export function resultsView(d, q, nav) {
  const season = d.matchSeasons.includes(q.season) ? q.season : d.matchSeasons[d.matchSeasons.length - 1];
  const club = d.clubById.has(q.club) ? q.club : "";
  const limit = Math.max(PAGE, parseInt(q.n, 10) || PAGE);
  const go = (patch) => { const p = { season, club, ...patch }; nav(`#/results?season=${p.season}${p.club ? `&club=${p.club}` : ""}`); };
  const list = d.matches.filter((m) => m.s === season && Number.isInteger(m.hg) && (!club || m.h === club || m.a === club)).sort((a, b) => b.d.localeCompare(a.d));
  const shown = list.slice(0, limit);
  const groups = new Map();
  for (const m of shown) { const k = dayKey(m.d); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(m); }
  const clubsInSeason = [...new Set(d.matches.filter((m) => m.s === season).flatMap((m) => [m.h, m.a]))]
    .sort((a, b) => nm(d, a).localeCompare(nm(d, b)));
  const out = h("div", null,
    h("div", { class: "page-head" }, h("h1", null, t("nav.results")),
      h("div", { class: "filters" },
        select(t("season"), "f-season", [...d.matchSeasons].reverse().map((x) => [x, seasonLabel(x)]), season, (v) => go({ season: v, club: "" })),
        select(t("club"), "f-club", [["", t("allclubs")], ...clubsInSeason.map((c) => [c, nm(d, c)])], club, (v) => go({ club: v })))));
  if (!list.length) out.append(h("p", { class: "muted" }, t("nomatches")));
  for (const [k, ms] of groups) {
    out.append(h("h2", { class: "day" }, fmtDate(ms[0].d)), h("ul", { class: "matches" }, ms.map((m) => matchRow(d, m, false))));
  }
  if (list.length > shown.length) {
    out.append(h("p", null, h("button", { class: "btn outline", type: "button", onclick: () => nav(`#/results?season=${season}${club ? `&club=${club}` : ""}&n=${limit + PAGE}`) }, t("more"))));
  }
  return out;
}

export function clubsView(d) {
  const card = (c) => h("a", { class: "club-card", href: `#/club/${c.id}` }, badge(nm(d, c.id)), h("b", null, nm(d, c.id)), h("small", null, c.city || (getLang() === "am" ? c.name : "")));
  const sorted = (arr) => [...arr].sort((a, b) => nm(d, a.id).localeCompare(nm(d, b.id)));
  return h("div", null, h("div", { class: "page-head" }, h("h1", null, t("clubs.title"))),
    h("h2", null, t("clubs.current")), h("div", { class: "club-grid" }, sorted(d.clubs.filter((c) => c.current)).map(card)),
    h("h2", null, t("clubs.former")), h("div", { class: "club-grid" }, sorted(d.clubs.filter((c) => !c.current)).map(card)));
}

function positionChart(d, rows) {
  if (rows.length < 2) return null;
  const W = 640, H = 220, L = 34, R = 14, T = 14, B = 30;
  const maxPos = Math.max(18, ...rows.map((r) => r.pos));
  const x = (i) => L + (i * (W - L - R)) / (rows.length - 1);
  const y = (p) => T + ((p - 1) * (H - T - B)) / (maxPos - 1);
  const els = [];
  for (const p of [1, 5, 10, 15, maxPos]) els.push(s("line", { x1: L, x2: W - R, y1: y(p), y2: y(p), class: "axis", stroke: "#d9d6c6", "stroke-width": 1 }), s("text", { x: L - 6, y: y(p) + 4, "text-anchor": "end" }, p));
  rows.forEach((r, i) => { if (i % Math.ceil(rows.length / 8) === 0) els.push(s("text", { x: x(i), y: H - 8, "text-anchor": "middle" }, seasonLabel(r.season))); });
  els.push(s("polyline", { class: "line", points: rows.map((r, i) => `${x(i)},${y(r.pos)}`).join(" ") }));
  rows.forEach((r, i) => els.push(s("circle", { class: "dot", cx: x(i), cy: y(r.pos), r: 4 }, s("title", null, `${seasonLabel(r.season)}: ${r.pos}`))));
  return s("svg", { class: "chart", viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": t("club.seasons"), preserveAspectRatio: "xMidYMid meet" }, els);
}

export function clubView(d, id) {
  const c = d.clubById.get(id);
  if (!c) return notFound();
  const rec = record(d, id);
  const standing = (d.standings[d.latestSeason] || []).find((x) => x.club === id);
  const rows = d.seasons.map((season) => { const r = (d.standings[season] || []).find((x) => x.club === id); return r ? { season, ...r } : null; }).filter(Boolean);
  const recent = d.played.filter((m) => m.h === id || m.a === id).slice(-10).reverse();
  const tile = (n, label) => h("div", { class: "tile" }, h("b", null, n), h("span", null, label));
  const seasonRows = [...rows].reverse().map((r) => h("tr", null, h("td", { class: "l" }, seasonLabel(r.season)), h("td", null, r.pos), h("td", null, r.p), h("td", null, r.w), h("td", null, r.d), h("td", null, r.l), h("td", { class: "pts" }, r.pts)));
  return h("div", null,
    h("p", null, link("#/clubs", `← ${t("club.back")}`)),
    h("div", { class: "club-head club-hero", vars: { "--club": badgeColor(nm(d, id)) } }, badge(nm(d, id)),
      h("div", null, h("h1", null, nm(d, id)), h("p", { class: "sub" }, [getLang() === "am" ? c.name : c.am, c.city].filter(Boolean).join(" · ")),
        h("p", { class: "chips-line" }, starBtn(id), copyLinkBtn(`club/${id}`)),
        standing ? h("p", { class: "chips-line" }, h("span", { class: "pill" }, t("club.standing", { pos: standing.pos, season: seasonLabel(d.latestSeason), pts: standing.pts })),
          formDots(formOf(d, d.latestSeason, id))) : null)),
    h("h2", null, t("club.record")),
    h("div", { class: "tiles" }, tile(rec.p, t("col.p.f")), tile(rec.w, t("col.w.f")), tile(rec.d, t("col.d.f")), tile(rec.l, t("col.l.f")), tile(`${rec.gf}–${rec.ga}`, `${t("col.gf")}–${t("col.ga")}`)),
    h("div", { class: "grid cols-2" },
      h("section", { class: "card" }, h("h2", null, t("club.seasons")), positionChart(d, rows) || h("p", { class: "muted" }, t("club.nodata"))),
      h("section", { class: "card" }, h("h2", null, t("club.recent")), matchList(d, recent))),
    rows.length ? h("section", null, h("h2", null, t("club.seasontable")),
      h("div", { class: "table-wrap", role: "region", tabindex: 0, "aria-label": t("club.seasontable") }, h("table", null,
        h("thead", null, h("tr", null, h("th", { scope: "col", class: "l" }, t("season")), ["pos", "p", "w", "d", "l", "pts"].map((k) => h("th", { scope: "col", title: t(`col.${k}.f`) }, t(`col.${k}`))))),
        h("tbody", null, seasonRows)))) : null,
    squadSection(d, id),
    h("p", null, reportLink(nm(d, id))));
}

const POS_ORDER = ["Goalkeeper", "Defender", "Midfielder", "Forward"];
function squadSection(d, id) {
  const list = (d.squads || []).filter((p) => p.c === id);
  if (!list.length) return null;
  const rank = (p) => { const i = POS_ORDER.indexOf(p.pos); return i < 0 ? 9 : i; };
  list.sort((a, b) => rank(a) - rank(b) || (a.num ?? 999) - (b.num ?? 999) || a.n.localeCompare(b.n));
  const rows = list.map((p) => h("tr", null, h("td", { class: "l" }, playerLink(p)), h("td", null, p.pos ? t(`pos.${p.pos.toLowerCase()}`) : "—"), h("td", null, p.num ?? "—"), h("td", null, p.ap ?? "—"), h("td", null, p.min ?? "—"), h("td", null, p.g ?? 0), h("td", null, p.y ?? 0), h("td", null, p.r ?? 0)));
  return h("section", null, h("h2", null, `${t("players.squads")} (${list.length})`),
    h("div", { class: "table-wrap", role: "region", tabindex: 0, "aria-label": t("players.squads") }, h("table", null,
      h("thead", null, h("tr", null, h("th", { scope: "col", class: "l" }, t("col.player")), h("th", { scope: "col" }, t("col.posi")), h("th", { scope: "col" }, t("col.num")), ...["col.mp", "col.min", "col.goals", "col.yc", "col.rc"].map((k) => h("th", { scope: "col" }, t(k))))),
      h("tbody", null, rows))),
    h("p", { class: "muted" }, t("players.squadnote")));
}

export function compareView(d, q, nav) {
  const pool = d.clubs.filter((c) => c.current || d.played.some((m) => m.h === c.id || m.a === c.id)).sort((a, b) => nm(d, a.id).localeCompare(nm(d, b.id)));
  const ids = new Set(pool.map((c) => c.id));
  const a = ids.has(q.a) ? q.a : "saint-george", b = ids.has(q.b) ? q.b : "ethiopian-coffee";
  const go = (p) => nav(`#/compare?a=${p.a}&b=${p.b}`);
  const opts = pool.map((c) => [c.id, nm(d, c.id)]);
  const out = h("div", null, h("div", { class: "page-head" }, h("h1", null, t("cmp.title")),
    h("div", { class: "filters" }, select(t("cmp.a"), "f-a", opts, a, (v) => go({ a: v, b })), select(t("cmp.b"), "f-b", opts, b, (v) => go({ a, b: v })))));
  if (a === b) { out.append(h("p", { class: "notice" }, t("cmp.pick"))); return out; }
  const r = headToHead(d, a, b);
  if (!r.games.length) { out.append(h("p", { class: "notice" }, t("cmp.none"))); return out; }
  out.append(h("section", { class: "card" },
    h("div", { class: "h2h" },
      h("div", null, badge(nm(d, a)), h("h3", null, nm(d, a)), h("div", { class: "big" }, r.aw), h("span", { class: "muted" }, t("cmp.wins"))),
      h("div", { class: "draws" }, h("div", { class: "big" }, r.d), h("span", null, t("cmp.draws"))),
      h("div", null, badge(nm(d, b)), h("h3", null, nm(d, b)), h("div", { class: "big" }, r.bw), h("span", { class: "muted" }, t("cmp.wins")))),
    h("p", { class: "muted" }, `${t("cmp.goals")}: ${r.ag} – ${r.bg} · ${r.games.length} ${t("cmp.matches")}`)),
    h("h2", null, t("cmp.last")), matchList(d, r.games.slice(-10).reverse()));
  return out;
}

export function historyView(d) {
  const rows = [...d.champions].reverse().map((c) => h("tr", null, h("td", { class: "l" }, c.year),
    h("td", { class: "l" }, c.club ? clubCell(d, c.club) : c.name ? c.name : h("span", { class: "muted" }, t("abandoned")))));
  return h("div", null, h("div", { class: "page-head" }, h("h1", null, t("hist.title"))), h("p", { class: "muted prose" }, t("hist.lead")),
    h("div", { class: "grid cols-2" },
      h("section", { class: "card" }, h("h2", null, t("titles")), bars(d.titles.slice(0, 12).map(([name, n]) => {
        const c = d.clubs.find((x) => x.name === name); return [c ? nm(d, c.id) : name, n, c ? `#/club/${c.id}` : null]; }))),
      h("div", { class: "table-wrap", role: "region", tabindex: 0, "aria-label": t("hist.title") }, h("table", null,
        h("thead", null, h("tr", null, h("th", { scope: "col", class: "l" }, t("year")), h("th", { scope: "col", class: "l" }, t("champion")))), h("tbody", null, rows)))));
}

export function aboutView(d) {
  const en = [
    ["What this is", "Kuas-Meda (ኳስ ሜዳ, “football pitch”) is an independent, open record of Ethiopian Premier League results, tables and champions. It has no accounts, no ads and no trackers."],
    ["Where the data comes from", "League tables and results come from supplied Ethiopian Premier League workbooks. Champions come from the RSSSF list “Ethiopia – List of Champions”. Club names that appear under several spellings were merged by hand."],
    ["Known limits", "Some seasons are partial snapshots, and a few results may be missing or wrong. Scores shown as “Not played” have no recorded result. Player statistics are not shown until the right to publish them is confirmed. Treat everything as unofficial."],
    ["Privacy and security", "This site sets no cookies and loads no third-party scripts, fonts or analytics. Your language and theme choice are saved only in your browser. To report a security problem, see SECURITY.md in the project repository."],
    ["Corrections", "Spotted a mistake or want your data removed? Open an issue in the project repository."],
  ];
  const am = [
    ["ይህ ምንድን ነው", "ኳስ ሜዳ የኢትዮጵያ ፕሪሚየር ሊግ ውጤቶች፣ ሰንጠረዦችና ሻምፒዮኖች ራሱን የቻለ ክፍት መዝገብ ነው። መለያ፣ ማስታወቂያም ሆነ መከታተያ የለውም።"],
    ["መረጃው ከየት ይመጣል", "የሊግ ሰንጠረዦችና ውጤቶች ከቀረቡ የኢትዮጵያ ፕሪሚየር ሊግ ሠንጠረዥ ፋይሎች የተወሰዱ ናቸው። ሻምፒዮኖች ከRSSSF “Ethiopia – List of Champions” ዝርዝር ነው። በተለያዩ ፊደላት የተጻፉ የክለብ ስሞች በእጅ ተዋህደዋል።"],
    ["የሚታወቁ ገደቦች", "አንዳንድ ዘመናት ከፊል መረጃ ናቸው፤ ጥቂት ውጤቶችም ላይኖሩ ወይም ሊሳሳቱ ይችላሉ። የተጫዋቾች ስታቲስቲክስ የማተም መብቱ እስኪረጋገጥ አይታይም። ሁሉንም ኦፊሴላዊ ያልሆነ መረጃ አድርገው ይመልከቱ።"],
    ["ግላዊነትና ደኅንነት", "ይህ ድር ጣቢያ ኩኪ አያስቀምጥም፤ የውጭ ስክሪፕት፣ ፎንት ወይም ትንታኔ አይጭንም። የቋንቋና የገጽታ ምርጫዎ በአሳሽዎ ውስጥ ብቻ ይቀመጣል።"],
    ["እርማቶች", "ስህተት አግኝተዋል ወይስ መረጃዎ እንዲወገድ ይፈልጋሉ? በፕሮጀክቱ ማከማቻ ውስጥ issue ይክፈቱ።"],
  ];
  const body = getLang() === "am" ? am : (aboutExtra(getLang()) || en);
  return h("div", { class: "prose" }, h("h1", null, t("about.title")),
    body.map(([title, text]) => [h("h2", null, title), h("p", null, text)]),
    h("p", { class: "muted" }, t("dataasof", { date: d.meta.built })));
}

export function notFound() {
  return h("div", { class: "state" }, h("h1", null, t("notfound")), link("#/", t("backhome"), "btn"));
}

export function loading() {
  return h("div", { role: "status", "aria-label": t("loading") }, h("div", { class: "skel skel-hero" }), h("div", { class: "skel-row" }, h("div", { class: "skel" }), h("div", { class: "skel" }), h("div", { class: "skel" }), h("div", { class: "skel" })),
    h("div", { class: "skel skel-card" }));
}
export function failed() { return h("div", { class: "state", role: "alert" }, t("failed")); }
export { clear, logoMark };

export function searchView(d) {
  const input = h("input", { id: "q-search", type: "search", placeholder: t("search.ph"), autocomplete: "off", maxlength: 40 });
  const out = h("div", { "aria-live": "polite" });
  const run = () => {
    const q = input.value.trim().toLowerCase();
    if (q.length < 2) { out.replaceChildren(h("p", { class: "muted" }, t("search.hint"))); return; }
    const clubs = d.clubs.filter((c) => [c.name, c.am, c.city].some((x) => x && x.toLowerCase().includes(q))).slice(0, 12);
    const players = d.squads.filter((p) => p.n.toLowerCase().includes(q) || (p.a || "").includes(q)).slice(0, 20);
    if (!clubs.length && !players.length) { out.replaceChildren(h("p", { class: "muted" }, t("search.none"))); return; }
    out.replaceChildren(
      clubs.length ? h("section", null, h("h2", null, t("nav.clubs")), h("ul", { class: "results-list" }, clubs.map((c) => h("li", null, clubCell(d, c.id), h("span", { class: "muted" }, c.city || ""))))) : null,
      players.length ? h("section", null, h("h2", null, t("nav.players")), h("ul", { class: "results-list" }, players.map((p) => h("li", null, h("span", { class: "clubcell" }, badge(nm(d, p.c)), playerLink(p)), h("span", { class: "muted" }, `${nm(d, p.c)} · ${p.pos ? t(`pos.${p.pos.toLowerCase()}`) : ""}`))))) : null);
  };
  input.addEventListener("input", run);
  queueMicrotask(() => { input.focus(); run(); });
  return h("div", null, h("div", { class: "page-head" }, h("h1", null, t("search"))), h("div", { class: "searchbox" }, input), out);
}

export function playerView(d, id) {
  const p = d.playerById.get(id);
  const club = nm(d, p.c);
  const clubGoals = d.played.filter((m) => m.s === d.latestSeason && (m.h === p.c || m.a === p.c)).reduce((n, m) => n + (m.h === p.c ? m.hg : m.ag), 0);
  const tile = (n, label) => h("div", { class: "tile" }, h("b", null, n), h("span", null, label));
  const hasMin = Number.isInteger(p.min) && p.min >= 90;
  const mates = d.squads.filter((x) => x.c === p.c && x.id !== p.id).sort((a, b) => (b.min || 0) - (a.min || 0)).slice(0, 12);
  return h("div", null,
    h("p", null, link("#/players", `← ${t("player.back")}`)),
    h("div", { class: "club-head club-hero", vars: { "--club": badgeColor(club) } }, badge(club),
      h("div", null, h("h1", null, pname(p, getLang())), h("p", { class: "sub" }, h("a", { href: `#/club/${p.c}`, class: "herolink" }, club)),
        h("p", { class: "chips-line" }, p.pos ? h("span", { class: "pill" }, t(`pos.${p.pos.toLowerCase()}`)) : null, p.num ? h("span", { class: "pill" }, `#${p.num}`) : null, p.u23 ? h("span", { class: "pill" }, t("player.u23")) : null))),
    h("h2", null, `${t("player.stats")} · ${seasonLabel(d.latestSeason)}`),
    h("div", { class: "tiles" }, tile(p.ap ?? "—", t("col.mp")), tile(p.min ?? "—", t("col.min")), tile(p.g ?? 0, t("col.goals")), tile(p.pg ?? 0, t("col.pen")), tile(p.y ?? 0, t("col.yc")), tile(p.r ?? 0, t("col.rc")), ...(Number.isInteger(p.as) ? [tile(p.as, t("stat.assists"))] : []), ...(Number.isInteger(p.cs) ? [tile(p.cs, t("stat.cs"))] : [])),
    h("div", { class: "tiles" },
      tile(hasMin ? ((p.g * 90) / p.min).toFixed(2) : "—", t("player.g90")),
      tile(p.ap && hasMin ? Math.round(p.min / p.ap) : "—", t("player.mpa")),
      tile(clubGoals && p.g ? `${Math.round((p.g / clubGoals) * 100)}%` : "—", t("player.share"))),
    mates.length ? h("section", null, h("h2", null, `${t("player.mates")} · ${club}`), h("ul", { class: "results-list" }, mates.map((x) => h("li", null, playerLink(x), h("span", { class: "muted" }, `${x.pos ? t(`pos.${x.pos.toLowerCase()}`) : ""}${x.g ? ` · ${x.g} ${t("col.goals")}` : ""}`))))) : null,
    h("p", { class: "notice" }, t("player.note")), h("p", { class: "btnrow" }, copyLinkBtn(`player/${p.id}`), reportLink(pname(p, getLang()))));
}

export function matchView(d, id) {
  const m = d.matchById.get(id);
  const done = Number.isInteger(m.hg) && Number.isInteger(m.ag);
  const hn = nm(d, m.h), an = nm(d, m.a);
  const goals = Array.isArray(m.g) ? m.g : [];
  const side = (s) => goals.filter((g) => g.s === s);
  const goalLine = (g) => h("li", null, `${g.p} ${g.m}'`, g.t === "pen" ? ` (${t("match.pen")})` : g.t === "og" ? ` (${t("match.og")})` : "");
  const pos = (cid) => ((d.standings[m.s] || []).find((x) => x.club === cid) || {}).pos;
  const games = d.played.filter((x) => x !== m && ((x.h === m.h && x.a === m.a) || (x.h === m.a && x.a === m.h))).sort((x, y) => y.d.localeCompare(x.d));
  let hw = 0, aw = 0, dr = 0;
  for (const x of games) { const hg = x.h === m.h ? x.hg : x.ag, ag = x.h === m.h ? x.ag : x.hg; if (hg > ag) hw++; else if (hg < ag) aw++; else dr++; }
  const week = d.matches.filter((x) => x.s === m.s && x !== m && Number.isInteger(m.w) && x.w === m.w);
  const pills = [fmtDate(m.d), fmtTime(m.d), m.v, Number.isInteger(m.w) ? t("mw.title", { n: m.w }) : "", seasonLabel(m.s)].filter(Boolean);
  const team = (cid, name) => h("div", { class: "mh-team" }, badge(name), h("a", { href: `#/club/${cid}`, class: "herolink" }, name),
    pos(cid) && m.s === d.latestSeason ? h("small", null, `${t("match.position")}: ${pos(cid)}`) : null,
    h("span", { class: "mh-form" }, t("match.form"), " ", formDots(formBefore(d, m, cid))));
  const out = h("div", null,
    h("p", null, link(`#/results?season=${m.s}`, `← ${t("allresults")}`)),
    h("div", { class: "club-hero match-hero", vars: { "--club": badgeColor(hn) } },
      team(m.h, hn),
      h("div", { class: "mh-score" }, done ? h("b", null, `${m.hg} – ${m.ag}`) : h("b", null, fmtTime(m.d) || t("vs")), done ? null : h("small", null, t("match.notplayed"))),
      team(m.a, an)),
    h("p", { class: "chips-line mh-pills" }, pills.map((x) => h("span", { class: "pill pill-light" }, x))),
    h("p", { class: "btnrow" }, copyLinkBtn(`match/${id}`), done ? shareBtnMatch(d, m) : null, isUpcoming(m) ? calBtn(d, [m], t("cal.add"), `${m.h}-vs-${m.a}.ics`) : null),
    h("div", { class: "grid cols-2" },
      h("section", { class: "card" }, h("h2", null, t("match.scorers")),
        done && goals.length ? h("div", { class: "mh-goals" }, h("ul", null, side("h").map(goalLine)), h("ul", { class: "away" }, side("a").map(goalLine))) : h("p", { class: "muted" }, done ? t("match.noscorers") : t("match.notplayed"))),
      h("section", { class: "card" }, h("h2", null, t("match.h2h")),
        games.length ? [h("div", { class: "h2h" },
          h("div", null, h("div", { class: "big" }, hw), h("span", { class: "muted" }, `${hn} ${t("cmp.wins")}`)),
          h("div", { class: "draws" }, h("div", { class: "big" }, dr), h("span", null, t("cmp.draws"))),
          h("div", null, h("div", { class: "big" }, aw), h("span", { class: "muted" }, `${an} ${t("cmp.wins")}`))), matchList(d, games.slice(0, 5))] : h("p", { class: "muted" }, t("match.h2hnone")))),
    week.length ? h("section", null, h("h2", null, t("match.week")), matchList(d, week, false)) : null,
    h("p", null, reportLink(`${hn} v ${an} ${m.s}`)));
  return out;
}
const shareBtnMatch = (d, m) => {
  const b = h("button", { class: "btn outline small", type: "button" }, t("share"));
  b.addEventListener("click", async () => {
    b.disabled = true; b.textContent = t("share.busy");
    try { await shareCard(d, "match", m); b.textContent = t("share.done"); } catch { b.textContent = t("share.fail"); }
    setTimeout(() => { b.textContent = t("share"); b.disabled = false; }, 2500);
  });
  return b;
};

// ---------- Data and downloads ----------
const csvCell = (v) => { const s = v === null || v === undefined ? "" : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
function downloadCsv(name, header, rows) {
  const text = `\uFEFF${[header, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n")}\r\n`; // BOM so Excel reads Amharic correctly
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
// Only datasets that are safe to reuse are listed. Squads and players stay off until publishing rights are confirmed.
const DATASETS = (d) => [
  { key: "clubs", n: d.clubs.length, header: ["id", "name", "name_am", "city", "current"], rows: () => d.clubs.map((c) => [c.id, c.name, c.am || "", c.city || "", c.current ? 1 : 0]) },
  { key: "standings", n: Object.values(d.standings).reduce((a, r) => a + r.length, 0), header: ["season", "pos", "club", "played", "won", "drawn", "lost", "goals_for", "goals_against", "points"],
    rows: () => Object.entries(d.standings).flatMap(([s, rs]) => rs.map((r) => [s, r.pos, r.club, r.p, r.w, r.d, r.l, r.gf, r.ga, r.pts])) },
  { key: "matches", n: d.matches.length, header: ["season", "date_utc", "matchweek", "home", "away", "home_goals", "away_goals", "venue"],
    rows: () => d.matches.map((m) => [m.s, m.d, m.w ?? "", m.h, m.a, Number.isInteger(m.hg) ? m.hg : "", Number.isInteger(m.ag) ? m.ag : "", m.v || ""]) },
  { key: "champions", n: d.champions.length, header: ["year", "club", "name"], rows: () => d.champions.map((c) => [c.year, c.club || "", c.name || ""]) },
];
export function dataView(d) {
  const cards = DATASETS(d).map((ds) => {
    const csv = h("button", { class: "calbtn", type: "button" }, `${t("data.csv")} ↓`);
    csv.addEventListener("click", () => downloadCsv(`kuas-meda-${ds.key}.csv`, ds.header, ds.rows()));
    return h("section", { class: "card" }, h("h2", null, ds.key), h("p", null, t(`data.${ds.key}`)), h("p", { class: "muted" }, t("data.rows", { n: ds.n.toLocaleString("en-US") })),
      h("p", { class: "dl-row" }, h("a", { class: "calbtn dl", href: `./data/${ds.key}.json`, target: "_blank", rel: "noopener" }, `${t("data.json")} ↓`), csv));
  });
  return h("div", null, h("div", { class: "page-head" }, h("h1", null, t("data.title"))),
    h("p", { class: "notice" }, t("data.intro")), h("div", { class: "grid cols-2 spaced" }, cards),
    h("p", { class: "muted" }, t("dataasof", { date: d.meta.built })));
}

export { standingsTable, matchList, bars };

// ---------- Embeddable widgets: builder page ----------
const WIDGETS = ["table", "fixtures", "results", "scorers"];
export function embedBuilderView(d) {
  const kind = h("select", { id: "emb-kind" }, WIDGETS.map((w) => h("option", { value: w }, t(`emb.${w}`))));
  const num = h("select", { id: "emb-n" }, [3, 5, 8, 10].map((n) => h("option", { value: n, selected: n === 5 }, n)));
  const lang = h("select", { id: "emb-lang" }, [["en", "English"], ["am", "አማርኛ"], ["om", "Afaan Oromoo"], ["so", "Soomaali"]].map(([k, v]) => h("option", { value: k, selected: k === getLang() }, v)));
  const code = h("textarea", { id: "emb-code", readonly: true, rows: 4, "aria-label": t("emb.code") });
  const frame = h("iframe", { class: "emb-preview", title: t("emb.preview"), loading: "lazy" });
  const copy = h("button", { class: "btn small", type: "button" }, t("emb.copy"));
  const update = () => {
    const base = new URL("embed/", new URL("./", location.href)).href;
    const src = `${base}?w=${kind.value}&n=${num.value}&lang=${lang.value}`;
    frame.setAttribute("src", src);
    code.value = `<iframe src="${src}" width="100%" height="${kind.value === "table" ? 80 + num.value * 46 : 120 + num.value * 64}" style="border:1px solid #ddd;max-width:520px" loading="lazy" title="Kuas-Meda"></iframe>`;
  };
  for (const el of [kind, num, lang]) el.addEventListener("change", update);
  copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(code.value); copy.textContent = t("share.copied"); } catch { code.select(); } setTimeout(() => { copy.textContent = t("emb.copy"); }, 2200); });
  queueMicrotask(update);
  return h("div", null, h("div", { class: "page-head" }, h("h1", null, t("emb.title"))), h("p", { class: "notice" }, t("emb.intro")),
    h("div", { class: "filters" }, h("label", { class: "field", for: "emb-kind" }, t("emb.kind"), kind), h("label", { class: "field", for: "emb-n" }, t("emb.rows"), num), h("label", { class: "field", for: "emb-lang" }, t("lang"), lang)),
    h("h2", null, t("emb.preview")), frame,
    h("h2", null, t("emb.code")), code, h("p", null, copy));
}
