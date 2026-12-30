// UI strings. English is the source; Amharic must be reviewed by a native speaker before launch.
// English and Amharic live in STR below. Afaan Oromoo, Somali and Afar live in lang/*.js (English is the fallback for any missing key).
// A language appears in the menu only when its file has translations, so Afar stays hidden until someone fills lang/aa.js.
import OM from "./lang/om.js";
import SO from "./lang/so.js";
import AA from "./lang/aa.js";
const EXTRA = { om: OM, so: SO, aa: AA };
const NAMES = { en: "English", am: "አማርኛ", om: "Afaan Oromoo", so: "Soomaali", aa: "Qafar af" };
export const BETA = new Set(Object.keys(EXTRA).filter((k) => Object.keys(EXTRA[k].s).length));
export const LANGS = Object.fromEntries(Object.entries(NAMES).filter(([k]) => k === "en" || k === "am" || BETA.has(k)));
export const aboutExtra = (l) => (EXTRA[l] && EXTRA[l].about.length ? EXTRA[l].about : null);

const STR = {
  skip: ["Skip to content", "ወደ ይዘት ዝለል"],
  tagline: ["Every Ethiopian match, on the record.", "እያንዳንዱ የኢትዮጵያ ጨዋታ በመዝገብ ላይ።"],
  "nav.home": ["Home", "መነሻ"], "nav.table": ["Table", "ሰንጠረዥ"], "nav.results": ["Results", "ውጤቶች"],
  "nav.clubs": ["Clubs", "ክለቦች"], "nav.compare": ["Compare", "ማወዳደር"], "nav.history": ["History", "ታሪክ"],
 "nav.about": ["About & data", "ስለ መረጃው"],
    "nav.players": ["Players", "ተጫዋቾች"],
    "nav.transfers": ["Transfers", "ዝውውሮች"],
    "nav.career": ["Career", "የሙያ ታሪክ"],
    "nav.stadiums": ["Stadiums", "ስታዲየሞች"],
    "nav.heatmaps": ["Heatmaps", "ሂትማፕ"],
  "mw.title": ["Matchweek {n}", "ሳምንት {n}"], "mw.next": ["Next kick-off in {x}", "ቀጣዩ ጨዋታ በ{x} ውስጥ"], "mw.live": ["Kick-offs under way", "ጨዋታዎች ተጀምረዋል"], "mw.postponed": ["Rescheduled matches", "የተላለፉ ጨዋታዎች"], "mw.link": ["All results", "ሁሉም ውጤቶች"],
  "unit.d": ["d", "ቀ"], "unit.h": ["h", "ሰ"], "unit.m": ["m", "ደ"],
  form: ["Form", "አቋም"], "form.label": ["Last 5 matches", "የመጨረሻ 5 ጨዋታዎች"],
  "zone.leader": ["Leader", "መሪ"], "zone.top": ["Top 3", "ከፍተኛ 3"], "zone.bottom": ["Bottom 3", "የመጨረሻ 3"],
  share: ["Share image", "ምስል አጋራ"], "share.busy": ["Making image…", "ምስል በመሥራት ላይ…"], "share.done": ["Image ready ✓", "ምስሉ ተዘጋጅቷል ✓"], "share.fail": ["Could not make the image", "ምስሉን መሥራት አልተቻለም"],
  "share.footer": ["Unofficial data · kuas-meda", "ኦፊሴላዊ ያልሆነ መረጃ · ኳስ ሜዳ"], "share.table": ["League table", "የሊግ ሰንጠረዥ"], "share.results": ["Matchweek results", "የሳምንቱ ውጤቶች"], "share.scorers": ["Top scorers", "ከፍተኛ ግብ አግቢዎች"],
  "club.standing": ["{pos} in the {season} table · {pts} pts", "በ{season} ሰንጠረዥ {pos}ኛ · {pts} ነጥብ"],
  updated: ["Results up to {date}", "ውጤቶች እስከ {date}"], "nav.menu": ["More", "ተጨማሪ"], "home.scorers": ["Top scorers", "ከፍተኛ ግብ አግቢዎች"],
  search: ["Search", "ፈልግ"], "search.ph": ["Search clubs and players", "ክለቦችንና ተጫዋቾችን ፈልግ"], "search.hint": ["Type at least 2 letters. Tip: press / anywhere to open search.", "ቢያንስ 2 ፊደላት ይጻፉ። ጠቃሚ ምክር፡ ፍለጋውን ለመክፈት / ይጫኑ።"], "search.none": ["Nothing found.", "ምንም አልተገኘም።"],
  offline: ["You are offline. Showing the last saved data.", "ከመስመር ውጭ ነዎት። የመጨረሻው የተቀመጠ መረጃ እየታየ ነው።"],
  "player.stats": ["Season stats", "የውድድር ዘመን ስታቲስቲክስ"], "player.g90": ["Goals per 90", "በ90 ደቂቃ ግቦች"], "player.mpa": ["Minutes per match", "በጨዋታ ደቂቃ"], "player.share": ["Share of club goals", "ከክለቡ ግቦች ድርሻ"],
  "player.mates": ["Teammates", "የቡድን አጋሮች"], "player.u23": ["Under 23", "ከ23 ዓመት በታች"], "player.back": ["All players", "ሁሉም ተጫዋቾች"], "player.nomin": ["Minutes not available", "ደቂቃዎች አልተገኙም"],
  "player.note": ["The name is transliterated from Amharic and may be misspelled. Stats come from the 2026/27 player tracker.", "ስሙ ከአማርኛ የተፃፈ ስለሆነ ሊሳሳት ይችላል። ስታቲስቲክሱ ከ2019 የተጫዋቾች መከታተያ የተወሰደ ነው።"],
  "col.pen": ["Pens", "ፍጹም ቅጣት"],
  "club.follow": ["☆ Follow this club", "☆ ክለቡን ተከተል"], "club.following": ["★ My club", "★ የእኔ ክለብ"],
  "myclub.title": ["My club", "የእኔ ክለብ"], "myclub.next": ["Next match", "ቀጣይ ጨዋታ"], "myclub.last": ["Last result", "የመጨረሻ ውጤት"], "myclub.none": ["No upcoming match in the data.", "በመረጃው ውስጥ የሚቀጥል ጨዋታ የለም።"],
  "myclub.unfollow": ["Stop following", "መከታተል አቁም"], "myclub.hint": ["Follow your club: open a club page and tap the star. It stays in this browser only.", "ክለብዎን ይከተሉ፦ የክለቡን ገጽ ከፍተው ኮከቡን ይንኩ። በዚህ አሳሽ ውስጥ ብቻ ይቀመጣል።"],
  "cal.add": ["+ Calendar", "+ ካላንደር"], "cal.all": ["Add all fixtures to calendar", "ሁሉንም ጨዋታዎች ወደ ካላንደር ጨምር"], "cal.note": ["Kick-off times can change. Check before you travel.", "የጨዋታ ሰዓት ሊቀየር ይችላል። ከመሄድዎ በፊት ያረጋግጡ።"],
  "sort.by": ["Sort by {col}", "በ{col} ደርድር"], "sort.hint": ["Tap a heading to sort.", "ለመደርደር ርዕሱን ይንኩ።"],
  report: ["Report a mistake", "ስህተት ሪፖርት አድርግ"], "report.q": ["What is wrong, and what should it say? (A free GitHub account is needed to send this.)", "ምን ስህተት አለ? ትክክለኛው ምንድን ነው? (ለመላክ ነፃ የGitHub መለያ ያስፈልጋል።)"],
  "a11y.text": ["Text size", "የጽሑፍ መጠን"], "a11y.contrast": ["High contrast", "ከፍተኛ ንፅፅር"], "a11y.reset": ["Reset", "ዳግም አስጀምር"],
  "install.title": ["Install Kuas-Meda on your phone: it opens fast and works offline.", "ኳስ ሜዳን በስልክዎ ላይ ይጫኑ፦ በፍጥነት ይከፈታል፤ ያለ ኢንተርኔትም ይሰራል።"], "install.btn": ["Install", "ጫን"],
  "install.ios": ["On iPhone: tap Share, then Add to Home Screen.", "በአይፎን፦ Share ን ይንኩ፣ ከዚያ Add to Home Screen ን ይምረጡ።"], "install.close": ["Not now", "አሁን አይደለም"],
  "match.pen": ["pen", "ፍ.ቅ.ም"], "match.og": ["own goal", "በራስ ግብ"], "data.json": ["JSON", "JSON"], "data.csv": ["CSV", "CSV"],
  "match.title": ["Match", "ጨዋታ"], "match.venue": ["Venue", "ሜዳ"], "match.scorers": ["Scorers", "ግብ አስቆጣሪዎች"], "match.noscorers": ["No scorers recorded.", "የተመዘገበ ግብ አስቆጣሪ የለም።"],
  "match.form": ["Form before this match", "ከዚህ ጨዋታ በፊት ያለ አቋም"], "match.h2h": ["Head to head", "ቀጥተኛ ግንኙነት"], "match.h2hnone": ["No earlier meetings in the records.", "በመዝገቡ ውስጥ ቀደም ያለ ግንኙነት የለም።"],
  "match.week": ["More from this matchweek", "ከዚሁ ሳምንት ተጨማሪ"], "match.notplayed": ["Not played yet", "ገና አልተጫወቱም"], "match.position": ["Position now", "አሁን ያለበት ደረጃ"], "share.match": ["Match result", "የጨዋታ ውጤት"],
  "tab.all": ["All matches", "ሁሉም ጨዋታዎች"], "tab.home": ["Home", "በሜዳው"], "tab.away": ["Away", "ከሜዳው ውጪ"], "tab.note": ["Home and away tables are built from the results in the data.", "የሜዳው እና የውጪ ሰንጠረዦች በመረጃው ውስጥ ካሉ ውጤቶች የተሰሩ ናቸው።"],
  "nav.data": ["Data & downloads", "መረጃ እና ማውረድ"], "data.title": ["Data and downloads", "መረጃ እና ማውረጃ"],
  "data.intro": ["Free to use with credit to Kuas-Meda (ኳስ ሜዳ) and a link to this site. The data is unofficial and may contain errors.", "ኳስ ሜዳን እና የዚህን ድር ጣቢያ አገናኝ በመጥቀስ በነፃ መጠቀም ይቻላል። መረጃው ኦፊሴላዊ ያልሆነ ሲሆን ስህተቶች ሊኖሩት ይችላሉ።"],
  "data.rows": ["{n} rows", "{n} ረድፎች"], "data.clubs": ["Clubs: names, Amharic names and cities.", "ክለቦች፦ ስሞች፣ የአማርኛ ስሞችና ከተሞች።"], "data.standings": ["League tables by season.", "የሊግ ደረጃዎች በየውድድር ዘመኑ።"],
  "data.matches": ["Matches with scores, dates, matchweeks and venues. Scorers are recorded for 2026/27.", "ጨዋታዎች ከውጤት፣ ቀን፣ ሳምንትና ሜዳ ጋር። የ2026/27 ግብ አስቆጣሪዎች ተመዝግበዋል።"], "data.champions": ["League champions since 1944 (RSSSF).", "ከ1944 ጀምሮ የሊግ ሻምፒዮኖች (RSSSF)።"],
  "share.link": ["Copy share link", "የማጋሪያ አገናኝ ቅዳ"], "share.copied": ["Copied ✓", "ተቀድቷል ✓"],
  "legal.terms": ["Terms of use", "የአጠቃቀም ውሎች"], "legal.privacy": ["Privacy notice", "የግላዊነት መግለጫ"], "legal.contact": ["Questions or removal requests: open an issue", "ጥያቄ ወይም የማስወገድ ጥያቄ፦ issue ይክፈቱ"], "legal.updated": ["Last updated", "መጨረሻ የተሻሻለው"],
  "legal.contribute": ["Contribute results", "ውጤቶችን ያበርክቱ"], "legal.openform": ["Open the contributor form", "የአስተዋጽዖ ፎርሙን ይክፈቱ"], "legal.closed": ["The contributor pilot is not open yet.", "የአስተዋጽዖ ሙከራው ገና አልተከፈተም።"],
  "emb.title": ["Widgets for your website", "ለድር ጣቢያዎ ዊጅቶች"], "emb.intro": ["Add a live table, fixtures, results or top scorers to your blog or fan page. Choose a widget, then copy the code.", "ቀጥታ ሰንጠረዥ፣ መጪ ጨዋታዎች፣ ውጤቶች ወይም ከፍተኛ ግብ አግቢዎችን ወደ ብሎግዎ ወይም የደጋፊ ገጽዎ ያክሉ። ዊጅቱን ይምረጡ፣ ከዚያ ኮዱን ይቅዱ።"],
  "emb.kind": ["Widget", "ዊጅት"], "emb.rows": ["Rows", "ረድፎች"], "emb.preview": ["Preview", "ቅድመ እይታ"], "emb.code": ["Code to paste", "የሚለጠፍ ኮድ"], "emb.copy": ["Copy code", "ኮዱን ቅዳ"],
  "emb.table": ["League table", "የሊግ ሰንጠረዥ"], "emb.fixtures": ["This matchweek", "የዚህ ሳምንት ጨዋታዎች"], "emb.results": ["Latest results", "የቅርብ ውጤቶች"], "emb.scorers": ["Top scorers", "ከፍተኛ ግብ አግቢዎች"],
  "stat.assists": ["Assists", "ጎል አመቻቾች"], "stat.cs": ["Clean sheets", "ግብ ያልተቆጠረባቸው"], "col.ast": ["Ast", "አመ"], "col.cs": ["CS", "ግ.ያ"], "players.topast": ["Top assists", "ከፍተኛ ጎል አመቻቾች"], "players.topcs": ["Most clean sheets", "ብዙ ግብ ያልተቆጠረባቸው"],
  theme: ["Theme", "ገጽታ"], lang: ["Language", "ቋንቋ"], "lang.beta": ["This translation is a draft. Tell us what to fix.", "ይህ ትርጉም ረቂቅ ነው።"],
  loading: ["Loading…", "በመጫን ላይ…"], failed: ["The data could not be loaded. Please refresh the page.", "መረጃውን መጫን አልተቻለም። እባክዎ ገጹን ያድሱ።"],
  notfound: ["Page not found", "ገጹ አልተገኘም"], backhome: ["Back to home", "ወደ መነሻ ተመለስ"],
  "hero.eyebrow": ["Ethiopian Premier League data", "የኢትዮጵያ ፕሪሚየር ሊግ መረጃ"],
  "hero.text": ["Tables, results, club records and the full list of champions since 1944, in English and Amharic.", "ሰንጠረዦች፣ ውጤቶች፣ የክለብ መዝገቦች እና ከ1944 ጀምሮ ያሉ ሻምፒዮኖች ሙሉ ዝርዝር፣ በአማርኛና በእንግሊዝኛ።"],
  "hero.table": ["View the table", "ሰንጠረዡን ተመልከት"], "hero.results": ["Latest results", "የቅርብ ውጤቶች"],
  "stat.matches": ["Matches on record", "የተመዘገቡ ጨዋታዎች"], "stat.seasons": ["Seasons", "የውድድር ዘመናት"],
  "stat.clubs": ["Clubs", "ክለቦች"], "stat.goals": ["Goals recorded", "የተመዘገቡ ግቦች"],
  leaders: ["League leaders", "የሊጉ መሪዎች"], latest: ["Latest results", "የቅርብ ጊዜ ውጤቶች"],
  upcoming: ["Upcoming fixtures", "የሚቀጥሉ ጨዋታዎች"], noupcoming: ["No fixtures are scheduled in the data.", "በመረጃው ውስጥ የተያዘ ጨዋታ የለም።"],
  titles: ["Most league titles", "ብዙ ዋንጫ ያነሱ"], fulltable: ["Full table", "ሙሉ ሰንጠረዥ"], allresults: ["All results", "ሁሉም ውጤቶች"],
  season: ["Season", "የውድድር ዘመን"], club: ["Club", "ክለብ"], allclubs: ["All clubs", "ሁሉም ክለቦች"],
  "col.pos": ["Pos", "ደ"], "col.p": ["P", "ጨ"], "col.w": ["W", "አ"], "col.d": ["D", "አቻ"], "col.l": ["L", "ተ"],
  "col.gf": ["GF", "ያ"], "col.ga": ["GA", "የተ"], "col.gd": ["GD", "ልዩ"], "col.pts": ["Pts", "ነጥ"],
  "col.pos.f": ["Position", "ደረጃ"], "col.p.f": ["Played", "የተጫወተ"], "col.w.f": ["Won", "ያሸነፈ"], "col.d.f": ["Drawn", "አቻ የወጣ"],
  "col.l.f": ["Lost", "የተሸነፈ"], "col.gf.f": ["Goals for", "ያስቆጠረው ግብ"], "col.ga.f": ["Goals against", "የተቆጠረበት ግብ"],
  "col.gd.f": ["Goal difference", "የግብ ልዩነት"], "col.pts.f": ["Points", "ነጥብ"],
  tablecap: ["League table after matchday {md}", "ከ{md}ኛ ሳምንት በኋላ ያለ የሊግ ደረጃ"],
  inprogress: ["Season in progress.", "ውድድር ዘመኑ በመካሄድ ላይ ነው።"],
  tablenote: ["Some earlier seasons are snapshots and may not show the final matchday.", "አንዳንድ ቀደምት ዘመናት የመጨረሻውን ሳምንት ላያሳዩ ይችላሉ።"],
  more: ["Show more", "ተጨማሪ አሳይ"], nomatches: ["No matches found for this selection.", "ለዚህ ምርጫ ምንም ጨዋታ አልተገኘም።"],
  vs: ["vs", "ከ"], pending: ["Pending", "ይጠበቃል"], tbc: ["Not played", "አልተጫወቱም"],
  "clubs.title": ["Clubs", "ክለቦች"], "clubs.current": ["2026/27 Premier League clubs", "የ2026/27 ፕሪሚየር ሊግ ክለቦች"],
  "clubs.former": ["Former and other clubs in the records", "በመዝገቡ ውስጥ ያሉ የቀድሞና ሌሎች ክለቦች"],
  "club.record": ["All-time record in the data", "በመረጃው ውስጥ ያለ አጠቃላይ ውጤት"], "club.seasons": ["League positions by season", "በየውድድር ዘመኑ የሊግ ደረጃ"],
  "club.recent": ["Recent matches", "የቅርብ ጊዜ ጨዋታዎች"], "club.back": ["All clubs", "ሁሉም ክለቦች"],
  "club.seasontable": ["Season by season", "በየውድድር ዘመኑ"], "club.nodata": ["No league table entries for this club.", "ለዚህ ክለብ የሊግ ደረጃ መዝገብ የለም።"],
  "cmp.title": ["Compare two clubs", "ሁለት ክለቦችን ማወዳደር"], "cmp.a": ["First club", "የመጀመሪያ ክለብ"], "cmp.b": ["Second club", "ሁለተኛ ክለብ"],
  "cmp.pick": ["Choose two different clubs.", "ሁለት የተለያዩ ክለቦችን ይምረጡ።"], "cmp.wins": ["wins", "ድሎች"], "cmp.draws": ["draws", "አቻዎች"],
  "cmp.goals": ["Goals", "ግቦች"], "cmp.matches": ["matches", "ጨዋታዎች"], "cmp.last": ["Last meetings", "የመጨረሻ ግንኙነቶች"], "cmp.none": ["These clubs have no recorded meetings.", "እነዚህ ክለቦች የተመዘገበ ግንኙነት የላቸውም።"],
  "hist.title": ["League champions", "የሊግ ሻምፒዮኖች"], "hist.lead": ["Ethiopian champions since 1944, from the RSSSF list. Club names are merged where one club is known by several names.", "ከ1944 ጀምሮ የኢትዮጵያ ሻምፒዮኖች፣ ከRSSSF ዝርዝር። አንድ ክለብ በተለያዩ ስሞች በሚታወቅበት ቦታ ስሞቹ ተዋህደዋል።"],
  year: ["Year", "ዓመት"], champion: ["Champion", "ሻምፒዮን"], abandoned: ["Season abandoned", "ውድድር ዘመኑ ተቋርጧል"],
  "about.title": ["About Kuas-Meda and its data", "ስለ ኳስ ሜዳ እና መረጃው"],
  footer: ["Kuas-Meda is an independent project. Not affiliated with the Ethiopian Football Federation or any club.", "ኳስ ሜዳ ራሱን የቻለ ፕሮጀክት ነው። ከኢትዮጵያ እግር ኳስ ፌዴሬሽንም ሆነ ከማንኛውም ክለብ ጋር ግንኙነት የለውም።"],
  "hub.eyebrow": ["Data centre", "የመረጃ ማዕከል"], "hub.empty": ["Awaiting verified data. Nothing has been added yet.", "የተረጋገጠ መረጃ በመጠበቅ ላይ። እስካሁን ምንም አልተጨመረም።"],
  "players.search": ["Search player", "ተጫዋች ፈልግ"], "players.note": ["Detailed season records for {club} only ({n} players). More clubs are added as verified data arrives.", "የ{club} ስብስብ መረጃ ብቻ ({n} ተጫዋቾች)። የተረጋገጠ መረጃ ሲደርስ ተጨማሪ ክለቦች ይጨመራሉ።"],
  allseasons: ["All seasons", "ሁሉም ዘመናት"],
  "col.player": ["Player", "ተጫዋች"], "col.num": ["No.", "ቁ."], "col.posi": ["Position", "ቦታ"], "col.nat": ["Nationality", "ዜግነት"], "col.age": ["Age", "ዕድሜ"], "col.ht": ["Height", "ቁመት"], "col.val": ["Value", "ዋጋ"], "col.mp": ["Apps", "ጨዋታ"], "col.goals": ["Goals", "ግቦች"], "col.min": ["Min", "ደቂቃ"], "col.yc": ["YC", "ቢጫ"], "col.rc": ["RC", "ቀይ"], "players.top": ["Top scorers", "ከፍተኛ ግብ አግቢዎች"], "players.pen": ["of which penalties", "ከዚህ ውስጥ ፍጹም ቅጣት ምት"],
  manual: ["Manual entry", "በእጅ የገባ"], "f.add": ["Add", "ጨምር"], "f.remove": ["Remove", "አስወግድ"], "f.source": ["Source", "ምንጭ"], "f.player": ["Player", "ተጫዋች"],
  "f.from": ["From", "ከ"], "f.to": ["To", "ወደ"], "f.status": ["Status", "ሁኔታ"], "f.allstatus": ["All statuses", "ሁሉም ሁኔታዎች"], "f.club.filter": ["Filter by club", "በክለብ አጣራ"],
  "f.venue": ["Stadium", "ስታዲየም"], "f.city": ["City", "ከተማ"], "f.capacity": ["Capacity", "አቅም"], "f.surface": ["Surface", "ሜዳ"],
  "car.intro": ["Season-by-season record. Entries you add are saved only in this browser.", "በየዘመኑ የሚታይ መዝገብ። የሚጨምሩት መረጃ በዚህ አሳሽ ውስጥ ብቻ ይቀመጣል።"],
  "sta.intro": ["Stadium details are added by hand and saved only in this browser.", "የስታዲየም ዝርዝሮች በእጅ ይጨመራሉ፤ በዚህ አሳሽ ውስጥ ብቻ ይቀመጣሉ።"], "sta.listed": ["{n} stadiums named in the league records", "በሊጉ መዝገብ የተጠቀሱ {n} ስታዲየሞች"],
  "tr.intro": ["Track transfers with a source. Entries are saved only in this browser, so nothing is published.", "ዝውውሮችን ከምንጭ ጋር ይከታተሉ። መረጃው በዚህ አሳሽ ውስጥ ብቻ ይቀመጣል።"],
  "st.rumour": ["Rumour", "ወሬ"], "st.talks": ["Talks", "ድርድር"], "st.confirmed": ["Confirmed", "የተረጋገጠ"],
  "hm.title": ["Pitch heatmap", "የሜዳ ሂትማፕ"], "hm.help": ["Choose a player and an event, then click the pitch to log a point. Points are saved only in this browser.", "ተጫዋች እና ክስተት ይምረጡ፣ ከዚያ ሜዳው ላይ ይጫኑ። ነጥቦቹ በዚህ አሳሽ ውስጥ ብቻ ይቀመጣሉ።"],
  "hm.event": ["Event", "ክስተት"], "hm.events": ["{n} points", "{n} ነጥቦች"], "hm.clear": ["Clear player", "አጽዳ"],
  "ev.touch": ["Touch", "ንክኪ"], "ev.shot": ["Shot", "ምት"], "ev.keypass": ["Key pass", "ቁልፍ ኳስ"], "ev.recovery": ["Recovery", "ኳስ ማስመለስ"],
  "players.squads": ["Current squads", "የአሁን ስብስቦች"], "players.seasons": ["Season-by-season record", "በየውድድር ዘመኑ መዝገብ"], "players.count": ["{n} players", "{n} ተጫዋቾች"],
  "players.intro": ["Players of the 18 Premier League clubs. Squads can change during the transfer window.", "የ18ቱ ፕሪሚየር ሊግ ክለቦች ተጫዋቾች። ስብስቦች በዝውውር መስኮት ሊቀየሩ ይችላሉ።"],
  "players.squadnote": ["Squad lists, appearances, minutes, cards and goals come from the 2026/27 player tracker and are updated as matches are added. Names are transliterated from Amharic and may need correction. Some minute counts are unavailable.", "የስብስብ ዝርዝር፣ ጨዋታዎች፣ ደቂቃዎች፣ ካርዶችና ግቦች ከ2019 የተጫዋቾች መከታተያ የተወሰዱ ሲሆን ጨዋታዎች ሲጨመሩ ይዘምናሉ። ስሞች ከአማርኛ የተፃፉ ስለሆኑ ማስተካከያ ሊያስፈልጋቸው ይችላል። አንዳንድ የደቂቃ ቁጥሮች የሉም።"],
  allpos: ["All positions", "ሁሉም ቦታዎች"], "pos.goalkeeper": ["Goalkeeper", "ግብ ጠባቂ"], "pos.defender": ["Defender", "ተከላካይ"], "pos.midfielder": ["Midfielder", "አማካይ"], "pos.forward": ["Forward", "አጥቂ"],
  dataasof: ["Data built {date}", "መረጃው የተዘጋጀው {date}"],
};

