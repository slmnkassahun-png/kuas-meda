# Contributor pilot (option A): form → sheet → checked import

No server and no database. A Google Form collects results from 2–3 named **stewards**. A scheduled GitHub Action reads the form's spreadsheet and fills in a result **only when two different stewards send the same score**. Everything else is held for a person.

## One-time setup (about 30 minutes)

### 1. Make the form (Google Forms, signed in with the project's Google account)
Title: **Kuas-Meda – send a match result (stewards)**. Add these questions **with exactly these titles**:

| Question title | Type | Required |
|---|---|---|
| Steward code | Short answer | yes |
| Week | Short answer | no |
| Home club | Dropdown (clubs below) | yes |
| Away club | Dropdown (clubs below) | yes |
| Home goals | Short answer (number 0–15) | yes |
| Away goals | Short answer (number 0–15) | yes |
| Scorers and minutes | Paragraph | no |
| Source (link, or "seen at stadium", "official match sheet") | Paragraph | yes |
| Your name or nickname | Short answer | yes |
| How we can reach you (phone/Telegram) | Short answer | yes |

Dropdown clubs: Adama City, Bahir Dar City, Ethio Electric, Ethiopia Nigd Bank, Ethiopian Coffee, Ethiopian Insurance, Fasil Kenema, Gamo Chencha, Hadiya Hossana, Halaba Ketema, Hawassa City, Mechal, Negele Arsi, Saint George, Sheger Ketema, Sidama Bunna, Welwalo Adigrat University, Wolaitta Dicha.

Put this text in the form description, and add a required tick-box **"I am 18 or over and I accept the Terms and Privacy notice"**:

> Send only results you saw or can document. By sending you accept the Terms and Privacy notice at https://slmnkassahun-png.github.io/kuas-meda/#/terms and #/privacy. Your name and contact are never published.

Settings: turn **off** "Collect email addresses"; do **not** make the form public to editors; turn on "Limit to 1 response" **off** (stewards send many).

### 2. Link a spreadsheet and publish ONLY the score columns as CSV
Form → **Responses** → green Sheets icon (creates the sheet; names and contacts live here, private).
In the same spreadsheet add a new tab named **Public**. In cell A1 paste:

`=QUERY('Form responses 1'!A:G, "select B, D, E, F, G", 1)`

(Columns A–G must be Timestamp, Steward code, Week, Home club, Away club, Home goals, Away goals. Keep the form questions in the order of the table above.) Then **File → Share → Publish to web** → choose the **Public** tab and **Comma-separated values (.csv)** → Publish → copy the link.
The published tab holds only steward code and match score, never names, contacts, scorers or sources. The link is long and secret: keep it only in the GitHub variable below. If it ever leaks, unpublish, publish again (new link) and change the steward codes.

### 3. Give each steward a code
Make a different random code of 10+ characters per steward (e.g. from a password manager). Send each person their code privately. Never reuse codes.

### 4. Add the GitHub settings
Repository → Settings → Secrets and variables → Actions:
* **Variables → New repository variable** `CONTRIB_CSV_URL` = the CSV link
* **Secrets → New repository secret** `STEWARD_CODES` = `abel:CODE1abc123,sara:CODE2xyz789,dawit:CODE3pqr456`
Then Actions → *Contributor results* → **Run workflow** to test. Open the run: the summary lists *applied* and *held* lines (rows and fixtures only, never names).

### 5. Open the pilot
In `data/meta.json` add a line (inside the braces, with a comma before it): `"contribute_form": "https://forms.gle/YOUR-FORM-LINK"`. The footer page **Contribute results** then shows a button. Share the form link only with the stewards.

## Rules the import enforces
* Valid steward code (each steward has their own).
* Fixture must already exist in the current season and its kick-off time must have passed.
* Whole-number scores from 0 to 15.
* At least 2 different stewards, same score, nobody disagreeing.
* Never overwrites an existing result; a difference is only reported.
* Max 20 results per run; more than that stops the run.
* Only the score is imported. Scorers, names, sources and contacts stay in the private sheet. Add scorers by hand or with the next tracker file.
* A later tracker workbook always wins over contributor scores.

## Running the pilot
* Check the Actions summary after each weekend round; resolve "held" lines by asking the stewards.
* Delete contributor names and contacts from the sheet within 12 months (the Privacy page promises this). Delete a steward's code from `STEWARD_CODES` when they leave.
* After 4–6 weeks compare contributor scores with tracker scores and decide whether to widen the pilot.

## Before you open it
* Have a lawyer read the Terms and Privacy pages (they are plain-language drafts), and confirm the reuse wording on the Data page.
* Confirm Ethiopian personal-data obligations for collecting names and contacts (the Personal Data Protection Proclamation of 2024) and whether the founders need to register or appoint someone.
* Soccer.et rights are a separate matter: contributions must not copy Soccer.et material.
