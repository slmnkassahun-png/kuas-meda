// Widget page for <iframe> embedding: ?w=table|fixtures|results|scorers &n=5 &lang=en|am|om|so
import { h, clear } from "./dom.js";
import { t, initLang, setLang, LANGS } from "./i18n.js";
import { loadData, topScorers, matchweek } from "./data.js";
import { standingsTable, matchList } from "./views.js";

const q = new URLSearchParams(location.search);
const kind = ["table", "fixtures", "results", "scorers"].includes(q.get("w")) ? q.get("w") : "table";
const n = Math.max(1, Math.min(12, parseInt(q.get("n"), 10) || 5));
const SITE = new URL("../", location.href).href;

async function start() {
  const app = document.getElementById("app");
  initLang(); if (LANGS[q.get("lang")]) setLang(q.get("lang"));
  let d;
  try { d = await loadData(); } catch { app.textContent = t("failed"); return; }
  const latest = d.latestSeason;
  let title = "", body = null;
  if (kind === "table") { title = t("nav.table"); body = standingsTable(d, latest, n, true); }
  else if (kind === "results") { title = t("latest"); body = matchList(d, [...d.played].slice(-n).reverse()); }
  else if (kind === "fixtures") {
    const mw = matchweek(d, latest);
    title = mw ? t("mw.title", { n: mw.week }) : t("upcoming");
    body = mw ? matchList(d, mw.list.slice(0, n), true) : h("p", { class: "muted" }, t("noupcoming"));
  } else {
    title = t("home.scorers");
    body = h("ol", { class: "scorelist" }, topScorers(d, n).map((p) => h("li", null, h("span", { class: "who" }, h("b", null, p.n), h("a", { href: `#/club/${p.c}` }, d.clubById.get(p.c)?.name || p.c)), h("span", { class: "goals" }, p.g))));
  }
  clear(app).append(h("section", { class: "card embed-card" }, h("h2", null, `${title} · ${latest.replace("-", "/")}`), body,
    h("p", { class: "embed-credit" }, h("a", { href: SITE, target: "_blank", rel: "noopener" }, "Kuas-Meda ኳስ ሜዳ"))));
  // Links inside the widget open the full site in a new tab
  for (const a of app.querySelectorAll('a[href^="#/"]')) { a.setAttribute("href", SITE + a.getAttribute("href")); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); }
  for (const b of app.querySelectorAll("button")) b.remove();
}
start();
