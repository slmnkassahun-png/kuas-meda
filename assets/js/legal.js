// Terms of use and Privacy notice. English and Amharic. Afaan Oromoo and Somali show the English text.
// IMPORTANT: this is a plain-language draft. The owners must confirm the bracketed choices and have it checked by a lawyer.
import { h } from "./dom.js";
import { t, getLang } from "./i18n.js";
import { REPO } from "./prefs.js";

const UPDATED = "2026-12-30";

const TERMS = {
  en: [
    ["Who we are", ["Kuas-Meda (ኳስ ሜዳ) is an independent, open record of Ethiopian football results and tables, run by its founders in Addis Ababa. It is not connected to the Ethiopian Football Federation, the Ethiopian Premier League or any club."]],
    ["Using the site", ["You may read, share and link to the site for free. Please do not try to break it, overload it, or collect it in bulk in a way that slows it for others. The downloads on the Data page are there for bulk use."]],
    ["Unofficial data, no guarantee", ["Results, tables and statistics are compiled from supplied workbooks and volunteer contributions. Mistakes happen and some matches are missing. Nothing here is an official record, and it must not be used for betting, contracts or legal decisions. The site is provided “as is”, without warranty, to the extent the law allows."]],
    ["Reusing our data", ["The data downloads and widgets may be reused for free if you credit “Kuas-Meda” and link to the site. You may not present the data as official, or remove the credit. Squad and player files are not offered for download."]],
    ["Names, crests and trademarks", ["Club names and player names are used to identify them factually. Club crests are not used; the round badges are generated initials. All names and marks belong to their owners."]],
    ["Contributing data", ["If you send us results or corrections (through the contributor form or a report link), you confirm that the information is true to the best of your knowledge, that it is yours to share, and that you copied nothing from a source that forbids copying. You give Kuas-Meda a free, permanent, worldwide licence to publish, correct, combine and reuse it as part of the open data, including under the reuse terms above. Facts such as scores are not owned by anyone; we may reject or remove any contribution. Contributors are not paid and are not employees."]],
    ["Removal and corrections", ["Tell us if something about you or your club is wrong, or you want it taken down. Open an issue in the project repository and we will review it promptly."]],
    ["Changes and law", ["We may update these terms; the date below changes when we do. These terms are governed by the laws of the Federal Democratic Republic of Ethiopia."]],
  ],
  am: [
    ["እኛ ማን ነን", ["ኳስ ሜዳ በአዲስ አበባ በመሥራቾቹ የሚመራ የኢትዮጵያ እግር ኳስ ውጤቶችና ሰንጠረዦች ራሱን የቻለ ክፍት መዝገብ ነው። ከኢትዮጵያ እግር ኳስ ፌዴሬሽን፣ ከኢትዮጵያ ፕሪሚየር ሊግ ወይም ከማንኛውም ክለብ ጋር ግንኙነት የለውም።"]],
    ["ድር ጣቢያውን መጠቀም", ["ድር ጣቢያውን በነጻ ማንበብ፣ ማጋራትና ማገናኘት ይችላሉ። እባክዎ ጣቢያውን ለመስበር፣ ለማስጨናነቅ ወይም ለሌሎች ፍጥነት በሚያዘገይ መንገድ በብዛት ለመሰብሰብ አይሞክሩ። ለብዙ መጠን አገልግሎት የመረጃ ገጹ ላይ ያሉትን ማውረጃዎች ይጠቀሙ።"]],
    ["ኦፊሴላዊ ያልሆነ መረጃ፣ ዋስትና የለም", ["ውጤቶች፣ ሰንጠረዦችና ስታቲስቲክስ ከቀረቡ ፋይሎችና ከበጎ ፈቃደኞች አስተዋጽኦ የተጠናቀሩ ናቸው። ስህተቶች ሊኖሩ ይችላሉ፤ አንዳንድ ጨዋታዎችም ጠፍተው ሊሆን ይችላል። እዚህ ያለው ምንም ነገር ኦፊሴላዊ መዝገብ አይደለም፤ ለውርርድ፣ ለውል ወይም ለሕግ ውሳኔ መጠቀም የለበትም። ሕጉ በሚፈቅደው መጠን ጣቢያው “እንዳለ” ያለ ምንም ዋስትና ቀርቧል።"]],
    ["መረጃችንን እንደገና መጠቀም", ["“ኳስ ሜዳ”ን ጠቅሰው ወደ ጣቢያው ካገናኙ የመረጃ ማውረጃዎችንና ዊጅቶችን በነጻ እንደገና መጠቀም ይችላሉ። መረጃውን ኦፊሴላዊ አድርገው ማቅረብ ወይም ምስጋናውን ማስወገድ አይችሉም። የስኳድና የተጫዋች ፋይሎች ለማውረድ አይቀርቡም።"]],
    ["ስሞች፣ አርማዎችና የንግድ ምልክቶች", ["የክለብና የተጫዋች ስሞች እውነታውን ለመግለጽ ብቻ ያገለግላሉ። የክለብ አርማዎች አይጠቀሙም፤ ክብ ምልክቶቹ በራስ የተፈጠሩ የመጀመሪያ ፊደላት ናቸው። ሁሉም ስሞችና ምልክቶች የባለቤቶቻቸው ናቸው።"]],
    ["መረጃ ማበርከት", ["ውጤቶችን ወይም እርማቶችን (በአስተዋጽዖ ፎርሙ ወይም በሪፖርት አገናኝ) ሲልኩ መረጃው እስከሚያውቁት ድረስ እውነት መሆኑን፣ ለማጋራት መብቱ የእርስዎ መሆኑንና መቅዳት ከሚከለክል ምንጭ እንዳልገለበጡ ያረጋግጣሉ። ከላይ ባሉት የመልሶ አጠቃቀም ውሎች መሠረትም ጨምሮ፣ እንደ ክፍት መረጃ አካል ለማተም፣ ለማረም፣ ለማዋሐድና እንደገና ለመጠቀም ለኳስ ሜዳ ነጻ፣ ዘላቂና ዓለም አቀፍ ፈቃድ ይሰጣሉ። እንደ ውጤት ያሉ እውነታዎች የማንም ንብረት አይደሉም፤ ማንኛውንም አስተዋጽኦ ልንቀበል ወይም ልናስወግድ እንችላለን። አስተዋጽዖ አበርካቾች አይከፈላቸውም፤ ሠራተኞችም አይደሉም።"]],
    ["ማስወገድና እርማት", ["ስለ እርስዎ ወይም ስለ ክለብዎ የተሳሳተ ነገር ካለ ወይም እንዲወገድ ከፈለጉ ይንገሩን። በፕሮጀክቱ ማከማቻ ውስጥ issue ይክፈቱ፤ በፍጥነት እንመለከታለን።"]],
    ["ለውጦችና ሕግ", ["እነዚህን ውሎች ልንቀይር እንችላለን፤ ስንቀይር ከታች ያለው ቀን ይለወጣል። እነዚህ ውሎች በኢትዮጵያ ፌዴራላዊ ዴሞክራሲያዊ ሪፐብሊክ ሕጎች ይመራሉ።"]],
  ],
};

