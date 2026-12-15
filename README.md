# Log95 · Daily journal

1step4ward

Log95 keeps daily tasks, habits, workouts, meals, walks, water and a personal supplement checklist under one date. Open a previous day to see the workout you did, the weight you used and the entries you recorded around it.

[Read the interactive guide](public/readme.html)

On a phone, use the bottom bar for **Today**, **Workouts**, **Meals** and **Progress**. Open **More** for Tasks, Habits, Water, Steps or Settings. Choose Activities to see all your logs in one place.

### A day in the journal

| When     | What you do                                                               | Where the record appears                                              |
| -------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Morning  | Complete a task or habit and log the water you drank.                     | Today and the selected activity’s calendar.                           |
| Lunch    | Choose a food, enter the portion in grams and save the meal.              | The food diary, daily totals and Food heatmap.                        |
| Training | Reuse a workout, record each set and mark a personal supplement as taken. | The gym diary and the same supplement checklist on Today.             |
| Later    | Open a date in Progress.                                                  | One list of that day’s activities across the categories you selected. |

<details>
<summary>How does the master heatmap connect those entries?</summary>

The seven categories are Tasks, Habits, Gym, Food, Steps, Water and Supplements. A day with two water logs, a completed workout and a checked supplement has three active categories. Select only Water and Gym and its count becomes two. Select a date to see the contributing records.

The [standalone HTML guide](public/readme.html) includes a sample week with category filters, individual records and an adjustable heatmap. Open the file directly in a browser to use the guide offline.

</details>

### Sign in

Open **Menu** and choose **Sign in** or **Account** to reach the account page. Choose **Continue with Google**. Your email appears on the account page. Without signing in, the journal stays on this device only.

### Add Log95 to your home screen

Open the journal in your phone's browser. On iPhone, use Safari's Share menu and choose **Add to Home Screen**. On Android, use Chrome's menu and choose its install or create-shortcut option. Account access and syncing need an internet connection.

## Run locally

Requires Node.js 22.13 or later and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. The unsigned local preview saves entries in the browser's local storage. Export a JSON backup from Settings before clearing browser data.

## Where to edit the app

| To change | Start here |
| --- | --- |
| A journal screen | [components/screens](components/screens) for Today, Habits, Meals, Progress and Settings. [app/page.jsx](app/page.jsx) connects the screens, navigation and editors. |
| What counts toward a streak or heatmap | [lib/journal.js](lib/journal.js) |
| How the journal is saved and unlocked | [components/use-journal.js](components/use-journal.js) and [lib/vault.js](lib/vault.js) |
| Colors and type | [app/palette.css](app/palette.css) and [app/globals.css](app/globals.css) |

React components use JavaScript with JSX. Run `npm run dev` and open the local URL to see an edit as you save.

## Core workflows

- **Tasks** supports due dates and times, priorities, categories, subtasks, selected weekdays and intervals. Complete a task or open its name to edit it.
- **Habits** supports selected days and weekly targets, pauses, archives, current and longest streaks, and date-specific history. Schedule changes take effect from today.
- **Workouts** records weighted, bodyweight and timed sets. Start from a routine or copy a session, compare previous sets, and save a plan, draft or finished workout. Link a task or habit under session details. A completed linked session contributes one completion per linked activity and date.
- **Workouts → Supplements** keeps your own named items and a check for each date taken. Today and Workouts share the same checklist. Untick to correct an entry or retire an item to preserve its earlier checks.
- **Water** records each drink in millilitres. Reminders are optional. Set an interval of 1–1,440 minutes, keep Log95 visible, and dismiss the prompt or record 250 mL from it. In-app reminders run while the journal is open. You can switch them off and keep logging manually.
- **Meals** multiplies each food's nutrient values per portion by its portion count. Unreported nutrients remain unknown. Frequently used meals can be saved for reuse.
- **Progress** shows yearly maps by category, habit, task, exercise, food and supplement. Select a date to inspect its records. Each month has its own group of squares in the year view. The scale counts selected categories with entries on each date. Phones open the heatmap as a monthly calendar with labeled dates. Switch to Year for the full-year view. The week and month summaries count records through the selected date. Settings includes a larger reading size.

## Privacy and encryption

Your journal is encrypted in the browser before it is saved. New journal saves contain an encrypted document. Browser preferences and save metadata are stored separately. JSON exports are readable copies.

- **Passphrase.** The first time you open the journal you choose a passphrase (at least 10 characters). It never leaves your device. A key is derived from it with PBKDF2-SHA256 (600,000 rounds).
- **Data key.** A random 256-bit key encrypts the journal with AES-256-GCM, using a fresh random nonce for every save. That key is stored only in wrapped form: once under your passphrase and once under a recovery key.
- **Recovery key.** Shown once, right after you set the passphrase. It is the only way back in if you forget the passphrase. Nobody, including whoever runs the site, can reset or recover it for you.
- **Auto-lock.** The journal locks after 10 minutes without use, or after 3 minutes in the background. The unlocked key lives in memory only.
- **Older journals.** An entry set saved before encryption existed is encrypted the first time you set a passphrase.

What encryption does not cover: your email address, the time of each save, and the size of the journal are visible to the server. The optional cloud photo analyzer sends the photo to OpenAI when you choose it, and the optional USDA lookup sends the search text to USDA. The on-device photo analyzer sends nothing.

Signed-in storage uses a Cloudflare D1 database bound as `DB`. The server derives the journal owner from the authenticated identity, stores the encrypted envelope, and uses a revision number so one session cannot silently overwrite another. A conflict prompts a reload. Settings provides a JSON export and erases journal contents on request.

### Set up Google sign-in

