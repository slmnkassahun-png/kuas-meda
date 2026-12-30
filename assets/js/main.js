import { h, s, clear, logoMark } from "./dom.js";
import { t, initLang, setLang, getLang, LANGS, BETA } from "./i18n.js";
import { loadData, pname, clubName } from "./data.js";
import * as V from "./views.js";
import * as H from "./hub.js";
import * as L from "./legal.js";
import { applyA11y, getTextLevel, setTextLevel, toggleContrast, contrastOn, reportUrl, countVisit, installDismissed, dismissInstall } from "./prefs.js";

const app = document.getElementById("app");
const navEl = document.getElementById("nav");
const toolsEl = document.getElementById("tools");
const footEl = document.getElementById("foot");
let data = null;

const CORE = new Set(["home", "table", "results", "clubs", "players"]);
const ROUTES = [["home", ""], ["table", "table"], ["results", "results"], ["clubs", "clubs"], ["compare", "compare"], ["history", "history"], ["players", "players"], ["about", "about"]];

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const [path, query = ""] = raw.split("?");
  const q = {};
  for (const [k, v] of new URLSearchParams(query)) if (/^[\w-]{1,40}$/.test(k) && /^[\w.-]{0,40}$/.test(v)) q[k] = v; // only simple tokens
  const parts = path.split("/").filter(Boolean);
  return { parts, q };
}
const nav = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

