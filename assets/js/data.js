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

  return { squads: Array.isArray(squads) ? squads : [], players: Array.isArray(players) ? players : [], stadiums: Array.isArray(stadiums) ? stadiums : [], clubs, clubById, standings, seasons, matches, played, matchSeasons, champions, titles, meta,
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
