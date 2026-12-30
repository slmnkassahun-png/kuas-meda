// Visitor preferences. Everything is stored only in this browser (localStorage) and every access is guarded.
export const REPO = "https://github.com/slmnkassahun-png/kuas-meda";
const get = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* ignore */ } };

export const getMyClub = () => get("km-myclub");
export const setMyClub = (id) => set("km-myclub", id);

// Text size: 0 = normal, 1 = large, 2 = extra large. Contrast: "high" or off.
export const getTextLevel = () => { const n = parseInt(get("km-text") || "0", 10); return n >= 0 && n <= 2 ? n : 0; };
export function applyA11y() {
  const root = document.documentElement, lvl = getTextLevel();
  if (lvl) root.dataset.text = String(lvl); else delete root.dataset.text;
  if (get("km-contrast") === "high") root.dataset.contrast = "high"; else delete root.dataset.contrast;
}
export function setTextLevel(n) { set("km-text", String(Math.max(0, Math.min(2, n)))); applyA11y(); }
export function toggleContrast() { set("km-contrast", get("km-contrast") === "high" ? null : "high"); applyA11y(); return get("km-contrast") === "high"; }
export const contrastOn = () => get("km-contrast") === "high";

export function countVisit() { const n = (parseInt(get("km-visits") || "0", 10) || 0) + 1; set("km-visits", String(n)); return n; }
export const installDismissed = () => get("km-install-dismissed") === "1";
export const dismissInstall = () => set("km-install-dismissed", "1");

// Link that opens a pre-filled GitHub issue (needs a free GitHub account to submit).
export function reportUrl(what, question) {
  const title = `Correction: ${what}`.slice(0, 100);
  const body = `Page: ${location.href}\n\n${question}\n\n`;
  return `${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}
