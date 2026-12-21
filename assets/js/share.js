// Share cards: draws a PNG on a canvas in the browser. Nothing is uploaded anywhere.
import { initialsOf, badgeColor } from "./dom.js";
import { t, getLang, fmtDate } from "./i18n.js";
import { clubName, seasonLabel, formOf, topScorers, latestWeekResults, pname } from "./data.js";

const W = 1080, H = 1350;
const FONT = '"Segoe UI", system-ui, -apple-system, "Noto Sans", "Noto Sans Ethiopic", "Nyala", sans-serif';
const COL = { bg1: "#0b5d3b", bg2: "#08331f", gold: "#f2b705", chalk: "#f5f3ea", mute: "#b9cbbf", w: "#4cc38a", d: "#c9b458", l: "#ff6b7e" };

function fit(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > max) s = s.slice(0, -1);
  return `${s}…`;
}
function disc(ctx, x, y, r, name) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = badgeColor(name); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = COL.gold; ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = `700 ${Math.round(r * 0.8)}px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(initialsOf(name), x, y + 2);
}
function frame(title, sub) {
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, COL.bg1); g.addColorStop(1, COL.bg2);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(W - 80, 120, 260, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(W - 80, -140); ctx.lineTo(W - 80, 380); ctx.stroke();
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  ctx.fillStyle = COL.gold; ctx.font = `800 34px ${FONT}`; ctx.fillText("KUAS-MEDA  ኳስ ሜዳ", 70, 100);
  ctx.fillStyle = COL.chalk; ctx.font = `800 64px ${FONT}`; ctx.fillText(fit(ctx, title, W - 140), 70, 190);
  ctx.fillStyle = COL.mute; ctx.font = `500 32px ${FONT}`; ctx.fillText(fit(ctx, sub, W - 140), 70, 240);
  ctx.fillStyle = COL.mute; ctx.font = `500 26px ${FONT}`; ctx.fillText(t("share.footer"), 70, H - 50);
  ctx.textAlign = "right"; ctx.fillText(location.host || "", W - 70, H - 50); ctx.textAlign = "left";
  return [c, ctx];
}

function drawTable(d) {
  const season = d.latestSeason, rows = (d.standings[season] || []).slice(0, 10), lang = getLang();
  const [c, ctx] = frame(t("share.table"), `${seasonLabel(season)} · ${t("col.p")} ${rows[0]?.md ?? ""}`);
  const top = 310, rh = 92;
  ctx.fillStyle = COL.mute; ctx.font = `700 24px ${FONT}`; ctx.textAlign = "right";
  [[700, "col.p"], [790, "col.gd"], [900, "col.pts"]].forEach(([x, k]) => ctx.fillText(t(k), x, top - 18));
  ctx.textAlign = "left"; ctx.fillText(t("form"), 922, top - 18);
  rows.forEach((r, i) => {
    const y = top + i * rh;
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.09)"; ctx.fillRect(50, y, W - 100, rh - 8);
    if (r.pos === 1) { ctx.fillStyle = COL.gold; ctx.fillRect(50, y, 8, rh - 8); }
    const name = clubName(d, r.club, lang), cy = y + (rh - 8) / 2;
    ctx.fillStyle = COL.mute; ctx.font = `700 30px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(r.pos), 100, cy);
    disc(ctx, 170, cy, 28, name);
    ctx.textAlign = "left"; ctx.fillStyle = COL.chalk; ctx.font = `700 32px ${FONT}`; ctx.fillText(fit(ctx, name, 400), 215, cy);
    ctx.textAlign = "right"; ctx.font = `500 30px ${FONT}`; ctx.fillStyle = COL.mute; ctx.fillText(String(r.p), 700, cy);
    const gd = r.gf - r.ga; ctx.fillText(gd > 0 ? `+${gd}` : String(gd), 790, cy);
    ctx.fillStyle = COL.gold; ctx.font = `800 36px ${FONT}`; ctx.fillText(String(r.pts), 900, cy);
    formOf(d, season, r.club, 5).forEach((f, j) => { ctx.beginPath(); ctx.arc(930 + j * 20, cy, 7, 0, Math.PI * 2); ctx.fillStyle = COL[f]; ctx.fill(); });
  });
  return c;
}