const icon = (...kids) => s("svg", { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" }, ...kids);
const searchIcon = () => icon(s("circle", { cx: 11, cy: 11, r: 7 }), s("line", { x1: 16.5, y1: 16.5, x2: 21, y2: 21 }));
const themeIcon = () => icon(s("circle", { cx: 12, cy: 12, r: 9 }), s("path", { d: "M12 3a9 9 0 0 1 0 18z", fill: "currentColor" }));

function langMenu() {
  const sel = h("select", { class: "lang-select", title: t("lang"), "aria-label": t("lang") },
    Object.entries(LANGS).map(([k, name]) => h("option", { value: k, lang: k, selected: k === getLang() }, name)));
  sel.addEventListener("change", () => { setLang(sel.value); render(); });
  return sel;
}

function chrome() {
  const { parts } = parseHash();
  const current = parts[0] || "";
  const active = parts[0] === "club" ? "clubs" : current;
  clear(navEl);
  for (const [key, path] of ROUTES) navEl.append(h("a", { href: `#/${path}`, class: CORE.has(key) ? "core" : "extra", "aria-current": active === path ? "page" : null }, t(`nav.${key}`)));
  clear(toolsEl);
  toolsEl.append(
    h("a", { class: "btn-icon", href: "#/search", title: `${t("search")} (/)`, "aria-label": t("search") }, searchIcon()),
    langMenu(),
    h("button", { class: "btn-icon", type: "button", title: t("theme"), "aria-label": t("theme"), onclick: toggleTheme }, themeIcon()));
  clear(footEl);
  footEl.append(h("span", null, t("footer"), BETA.has(getLang()) ? ` ${t("lang.beta")}` : ""), h("span", null, h("a", { href: "#/compare" }, t("nav.compare")), " · ", h("a", { href: "#/history" }, t("nav.history")), " · ", h("a", { href: "#/data" }, t("nav.data")), " · ", h("a", { href: "#/embed" }, t("emb.title")), " · ", h("a", { href: "#/contribute" }, t("legal.contribute")), " · ", h("a", { href: "#/terms" }, t("legal.terms")), " · ", h("a", { href: "#/privacy" }, t("legal.privacy")), " · ", h("a", { href: "#/about" }, t("nav.about")), " · © Kuas-Meda"));
  footEl.append(h("div", { class: "foot-tools" },
    h("span", { class: "ft-label" }, t("a11y.text")),
    h("button", { class: "calbtn", type: "button", "aria-label": `${t("a11y.text")} −`, onclick: () => { setTextLevel(getTextLevel() - 1); } }, "A−"),
    h("button", { class: "calbtn", type: "button", "aria-label": `${t("a11y.text")} +`, onclick: () => { setTextLevel(getTextLevel() + 1); } }, "A+"),
    h("button", { class: "calbtn", type: "button", "aria-pressed": contrastOn() ? "true" : "false", onclick: () => { toggleContrast(); chrome(); } }, t("a11y.contrast")),
    h("button", { class: "calbtn", type: "button", onclick: () => { setTextLevel(0); if (contrastOn()) toggleContrast(); chrome(); } }, t("a11y.reset")),
    h("a", { class: "reportlink", href: reportUrl(document.title.replace(/ · .*/, "") || "Kuas-Meda", t("report.q")), target: "_blank", rel: "noopener noreferrer" }, t("report"))));
  document.querySelector(".skip").textContent = t("skip");
}

function toggleTheme() {
  const cur = document.documentElement.dataset.theme || "light";
  const next = cur === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("km-theme", next); } catch { /* ignore */ }
}

function viewFor({ parts, q }) {
  const [a, b] = parts;
  if (!a) return [V.home(data), ""];
  if (a === "table") return [V.tableView(data, q, nav), t("nav.table")];
  if (a === "results") return [V.resultsView(data, q, nav), t("nav.results")];
  if (a === "clubs") return [V.clubsView(data), t("nav.clubs")];
  if (a === "club" && b && data.clubById.has(b)) return [V.clubView(data, b), data.clubById.get(b).name];
  if (a === "compare") return [V.compareView(data, q, nav), t("nav.compare")];
  if (a === "history") return [V.historyView(data), t("nav.history")];
  if (a === "players") return [H.playersView(data), t("nav.players")];
  if (a === "career") return [H.careerView(data), t("nav.career")];
  if (a === "stadiums") return [H.stadiumsView(data), t("nav.stadiums")];
  if (a === "transfers") return [H.transfersView(data), t("nav.transfers")];
  if (a === "heatmaps") return [H.heatmapsView(data), t("nav.heatmaps")];
  if (a === "match" && b && data.matchById.has(b)) { const m = data.matchById.get(b); return [V.matchView(data, b), `${clubName(data, m.h, getLang())} – ${clubName(data, m.a, getLang())}`]; }
  if (a === "embed") return [V.embedBuilderView(data), t("emb.title")];
  if (a === "data") return [V.dataView(data), t("nav.data")];
  if (a === "terms") return [L.termsView(), t("legal.terms")];
  if (a === "privacy") return [L.privacyView(), t("legal.privacy")];
  if (a === "contribute") return [L.contributeView(data), t("legal.contribute")];
  if (a === "search") return [V.searchView(data), t("search")];
  if (a === "player" && b && data.playerById.has(b)) return [V.playerView(data, b), pname(data.playerById.get(b), getLang())];
  if (a === "about") return [V.aboutView(data), t("nav.about")];
  return [V.notFound(), t("notfound")];
}

let lastKey = "";
function render() {
  chrome();
  if (!data) return;
  const route = parseHash();
  const [view, title] = viewFor(route);
  clear(app).append(view);
  document.title = title ? `${title} · Kuas-Meda ኳስ ሜዳ` : "Kuas-Meda ኳስ ሜዳ · Ethiopian football on the record";
  const key = route.parts.join("/");
  if (key !== lastKey) { window.scrollTo(0, 0); app.focus({ preventScroll: true }); lastKey = key; }
}

function installHint() {
  const visits = countVisit();
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  if (standalone || installDismissed() || visits < 2) return;
  let bar = null, deferred = null;
  const close = () => { dismissInstall(); if (bar) bar.remove(); bar = null; };
  const show = (text, withInstall) => {
    if (bar) bar.remove();
    bar = h("div", { class: "install", role: "region", "aria-label": t("install.btn") }, h("span", null, text),
      withInstall ? h("button", { class: "btn small", type: "button", onclick: async () => { if (deferred) { deferred.prompt(); try { await deferred.userChoice; } catch { /* ignore */ } } close(); } }, t("install.btn")) : null,
      h("button", { class: "calbtn", type: "button", onclick: close }, t("install.close")));
    document.body.append(bar);
  };
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; show(t("install.title"), true); });
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) show(t("install.ios"), false);
}

async function start() {
  applyA11y();
  try { const th = localStorage.getItem("km-theme"); if (th === "dark" || th === "light") document.documentElement.dataset.theme = th; } catch { /* ignore */ }
  initLang();
  document.getElementById("brand-mark").append(logoMark());
  chrome();
  clear(app).append(V.loading());
  try { data = await loadData(); } catch { clear(app).append(V.failed()); return; }
  render();
  addEventListener("hashchange", render);
}
function setupExtras() {
  // "/" opens search, unless the visitor is typing in a field
  addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !/^(INPUT|SELECT|TEXTAREA)$/.test(tag)) { e.preventDefault(); nav("#/search"); }
  });
  // Offline banner
  const bar = h("div", { class: "offline", role: "status" }, t("offline"));
  bar.hidden = navigator.onLine;
  document.body.prepend(bar);
  addEventListener("offline", () => { bar.textContent = t("offline"); bar.hidden = false; });
  addEventListener("online", () => { bar.hidden = true; });
  // Installable + offline: the service worker only runs on https or localhost
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => { /* optional */ }); });
  }
}
setupExtras();
installHint();
start();