Create a Google OAuth web client. Register the exact callback URL `https://YOUR-DOMAIN/api/auth/callback/google`. Set `AUTH_URL` to the public HTTPS origin. Store `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and a random `AUTH_SECRET` of at least 32 bytes in the Worker environment. Set `JOURNAL_DATABASE_ID` to the production D1 database ID before running `npm run build`. Bind that database as `DB` and apply the SQL migration in `drizzle/` before opening sign-in. For local testing use an ignored `.dev.vars` and a registered localhost callback.

Each Google account has its own journal. Existing browser journals still use their original storage and encryption keys. For an existing hosted journal, an administrator must verify ownership of both identities and migrate its D1 owner to the new Google subject before first sign-in. Back up the database first. Never link records based on email alone.

For the local database:

```sh
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_brave_micromax.sql
npm run dev
```

### Deploy to Cloudflare Workers

From the repository folder in PowerShell, install the packages and sign in to Cloudflare. For a new installation, create a D1 database. For an existing journal, use its existing database ID.

```powershell
npm ci
npx wrangler login
npx wrangler d1 create log95-journals
```

Copy the real database ID from Cloudflare. Set it in the same terminal before each production build.

```powershell
$env:JOURNAL_DATABASE_ID = "YOUR-DATABASE-ID"
npm run build
npx wrangler deploy --config dist/server/wrangler.json --dry-run
```

Initialize a **new** database once with the command below. An existing database that already has the journals table can skip this step.

```powershell
npx wrangler d1 execute DB --remote --config dist/server/wrangler.json --file drizzle/0000_brave_micromax.sql
```

Configure the Google web client as described above. Generate a session secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. Enter each value when Wrangler prompts. Use the public HTTPS origin for AUTH_URL.

```powershell
npx wrangler secret put AUTH_URL --config dist/server/wrangler.json
npx wrangler secret put GOOGLE_CLIENT_ID --config dist/server/wrangler.json
npx wrangler secret put GOOGLE_CLIENT_SECRET --config dist/server/wrangler.json
npx wrangler secret put AUTH_SECRET --config dist/server/wrangler.json
npx wrangler deploy --config dist/server/wrangler.json
```

Visit the public HTTPS address. Sign in, add a test entry, sign out, then sign in again and unlock the journal to confirm the entry is there.

## Security notes

- **Headers.** Every page response carries a Content-Security-Policy with a per-request script nonce, plus `X-Content-Type-Options`, `Referrer-Policy: no-referrer`, `Strict-Transport-Security`, `Cross-Origin-*` and `Permissions-Policy`. Static files get the same set from `public/_headers`, which `npm run build` regenerates. Page scripts may only come from this site. The browser loads assets from the journal site. Optional food services run through the server.
- **APIs.** Journal writes must come from this site and use JSON. The optional photo endpoint accepts an image upload. The journal API accepts only a well-formed encrypted envelope. Photo analysis and the USDA fallback need a signed-in user so strangers cannot spend your API keys.
- **Identity.** Auth.js verifies Google sign-in and protects the session cookie. The app uses the verified account ID to look up the journal.
- **Dependencies.** `npm audit` reports no known issues in production dependencies. Run `npm audit` before each release.
- **Secrets.** Keep keys in the hosting environment or an untracked `.dev.vars` file. Never commit them.

## Meals, photos and nutrition data

Food search includes 5,431 foods from USDA FNDDS 2021–2023 and 7,793 foods with published energy values from USDA SR Legacy (April 2018). Both datasets come from [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/). The bundled index contains the description, FDC identifier, and energy, protein, carbohydrate and fat per 100 g. Search for a dish, select its preparation and enter the grams eaten. Manual foods use the nutrient values per serving entered by the user. Missing values remain unknown.

Photo suggestions use MediaPipe on the device. EfficientNet-Lite0 checks for a single fruit or vegetable. Google AIY Food V1 suggests prepared dishes when the first check has no clear produce match. The produce model is about 19 MB. A dish scan also loads a 21 MB model. A close photo of one dish works best. The user chooses a suggested name, confirms a database match, enters the weight and saves the meal. Nutrition comes from the selected food record. Photos used by the default analyzer stay in the browser. The model and runtime use Apache 2.0. The license and notices ship under `public/models/`.

Optional server secrets can enable additional food services. `USDA_API_KEY` extends searches with no bundled matches. `OPENAI_API_KEY` adds a separate, explicitly selected cloud photo analyzer. `FOOD_VISION_MODEL` overrides its default model. Keep secrets in the hosting environment or an untracked local `.dev.vars` file.

## Walking and progress

Open **Steps** or the shortcut on **Today**. Start a walk to count estimated steps using motion samples while the browser is visible. Motion permission and sensor availability vary by phone and browser. Pausing, backgrounding the page or losing samples stops counting. Save the session to the journal. Manual entries add steps for an individual walk. Log95 does not read system-wide or historical pedometer data.

The **Progress** chart supports 7- and 30-day windows, previous-period comparisons, and drilldown into the entries for a day. Measures include recorded categories, steps, working sets, water volume and logged calories. Missing meal and walking records remain distinct from measured zero.

The home URL opens Today. Unlock your journal to see only the activities scheduled or logged for that date, or choose Add to start. Visit `/#Welcome` for the interactive sample. Direct links such as `/#Today` and `/#Progress` go straight to the user's records. The appearance control switches light and dark palettes. Settings also supports following the device theme. The cover animation respects reduced-motion preferences.

## Verification

```sh
npm run lint
npm test
npm run build
```

`npm test` runs the encryption tests: round trip, wrong passphrase, recovery key, tampering and passphrase replacement.

The app uses React, JavaScript, Vinext and plain CSS. The deployment manifest is in `.openai/hosting.json` and the database migration is in `drizzle/`.