const ORDER = ["en", "am"];
let lang = "en";
export const getLang = () => lang;
export function initLang() {
  let saved = null;
  try { saved = localStorage.getItem("km-lang"); } catch { /* storage may be blocked */ }
  const nav = (navigator.language || "en").toLowerCase();
  lang = saved && LANGS[saved] ? saved : (Object.keys(LANGS).find((k) => k !== "en" && nav.startsWith(k)) || "en");
  document.documentElement.lang = lang;
  return lang;
}
export function setLang(l) {
  if (!LANGS[l]) return;
  lang = l;
  document.documentElement.lang = l;
  try { localStorage.setItem("km-lang", l); } catch { /* ignore */ }
}
export function t(key, vars) {
  const row = STR[key];
  const extra = EXTRA[lang] && EXTRA[lang].s[key];
  let out = extra || (row ? (row[ORDER.indexOf(lang)] || row[0]) : key);
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
  return out;
}

// Dates use the Addis Ababa time zone. In Amharic the Ethiopian calendar is shown; other languages use the Gregorian calendar.
export function fmtDate(iso) {
  const d = new Date(iso);
  const opts = { timeZone: "Africa/Addis_Ababa", day: "numeric", month: "short", year: "numeric" };
  const loc = lang === "am" ? "am-ET-u-ca-ethiopic" : Intl.DateTimeFormat.supportedLocalesOf([lang]).length && lang !== "en" ? lang : "en-GB";
  try { return new Intl.DateTimeFormat(loc, opts).format(d); }
  catch { return d.toISOString().slice(0, 10); }
}
export function fmtTime(iso) {
  try { return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Addis_Ababa", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso)); }
  catch { return ""; }
}
export function dayKey(iso) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Addis_Ababa" }).format(new Date(iso));
}
