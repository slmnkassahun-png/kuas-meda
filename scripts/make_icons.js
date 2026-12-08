// Renders the PNG icons and the social image from the SVG mark. Run: node scripts/make_icons.js
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");
const svg = fs.readFileSync(path.join(__dirname, "../assets/img/favicon.svg"), "utf8");
(async () => {
  const b = await chromium.launch(); const out = path.join(__dirname, "../assets/img");
  for (const n of [192, 512]) {
    const p = await b.newPage({ viewport: { width: n, height: n } });
    await p.setContent(`<body style="margin:0;background:#0b5d3b">${svg.replace("<svg ", `<svg width="${n}" height="${n}" `)}</body>`);
    await p.screenshot({ path: path.join(out, `icon-${n}.png`) });
  }
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(`<body style="margin:0;width:1200px;height:630px;background:linear-gradient(135deg,#0b5d3b,#0a4a31);color:#fff;font-family:system-ui,'Noto Sans Ethiopic',sans-serif;display:flex;align-items:center;gap:56px;padding:0 90px;box-sizing:border-box">
    ${svg.replace("<svg ", '<svg width="280" height="280" ')}
    <div><div style="font-size:92px;font-weight:800;letter-spacing:-2px">Kuas-Meda</div><div style="font-size:54px;color:#f2b705;font-weight:700;margin:4px 0 22px">ኳስ ሜዳ</div><div style="font-size:36px;opacity:.9">Every Ethiopian match, on the record.</div></div></body>`);
  await p.screenshot({ path: path.join(out, "og-image.png") });
  await b.close();
})();
