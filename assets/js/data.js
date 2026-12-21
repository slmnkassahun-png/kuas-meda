// Loads the static data files and derives the numbers shown on the site.
const FILES = ["clubs", "standings", "matches", "champions", "meta"];

export async function loadData() {
  const parts = await Promise.all(FILES.map(async (f) => {
    const r = await fetch(`data/${f}.json`, { credentials: "omit", cache: "no-cache" });
    if (!r.ok) throw new Error(`${f}: ${r.status}`);
    return r.json();
  }));
  const [clubs, standings, matches, champions, meta] = parts;
  if (!Array.isArray(clubs) || !Array.isArray(matches) || typeof standings !== "object") throw new Error("bad data shape");

  // Optional files: the site must still work if they are missing.
  const opt = async (f) => { try { const r = await fetch(`data/${f}.json`, { credentials: "omit", cache: "no-cache" }); return r.ok ? await r.json() : []; } catch { return []; } };
  const [players, stadiums, squads] = await Promise.all([opt("players"), opt("stadiums"), opt("squads")]);

  const slug = (x) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "player";
  const taken = new Map();
  for (const p of Array.isArray(squads) ? squads : []) {
    const base = `${p.c}-${slug(p.n)}`, k = taken.get(base) || 0; taken.set(base, k + 1);
    p.id = k ? `${base}-${k + 1}` : base;
  }
  const playerById = new Map((Array.isArray(squads) ? squads : []).map((p) => [p.id, p]));
  const clubById = new Map(clubs.map((c) => [c.id, c]));
  const seasons = Object.keys(standings).sort();
  const matchSeasons = [...new Set(matches.map((m) => m.s))].sort();
  const played = matches.filter((m) => Number.isInteger(m.hg) && Number.isInteger(m.ag));

  const titleCount = new Map();
  for (const c of champions) {
    if (!c.name) continue;
    titleCount.set(c.name, (titleCount.get(c.name) || 0) + 1);
  }
  const titles = [...titleCount.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  return { playerById, squads: Array.isArray(squads) ? squads : [], players: Array.isArray(players) ? players : [], stadiums: Array.isArray(stadiums) ? stadiums : [], clubs, clubById, standings, seasons, matches, played, matchSeasons, champions, titles, meta,
    latestSeason: seasons[seasons.length - 1] };
}

export function record(data, id) {
  const r = { p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0 };
  for (const m of data.played) {
    if (m.h !== id && m.a !== id) continue;
    const home = m.h === id, gf = home ? m.hg : m.ag, ga = home ? m.ag : m.hg;
    r.p++; r.gf += gf; r.ga += ga;
    if (gf > ga) r.w++; else if (gf === ga) r.d++; else r.l++;
  }
  return r;
}

export function headToHead(data, a, b) {
  const games = data.played.filter((m) => (m.h === a && m.a === b) || (m.h === b && m.a === a));
  const r = { games, aw: 0, bw: 0, d: 0, ag: 0, bg: 0 };
  for (const m of games) {
    const aGoals = m.h === a ? m.hg : m.ag, bGoals = m.h === a ? m.ag : m.hg;
    r.ag += aGoals; r.bg += bGoals;
    if (aGoals > bGoals) r.aw++; else if (aGoals < bGoals) r.bw++; else r.d++;
  }
  return r;
}

export function clubName(data, id, lang) {
  const c = data.clubById.get(id);
  if (!c) return id;
  return lang === "am" && c.am ? c.am : c.name;
}

export const seasonLabel = (s) => (s.length === 7 ? `${s.slice(0, 4)}/${s.slice(5)}` : s);

// Last results of a club in a season, oldest first: "w", "d" or "l".
export function formOf(data, season, id, n = 5) {
  return data.played.filter((m) => m.s === season && (m.h === id || m.a === id)).sort((a, b) => a.d.localeCompare(b.d)).slice(-n)
    .map((m) => { const home = m.h === id, gf = home ? m.hg : m.ag, ga = home ? m.ag : m.hg; return gf > ga ? "w" : gf < ga ? "l" : "d"; });
}

export const pname = (p, lang) => (lang === "am" && p.a ? p.a : p.n);

export function topScorers(data, n = 10) {
  return data.squads.filter((p) => p.g > 0).sort((a, b) => b.g - a.g || (a.ap ?? 99) - (b.ap ?? 99) || a.n.localeCompare(b.n)).slice(0, n);
}

// The matchweek to feature: the first week from the latest played one onward that still has a kick-off ahead,
// or the latest played week if nothing is ahead. Postponed games from earlier weeks are returned separately.
export function matchweek(data, season, now = Date.now()) {
  const ms = data.matches.filter((m) => m.s === season && Number.isInteger(m.w));
  if (!ms.length) return null;
  const isUp = (m) => !Number.isInteger(m.hg) && new Date(m.d).getTime() >= now - 3 * 3600e3;
  const playedW = ms.filter((m) => Number.isInteger(m.hg)).map((m) => m.w);
  const lastW = playedW.length ? Math.max(...playedW) : Math.min(...ms.map((m) => m.w));
  const ahead = ms.filter((m) => isUp(m) && m.w >= lastW);
  const week = ahead.length ? Math.min(...ahead.map((m) => m.w)) : lastW;
  const list = ms.filter((m) => m.w === week).sort((a, b) => a.d.localeCompare(b.d));
  const postponed = ms.filter((m) => isUp(m) && m.w < week).sort((a, b) => a.d.localeCompare(b.d));
  const up = ms.filter(isUp);
  const nextKick = up.length ? Math.min(...up.map((m) => new Date(m.d).getTime())) : null;
  return { week, list, postponed, nextKick };
}

// Latest played matchweek of a season (for share cards).
export function latestWeekResults(data, season) {
  const ms = data.played.filter((m) => m.s === season && Number.isInteger(m.w));
  if (!ms.length) return null;
  const week = Math.max(...ms.map((m) => m.w));
  return { week, list: ms.filter((m) => m.w === week).sort((a, b) => a.d.localeCompare(b.d)) };
}
