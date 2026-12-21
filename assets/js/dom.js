// Safe DOM helpers. Data is only ever inserted as text nodes, never parsed as HTML.
const SVG_NS = "http://www.w3.org/2000/svg";
const SAFE_ATTR = /^(class|id|href|type|value|for|role|tabindex|title|colspan|scope|selected|disabled|lang|dir|data-[\w-]+|aria-[\w-]+|viewBox|width|height|d|x|y|x1|x2|y1|y2|cx|cy|r|rx|fill|stroke|stroke-width|text-anchor|points|transform|focusable|preserveAspectRatio|dominant-baseline|font-size|font-weight|placeholder|min|max|maxlength|autocomplete|opacity|fill-opacity|stroke-opacity|stroke-dasharray|stroke-linecap|stroke-linejoin|target|rel|download|readonly|rows|aria-hidden)$/;

function build(el, attrs, children) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === "text") el.textContent = String(v);
    else if (k === "vars") for (const [n, val] of Object.entries(v)) el.style.setProperty(n, String(val)); // CSSOM is allowed by CSP
    else if (SAFE_ATTR.test(k)) {
      if (k === "href" && !/^(#|\.\/|\/|https:\/\/|mailto:)/.test(String(v))) continue; // blocks javascript: and data: URLs
      el.setAttribute(k, v === true ? "" : String(v));
    }
  }
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
export const h = (tag, attrs, ...children) => build(document.createElement(tag), attrs, children);
export const s = (tag, attrs, ...children) => build(document.createElementNS(SVG_NS, tag), attrs, children);
export const clear = (node) => { while (node.firstChild) node.removeChild(node.firstChild); return node; };

// Deterministic club badge: initials on a brand-coloured disc. No club crests are used.
const BADGE_COLORS = ["#0b5d3b", "#0e7348", "#10231a", "#7a5c00", "#a31d2f", "#1d4f6e", "#4b3a7a", "#3b6b1f"];
export function badgeColor(name) {
  let n = 0;
  for (const ch of name) n = (n * 31 + ch.codePointAt(0)) >>> 0;
  return BADGE_COLORS[n % BADGE_COLORS.length];
}
export function initialsOf(name) {
  const words = name.replace(/[^\p{L}\s]/gu, "").split(/\s+/).filter(Boolean);
  return (words.length > 1 ? words[0][0] + words[1][0] : (words[0] || "?").slice(0, 2)).toUpperCase();
}
export function badge(name, cls = "badge") {
  return s("svg", { class: cls, viewBox: "0 0 40 40", role: "img", "aria-label": name, focusable: "false" },
    s("circle", { cx: 20, cy: 20, r: 19, fill: badgeColor(name), stroke: "#f2b705", "stroke-width": 2 }),
    s("text", { x: 20, y: 25, "text-anchor": "middle", fill: "#ffffff", "font-size": 14 }, initialsOf(name)));
}

export function logoMark() {
  return s("svg", { viewBox: "0 0 64 64", "aria-hidden": "true", focusable: "false" },
    s("rect", { x: 2, y: 2, width: 60, height: 60, rx: 14, fill: "#0b5d3b" }),
    s("rect", { x: 2, y: 2, width: 60, height: 60, rx: 14, fill: "none", stroke: "#f5f3ea", "stroke-width": 2 }),
    s("line", { x1: 32, y1: 8, x2: 32, y2: 56, stroke: "#f5f3ea", "stroke-width": 2.5 }),
    s("circle", { cx: 32, cy: 32, r: 12, fill: "none", stroke: "#f5f3ea", "stroke-width": 2.5 }),
    s("circle", { cx: 32, cy: 20, r: 5, fill: "#f2b705" }));
}