const PRIVACY = {
  en: [
    ["In short", ["Visiting Kuas-Meda needs no account. We set no cookies, show no ads, run no analytics and load nothing from third parties. We only handle personal information when you choose to contribute."]],
    ["When you only read the site", ["Your language, theme, text size, followed club and similar choices are saved in your own browser (local storage) and never sent to us. The site is hosted on GitHub Pages, which, like any web host, sees your IP address and browser details in its server logs; see GitHub’s privacy statement. We do not receive or use that information."]],
    ["When you report a mistake", ["The “Report a mistake” link opens a public GitHub issue. Anything you write there, and your GitHub username, is public. Do not include private information."]],
    ["When you contribute through the form", ["The contributor form is run by Google Forms (or Tally) and stores answers in a spreadsheet that only the project owners and stewards can open. We ask for the match, the score, scorers and a source. We also ask for your name or nickname and a way to reach you, so we can check a doubtful entry. Contact details are optional where we say so.", "Your name and contact details are used only to run the contribution check. They are never published on the site, in the data downloads or in the public repository; the automatic import does not copy them. Published results do not say who submitted them."]],
    ["How long we keep it", ["Contributor names and contact details are deleted from the spreadsheet within 12 months of the entry, or sooner if you ask. Published football results are facts that stay in the record."]],
    ["Who can see it", ["The founders and a small number of named stewards. We do not sell personal information. Google (or Tally) processes form answers for us under its own terms, which may involve servers outside Ethiopia."]],
    ["Your choices", ["You may ask to see, correct or delete your contributor information, or withdraw a contribution that has not yet been published. Open an issue in the project repository (without private details) or use the contact route given on the form, and we will respond."]],
    ["Players, staff and referees", ["The site shows football facts about players and clubs (names, matches, goals). Staff and referee personal details are not published. If you are named and want a correction or removal, tell us."]],
    ["Children", ["The contributor form is for people aged 18 or over."]],
    ["Changes", ["If this notice changes, the date below changes. This notice is intended to follow applicable Ethiopian data protection law."]],
  ],
  am: [
    ["በአጭሩ", ["ኳስ ሜዳን ለመጎብኘት መለያ አያስፈልግም። ኩኪ አናስቀምጥም፣ ማስታወቂያ አናሳይም፣ ትንታኔ አናካሂድም፣ ከሦስተኛ ወገን ምንም አንጭንም። የግል መረጃ የምንይዘው እርስዎ ለማበርከት ሲመርጡ ብቻ ነው።"]],
    ["ድር ጣቢያውን ሲያነቡ ብቻ", ["የቋንቋ፣ የገጽታ፣ የጽሑፍ መጠን፣ የተከታተሉት ክለብ እና ተመሳሳይ ምርጫዎችዎ በራስዎ አሳሽ (local storage) ውስጥ ይቀመጣሉ፤ ወደ እኛ አይላኩም። ጣቢያው በGitHub Pages ላይ ይስተናገዳል፤ ማንኛውም የድር አስተናጋጅ እንደሚያደርገው የእርስዎን IP አድራሻና የአሳሽ ዝርዝር በአገልጋይ መዝገቡ ሊያይ ይችላል፤ የGitHubን የግላዊነት መግለጫ ይመልከቱ። እኛ ያንን መረጃ አንቀበልም፤ አንጠቀምምም።"]],
    ["ስህተት ሲያሳውቁ", ["“ስህተት ያሳውቁ” አገናኝ የሕዝብ GitHub issue ይከፍታል። እዚያ የሚጽፉት ሁሉና የGitHub የተጠቃሚ ስምዎ ለሕዝብ ክፍት ነው። የግል መረጃ አያካትቱ።"]],
    ["በፎርሙ ሲያበረክቱ", ["የአስተዋጽዖ ፎርሙ በGoogle Forms (ወይም Tally) የሚካሄድ ሲሆን መልሶችን የፕሮጀክቱ ባለቤቶችና ስቲዋርዶች ብቻ በሚከፍቱት ስፕሬድሺት ያስቀምጣል። ጨዋታውን፣ ውጤቱን፣ አግቢዎችንና ምንጭን እንጠይቃለን። አጠራጣሪ ግቤት ለማጣራት ስምዎን ወይም ቅጽል ስምዎንና የመገናኛ መንገድ እንጠይቃለን።", "ስምዎና የመገናኛ ዝርዝርዎ የአስተዋጽዖ ማጣራቱን ለማከናወን ብቻ ይውላሉ። በጣቢያው፣ በመረጃ ማውረጃዎች ወይም በሕዝብ ማከማቻ ውስጥ በፍጹም አይታተሙም፤ አውቶማቲክ ማስገቢያው አይገለብጣቸውም። የታተሙ ውጤቶች ማን እንደላካቸው አይገልጹም።"]],
    ["ለምን ያህል ጊዜ እንይዛለን", ["የአበርካች ስሞችና የመገናኛ ዝርዝሮች ከተመዘገቡ በ12 ወራት ውስጥ ወይም ቀደም ብለው ከጠየቁ ከስፕሬድሺቱ ይሰረዛሉ። የታተሙ የእግር ኳስ ውጤቶች በመዝገቡ ውስጥ የሚቆዩ እውነታዎች ናቸው።"]],
    ["ማን ያየዋል", ["መሥራቾቹና ጥቂት ስማቸው የተጠቀሰ ስቲዋርዶች። የግል መረጃ አንሸጥም። Google (ወይም Tally) የፎርም መልሶችን በራሱ ውሎች መሠረት ለእኛ ያስተናግዳል፤ ይህም ከኢትዮጵያ ውጭ ያሉ አገልጋዮችን ሊያካትት ይችላል።"]],
    ["ምርጫዎችዎ", ["የአበርካችነት መረጃዎን እንዲያዩ፣ እንዲያርሙ ወይም እንዲሰርዙ፣ ወይም ገና ያልታተመ አስተዋጽኦዎን እንዲያነሱ መጠየቅ ይችላሉ። በፕሮጀክቱ ማከማቻ ውስጥ issue ይክፈቱ (የግል ዝርዝር ሳይጨምሩ) ወይም በፎርሙ ላይ የተሰጠውን የመገናኛ መንገድ ይጠቀሙ፤ ምላሽ እንሰጣለን።"]],
    ["ተጫዋቾች፣ ሠራተኞችና ዳኞች", ["ጣቢያው ስለ ተጫዋቾችና ክለቦች የእግር ኳስ እውነታዎችን (ስሞች፣ ጨዋታዎች፣ ግቦች) ያሳያል። የሠራተኞችና የዳኞች የግል ዝርዝሮች አይታተሙም። ስምዎ ተጠቅሶ እርማት ወይም መወገድ ከፈለጉ ይንገሩን።"]],
    ["ሕፃናት", ["የአስተዋጽዖ ፎርሙ ዕድሜያቸው 18 ዓመትና ከዚያ በላይ ለሆኑ ሰዎች ነው።"]],
    ["ለውጦች", ["ይህ መግለጫ ከተቀየረ ከታች ያለው ቀን ይለወጣል። ይህ መግለጫ የሚመለከታቸውን የኢትዮጵያ የመረጃ ጥበቃ ሕጎች ለመከተል የታሰበ ነው።"]],
  ],
};