function drawResults(d) {
  const season = d.latestSeason, res = latestWeekResults(d, season) || { week: "", list: [] }, lang = getLang();
  const [c, ctx] = frame(t("share.results"), `${t("mw.title", { n: res.week })} · ${seasonLabel(season)}`);
  const list = res.list.slice(0, 9), top = 290, rh = Math.min(120, Math.floor(900 / Math.max(list.length, 1)));
  list.forEach((m, i) => {
    const y = top + i * rh, cy = y + (rh - 10) / 2, hn = clubName(d, m.h, lang), an = clubName(d, m.a, lang);
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.09)"; ctx.fillRect(50, y, W - 100, rh - 10);
    ctx.textBaseline = "middle";
    ctx.textAlign = "right"; ctx.fillStyle = COL.chalk; ctx.font = `700 30px ${FONT}`; ctx.fillText(fit(ctx, hn, 290), 400, cy);
    disc(ctx, 450, cy, 26, hn);
    ctx.textAlign = "center"; ctx.fillStyle = COL.gold; ctx.font = `800 44px ${FONT}`; ctx.fillText(`${m.hg} – ${m.ag}`, W / 2, cy);
    disc(ctx, 630, cy, 26, an);
    ctx.textAlign = "left"; ctx.fillStyle = COL.chalk; ctx.font = `700 30px ${FONT}`; ctx.fillText(fit(ctx, an, 290), 680, cy);
  });
  if (!list.length) { ctx.fillStyle = COL.mute; ctx.font = `500 32px ${FONT}`; ctx.fillText(t("nomatches"), 70, 330); }
  else { ctx.fillStyle = COL.mute; ctx.font = `500 24px ${FONT}`; ctx.textAlign = "left"; ctx.fillText(fmtDate(res.list[0].d), 70, H - 100); }
  return c;
}

function drawScorers(d) {
  const season = d.latestSeason, rows = topScorers(d, 10), lang = getLang();
  const [c, ctx] = frame(t("share.scorers"), seasonLabel(season));
  const top = 290, rh = 92;
  rows.forEach((p, i) => {
    const y = top + i * rh, cy = y + (rh - 8) / 2, club = clubName(d, p.c, lang);
    ctx.fillStyle = i % 2 ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.09)"; ctx.fillRect(50, y, W - 100, rh - 8);
    if (i === 0) { ctx.fillStyle = COL.gold; ctx.fillRect(50, y, 8, rh - 8); }
    ctx.textBaseline = "middle"; ctx.textAlign = "center"; ctx.fillStyle = COL.mute; ctx.font = `700 30px ${FONT}`; ctx.fillText(String(i + 1), 100, cy);
    disc(ctx, 170, cy, 28, club);
    ctx.textAlign = "left"; ctx.fillStyle = COL.chalk; ctx.font = `700 32px ${FONT}`; ctx.fillText(fit(ctx, pname(p, lang), 560), 215, cy - 14);
    ctx.fillStyle = COL.mute; ctx.font = `500 24px ${FONT}`; ctx.fillText(fit(ctx, club, 560), 215, cy + 20);
    ctx.textAlign = "right"; ctx.fillStyle = COL.gold; ctx.font = `800 44px ${FONT}`; ctx.fillText(String(p.g), W - 90, cy);
  });
  return c;
}

function drawMatch(d, m) {
  const lang = getLang(), hn = clubName(d, m.h, lang), an = clubName(d, m.a, lang);
  const [c, ctx] = frame(t("share.match"), `${fmtDate(m.d)} · ${seasonLabel(m.s)}${m.v ? ` · ${m.v}` : ""}`);
  ctx.textBaseline = "middle";
  disc(ctx, 215, 470, 100, hn); disc(ctx, 865, 470, 100, an);
  ctx.textAlign = "center"; ctx.fillStyle = COL.chalk; ctx.font = `700 40px ${FONT}`;
  ctx.fillText(fit(ctx, hn, 380), 215, 620); ctx.fillText(fit(ctx, an, 380), 865, 620);
  ctx.fillStyle = COL.gold; ctx.font = `800 100px ${FONT}`; ctx.fillText(`${m.hg} – ${m.ag}`, W / 2, 470);
  const goals = Array.isArray(m.g) ? m.g : [];
  ctx.font = `500 32px ${FONT}`; ctx.fillStyle = COL.chalk;
  goals.slice(0, 8).forEach((g, i) => {
    const line = `${g.p} ${g.m}'${g.t === "pen" ? " (pen)" : g.t === "og" ? " (og)" : ""}`;
    ctx.textAlign = g.s === "a" ? "left" : "right";
    ctx.fillText(fit(ctx, line, 470), g.s === "a" ? W / 2 + 30 : W / 2 - 30, 760 + i * 56);
  });
  return c;
}

const DRAW = { table: drawTable, results: drawResults, scorers: drawScorers, match: drawMatch };

export async function shareCard(d, kind, arg) {
  const canvas = DRAW[kind](d, arg);
  const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
  if (!blob) throw new Error("no image");
  const name = kind === "match" ? `kuas-meda-${arg.h}-v-${arg.a}.png` : `kuas-meda-${kind}-${d.latestSeason}.png`;
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Kuas-Meda" }); return; } catch (e) { if (e && e.name === "AbortError") return; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
