// Calendar (.ics) download for fixtures. Generated in the browser; nothing is uploaded.
const pad = (n) => String(n).padStart(2, "0");
const stamp = (ms) => { const d = new Date(ms); return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`; };
const esc = (s) => String(s).replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

// events: [{ id, start (ISO string), title, place, note }]
export function downloadIcs(filename, events) {
  const now = stamp(Date.now());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kuas-Meda//Fixtures//EN", "CALSCALE:GREGORIAN"];
  for (const e of events) {
    const start = Date.parse(e.start);
    if (!Number.isFinite(start)) continue;
    lines.push("BEGIN:VEVENT", `UID:${esc(e.id)}@kuas-meda`, `DTSTAMP:${now}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(start + 2 * 3600e3)}`,
      `SUMMARY:${esc(e.title)}`, e.place ? `LOCATION:${esc(e.place)}` : null, e.note ? `DESCRIPTION:${esc(e.note)}` : null, "END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  const blob = new Blob([`${lines.filter(Boolean).join("\r\n")}\r\n`], { type: "text/calendar" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