function page(titleKey, src) {
  const body = src[getLang() === "am" ? "am" : "en"];
  return h("div", { class: "prose" }, h("h1", null, t(titleKey)),
    getLang() === "en" || getLang() === "am" ? null : h("p", { class: "notice" }, "English text. Afaan Oromoo / Soomaali translation is not available yet."),
    body.map(([title, paras]) => [h("h2", null, title), paras.map((p) => h("p", null, p))]),
    h("p", null, h("a", { href: `${REPO}/issues/new`, target: "_blank", rel: "noopener noreferrer" }, t("legal.contact"))),
    h("p", { class: "muted" }, `${t("legal.updated")}: ${UPDATED}`));
}
export const termsView = () => page("legal.terms", TERMS);
export const privacyView = () => page("legal.privacy", PRIVACY);

const CONTRIB = {
  en: [
    ["How it works", ["Pilot stewards send results from matches they watched or can document, through a short form. The site only changes when two different stewards send the same score for the same fixture. Disagreements and doubtful entries are held back for a human to check, and nothing is published automatically except finished scores for fixtures that are already on the calendar."]],
    ["What to send", ["The match (week, home club, away club), the final score, goal scorers and minutes if you have them, and a source: a link, or a short note such as “seen at the stadium” or “official match sheet”. Do not send rumours, social-media guesses or anything you cannot stand behind."]],
    ["Before you start", ["Please read the Terms and the Privacy notice. By sending a form you agree to them, including the licence to reuse what you send. You must be 18 or over."]],
  ],
  am: [
    ["እንዴት ይሠራል", ["የሙከራ ስቲዋርዶች ያዩትን ወይም ማስረጃ ማቅረብ የሚችሉትን ጨዋታ ውጤት በአጭር ፎርም ይልካሉ። ጣቢያው የሚቀየረው ሁለት የተለያዩ ስቲዋርዶች ለአንድ ጨዋታ ተመሳሳይ ውጤት ሲልኩ ብቻ ነው። አለመስማማቶችና አጠራጣሪ ግቤቶች ሰው እስኪያጣራቸው ይያዛሉ፤ በቀን መቁጠሪያው ላይ ላሉ ጨዋታዎች ከተጠናቀቀ ውጤት ውጭ በራስ-ሰር የሚታተም ነገር የለም።"]],
    ["ምን ይላኩ", ["ጨዋታውን (ሳምንት፣ የሜዳ ባለቤት ክለብ፣ እንግዳ ክለብ)፣ የመጨረሻውን ውጤት፣ ካሉ አግቢዎችንና ደቂቃዎችን፣ እንዲሁም ምንጭ፦ አገናኝ ወይም እንደ “ስታዲየም ውስጥ አይቻለሁ” ወይም “ኦፊሴላዊ የጨዋታ ወረቀት” ያለ አጭር ማስታወሻ። ወሬ፣ የማኅበራዊ ሚዲያ ግምት ወይም የማይደግፉትን ነገር አይላኩ።"]],
    ["ከመጀመርዎ በፊት", ["እባክዎ ውሎችንና የግላዊነት መግለጫውን ያንብቡ። ፎርም በመላክዎ የላኩትን እንደገና የመጠቀም ፈቃድን ጨምሮ በእነሱ ይስማማሉ። ዕድሜዎ 18 ዓመትና ከዚያ በላይ መሆን አለበት።"]],
  ],
};
export function contributeView(d) {
  const body = CONTRIB[getLang() === "am" ? "am" : "en"];
  const form = d.meta && d.meta.contribute_form;
  return h("div", { class: "prose" }, h("h1", null, t("legal.contribute")),
    body.map(([title, paras]) => [h("h2", null, title), paras.map((p) => h("p", null, p))]),
    h("p", { class: "btnrow" },
      form ? h("a", { class: "btn", href: form, target: "_blank", rel: "noopener noreferrer" }, t("legal.openform")) : h("span", { class: "notice" }, t("legal.closed")),
      h("a", { class: "btn", href: "#/terms" }, t("legal.terms")), h("a", { class: "btn", href: "#/privacy" }, t("legal.privacy"))));
}
