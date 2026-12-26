# Log95 · Daily journal

<p align="center">
  <img src="./public/log95-banner.svg" alt="Log95" width="100%" />
</p>
<p align="center">
  <a href="https://log95.1step4ward.workers.dev/"><strong>Open the live app</strong></a>
</p>
<p align="center">
  <a href="https://github.com/lolsico9t5/Log9t5/actions/workflows/quality.yml"><img src="https://github.com/lolsico9t5/Log9t5/actions/workflows/quality.yml/badge.svg?branch=main" alt="Log95 quality checks" /></a>
  <img src="https://img.shields.io/badge/React-19-b85c00?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Next.js-App_Router-b85c00?logo=nextdotjs&logoColor=white" alt="Next.js App Router" />
  <img src="https://img.shields.io/badge/Cloudflare-Workers_%2B_D1-b85c00?logo=cloudflare&logoColor=white" alt="Cloudflare Workers and D1" />
</p>

https://github.com/user-attachments/assets/ba6daf18-276c-4250-b0d5-31741ddd7a02

<p align="center">
  <a href="./docs/log95-demo.mp4">Download the demo video</a>
</p>



Log95 is a personal journal for planning the day and keeping track of the things you actually do. Tasks, habits, workouts, meals, water, walks and mood entries share one timeline, so you can look back without moving between several apps.

Built for everyday use on a phone or desktop. The Today page shows the activities scheduled or recorded for the selected day, with quick actions for adding something new.

## Why we built it

Keeping track of one day often means opening a separate app for tasks, habits, food, water and workouts. We wanted all of it in one calm place, where you can plan the day and look back on it later.

## What you can do

<p align="center">
  <picture>
    <source media="(max-width: 600px)" srcset="./docs/images/feature-map-phone.webp" />
    <img src="./docs/images/feature-map.webp" alt="The Log95 phone menu with an arrow to each section: Today, Activities, Tasks, Habits, Workouts, Meals, Water, Steps, Mood, Supplements, Progress, Profile and Settings. The table below describes them." width="100%" />
  </picture>
</p>

| Area | Features |
| --- | --- |
| <img src="./docs/icons/app/today.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Today** | See daily totals, scheduled tasks and habits, and recently logged activities. Quickly add a task, meal or water. |
| <img src="./docs/icons/app/tasks.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Tasks** | Set dates, priorities, categories, subtasks and repeating schedules. Edit entries and review completions. |
| <img src="./docs/icons/app/habits.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Habits** | Choose scheduled days or weekly targets, pause habits, and follow current and longest streaks. |
| <img src="./docs/icons/app/workouts.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Workouts** | Record weighted, bodyweight or timed sets. Save routines, copy sessions, and keep planned or completed workouts. |
| <img src="./docs/icons/app/meals.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Meals** | Search foods, enter portions, review available nutrient totals, and save meals for reuse. Photo suggestions help identify possible foods. |
| <img src="./docs/icons/app/water.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Water** | Log drinks in millilitres and optionally enable reminders while the app is open. |
| <img src="./docs/icons/app/steps.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Steps** | Log a phone or watch count manually on any device, or estimate steps with motion sensors on supported phones. |
| <img src="./docs/icons/app/mood.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Mood&nbsp;and&nbsp;review** | Record how you feel and review the day alongside your other entries. |
| <img src="./docs/icons/app/supplements.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Supplements** | Maintain a personal checklist and mark items taken on each date. |
| <img src="./docs/icons/app/progress.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Progress** | Browse monthly and yearly heatmaps, filter activity categories, and open a date to inspect its entries. |
| <img src="./docs/icons/app/profile.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Profile** | Edit your display name and photo, view activity statistics, and access account shortcuts. |
| <img src="./docs/icons/app/settings.svg" width="18" height="18" align="absmiddle" alt="" />&nbsp;&nbsp;**Settings&nbsp;and&nbsp;backups** | Choose a theme, larger text and workout units. Export or restore your journal. |

The interface supports light mode, dark mode and the device's theme preference. Mobile navigation keeps Today, Workouts, Meals and Progress within reach, with the remaining sections under More.

## User guide

### Create an account or sign in

You have two ways to get started.

1. **Continue with Google** opens Google's account chooser. Google handles its own password or other authentication steps.
2. **Create account** accepts an email address, including Gmail. Open the verification email and choose a Log95 password of 12–128 characters.

For an email account, use the email and Log95 password on the login page. If you forget that password, choose **Forgot password?** and follow the reset email.

Verification and reset links expire after 30 minutes and can be used once. Requesting a new link replaces the earlier link for that purpose. If a message is missing, check Spam and use the newest message from Log95. The support address is [log95.support@gmail.com](mailto:log95.support@gmail.com).

Sessions can last up to 30 days. Signing out or resetting an email-account password can end access earlier. Use the sign-in method associated with your journal.

### Plan and record your day

1. Open **Today** and check the selected date.
2. Add a task or habit and set its schedule.
3. Mark activities complete as you finish them.
4. Use the quick actions or activity pages to log meals, water and workouts.
5. Open **Progress** to see how your entries build up over time.

Select a previous date to review its records. Heatmap activity is based on the categories you select. For example, several water entries on a date contribute one active Water category to the combined activity map.

### Log a meal

Search for the food and choose the preparation that best matches what you ate. Enter the portion and check the available nutrition values before saving.

Photo analysis suggests possible foods. You still choose the matching food record and confirm the amount eaten. Ingredients, preparation and portion size affect the result. Missing nutrient values remain unknown.

### Edit your profile

Open the profile button and choose **Edit profile**. You can update your display name or choose **Change photo**.

Photos can be JPG, PNG or WebP files smaller than 5 MB. The app crops them to a square and saves a compact JPEG. **Remove photo** removes the custom upload and returns to the available account image or initial.

### Back up or restore your journal

Open **Settings**, or choose **Journal backups** from the profile menu.

- **Export readable JSON** downloads your entries in a readable file.
- **Download encrypted backup** protects the export with a separate backup password.
- To restore, select the backup file, provide its password if needed, review the import, and choose **Replace my journal**.

Restoring replaces the current journal and preferences. Export the current copy first if you want to keep it. Readable exports contain private information, and encrypted backups require their backup password.

### Use Log95 on your phone

Open the live app in your phone's browser. You can also add it to the home screen through your browser's share or menu options. Account access and syncing require an internet connection.

Water reminders operate while the journal is open. Live motion-based step estimates are available only on supported phones, depend on browser permissions, and stop when the session is paused or the page loses usable sensor samples. On a laptop, enter the count shown by your phone or watch.

## Technology stack

The application code is JavaScript with JSX, CSS and SQL. React provides the components and state management.

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Interface** | <img src="./docs/icons/stack/react.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;React<br><img src="./docs/icons/stack/javascript.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;JavaScript&nbsp;and&nbsp;JSX<br><img src="./docs/icons/stack/css.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;CSS<br><img src="./docs/icons/stack/lucide.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Lucide<br>next-themes | Screens, state, icons and appearance preferences |
| **App structure** | <img src="./docs/icons/stack/nextdotjs.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Next.js&nbsp;App&nbsp;Router<br>Vinext | Next.js conventions and APIs, run on the deployment runtime through Vinext |
| **Build** | <img src="./docs/icons/stack/vite.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Vite | With the React, React Server Components and Cloudflare Vite plugins |
| **Hosting** | <img src="./docs/icons/stack/cloudflareworkers.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Cloudflare&nbsp;Workers | Server routes and static assets |
| **Database** | <img src="./docs/icons/stack/cloudflare.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Cloudflare&nbsp;D1<br><img src="./docs/icons/stack/sqlite.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;SQLite<br><img src="./docs/icons/stack/drizzle.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Drizzle&nbsp;ORM | SQLite-compatible SQL migrations, managed with Drizzle ORM and Drizzle Kit |
| **Google sign-in** | <img src="./docs/icons/stack/google.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Google&nbsp;OAuth<br>Auth.js | Auth.js core and its Google OAuth provider |
| **Email accounts** | <img src="./docs/icons/stack/nodedotjs.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Node.js&nbsp;crypto | Custom verification, reset and session handling, scrypt password hashing and random single-use tokens |
| **Email delivery** | <img src="./docs/icons/stack/gmail.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Gmail&nbsp;SMTP<br>Nodemailer | Sent over TLS. Nodemailer is installed under the log95-mailer package alias |
| **Validation** | <img src="./docs/icons/stack/zod.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Zod | Schemas for journal records and account inputs |
| **Journal encryption** | AES-256-GCM | Account-specific keys derived using HKDF |
| **Food data** | USDA FNDDS and SR Legacy | Bundled data, with an optional FoodData Central API fallback |
| **Food photo suggestions** | <img src="./docs/icons/stack/mediapipe.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;MediaPipe<br><img src="./docs/icons/stack/webassembly.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;WebAssembly<br><img src="./docs/icons/stack/tensorflow.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;TensorFlow&nbsp;Lite&nbsp;models | MediaPipe Tasks Vision with the EfficientNet-Lite0 and Google AIY Food V1 models |
| **Optional cloud photo analysis** | OpenAI API | Enabled separately through server configuration |
| **Development and releases** | <img src="./docs/icons/stack/nodedotjs.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Node.js<br><img src="./docs/icons/stack/npm.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;npm<br><img src="./docs/icons/stack/git.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Git<br><img src="./docs/icons/stack/github.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;GitHub<br><img src="./docs/icons/stack/cloudflare.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Wrangler | Released through Cloudflare Workers Builds |
| **Checks** | <img src="./docs/icons/stack/eslint.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;ESLint<br><img src="./docs/icons/stack/nodedotjs.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Node.js&nbsp;test&nbsp;runner<br><img src="./docs/icons/stack/playwright.svg" width="22" height="22" align="absmiddle" alt="" />&nbsp;&nbsp;Playwright | Linting, automated tests with SQLite fixtures, and browser checks in Chromium |

Supporting development packages include react-server-dom-webpack, json-rpc-2.0 and raw-body. Runtime package overrides cover fflate, esbuild and workerd. The exact installed dependency versions are recorded in [package-lock.json](package-lock.json), with direct dependencies in [package.json](package.json).

## Food data and privacy

The bundled search includes 5,431 USDA FNDDS foods and 7,793 USDA SR Legacy foods with published energy values. Records include descriptions, identifiers and available energy, protein, carbohydrate and fat values. The sources are documented in the [USDA datasets](https://fdc.nal.usda.gov/download-datasets/).

Default photo suggestions run in the browser. The models are loaded when needed and are large enough to take time on slower connections. An optional cloud analyzer sends a photo to the configured service when the user selects it. Model license information is included in [public/models](public/models).

Account journals are encrypted before storage in D1. The service holds the master key and can decrypt them to serve authenticated requests. Downloadable encrypted backups use a separate password. Profile photos are stored with the journal.

There is no administrator dashboard or API for browsing users' journal entries. Journal reads and writes are scoped to the authenticated account; a client cannot choose another account's owner ID to access its data. This protects users from other app users and from access through the normal Log95 interface. It does not make the service zero-knowledge: an operator with sufficient access to the deployed Worker and its configured journal master key could technically change the server or decrypt stored journals. Do not promise that the app owner is technically unable to access journal contents.

Older passphrase-protected journals have a migration path. See [UPGRADE.md](UPGRADE.md) before migrating an existing installation.

## Security protections and checks

The application includes the following protections.

- Journal access is tied to the authenticated account. Writes check the request origin and validate the document.
- Revision checks help prevent one session from silently overwriting changes made in another.
- Passwords use scrypt with separate random salts. Session and email tokens are stored as digests.
- Verification and reset tokens expire, are single-use, and are checked for the intended purpose. Password changes invalidate earlier password sessions.
- Account attempts and outgoing mail are rate limited.
- Google sign-in uses state, PKCE and nonce checks.
- Password session cookies use HttpOnly, SameSite and Secure settings on HTTPS.
- Responses include a Content Security Policy, transport security, content-type protection, referrer restrictions and browser permission controls.
- Profile image data is bounded and restricted to JPEG storage after browser conversion.
- Secrets belong in Cloudflare's environment or ignored local files. Environment files, build output, local databases and temporary test files are excluded from Git.

Checks completed during the December 17, 2026 release work, with the automated tests rerun since, included the following.

| Check | Observed result |
| --- | --- |
| Lint and production build | Passed |
| Automated tests | All 31 passed on December 26, 2026, covering encryption, account data, account linking, journal merging, tokens, passwords, food ranking, photo uploads and step counting support |
| Dependency audit | npm audit reported zero known vulnerabilities at the time of the check |
| Account flows | Verification email receipt, password setup and Google account linking were exercised during staging work |
| Request protections | Unauthenticated journal access, invalid origins, reset-token reuse and sign-out behavior were checked |
| Browser behavior | All 12 journal sections opened at 360, 390 and 1440 px without horizontal overflow or browser errors in the performance run |
| Data persistence | Water logging and refresh, plus profile photo save, refresh and removal, were exercised |
| Performance | Public-page largest contentful paint measured about 0.65–0.88 seconds in the recorded Chromium runs, including mobile CPU and network emulation |
| Repository scan | No matches for the credential patterns checked across 54 commits. Private environment files had no recorded Git history |

These results describe the checks performed on that release. They are not a guarantee against every vulnerability, device issue or future dependency problem. Browser emulation also differs from testing on a physical phone.

## Run locally

Use Node.js 22.13 or later and npm.

~~~sh
npm ci
npm run build
~~~

Create an ignored .dev.vars file for local configuration. Use development credentials and a local database.

| Setting | Purpose |
| --- | --- |
| AUTH_URL | The exact origin used to open the app |
| AUTH_SECRET | A strong random session secret |
| GOOGLE_CLIENT_ID | Google OAuth Web client ID |
| GOOGLE_CLIENT_SECRET | Google OAuth client secret |
| JOURNAL_MASTER_KEY | A separate 32-byte random key encoded as Base64 |
| LOG95_SMTP_APP_PASSWORD | Gmail app password for the configured support sender |
| JOURNAL_DATABASE_ID | D1 database ID used when building for a deployment |
| USDA_API_KEY | Optional food search fallback |
| OPENAI_API_KEY | Optional cloud food-photo analysis |
| FOOD_VISION_MODEL | Optional model override for cloud analysis |

The Google client needs the exact callback URL ending in /api/auth/callback/google. Email verification links require an HTTPS origin. Local fixtures or an isolated HTTPS staging environment are needed to exercise that email flow.

Initialize the local database using the migrations in order.

~~~sh
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_brave_micromax.sql
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0001_account_journals.sql
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0002_password_accounts.sql
npx wrangler d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0003_google_identities.sql
npm run dev
~~~

Open the address printed in the terminal. Keep AUTH_URL and the registered development callback consistent with that address.

## Build and deploy

The hosted app runs on Cloudflare Workers with a D1 binding named DB. Main is connected to Cloudflare Workers Builds. A successful build and deployment publishes the pushed changes.

For a separate installation, configure your own D1 database ID before building. Apply missing migrations to the intended database in numerical order, and configure secrets through Cloudflare or Wrangler's secret prompts.

~~~powershell
$env:JOURNAL_DATABASE_ID = "YOUR-DATABASE-ID"
npm ci
npm run build
npx wrangler deploy --config dist/server/wrangler.json --dry-run
npx wrangler deploy --config dist/server/wrangler.json --keep-vars
~~~

Use the existing database and encryption key when updating an installation with saved journals. Take a backup before changing storage or applying migrations. After deployment, verify sign-in, a saved entry and email delivery against the deployed environment.

## Useful commands and files

~~~sh
npm run lint
npm test
npm run build
npm audit
~~~

| Location | What it contains |
| --- | --- |
| app | Pages, API routes and shared styles |
| components/screens | Journal screens |
| components/journal-app.jsx | Navigation, editors and the main journal interface |
| lib | Journal rules, validation, account handling, food lookup and encryption |
| drizzle | Database migrations |
| tests | Automated regression tests |
| public | Icons, model assets, licenses and the standalone guide |
| scripts | Build and local development helpers |
| vite.config.js | Vite and Cloudflare configuration |

## Contributors

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/lolsico9t5">
        <img src="https://github.com/lolsico9t5.png" width="80px;" alt="Benjamin Franklin A"/><br />
        <sub><b>Benjamin Franklin A</b></sub>
      </a><br />
      <sub>@lolsico9t5</sub>
    </td>
    <td align="center">
      <a href="https://github.com/K-aviya-07">
        <img src="https://github.com/K-aviya-07.png" width="80px;" alt="Kaviya Dharshini C"/><br />
        <sub><b>Kaviya Dharshini C</b></sub>
      </a><br />
      <sub>@K-aviya-07</sub>
    </td>
    <td align="center">
      <a href="https://github.com/features/copilot">
        <img src="https://cdn.simpleicons.org/githubcopilot/8b949e" width="80px;" alt="Copilot"/><br />
        <sub><b>Copilot</b></sub>
      </a><br />
      <sub>@Copilot</sub>
    </td>
    <td align="center">
      <a href="https://github.com/codex">
        <img src="https://github.com/codex.png" width="80px;" alt="Codex"/><br />
        <sub><b>Codex</b></sub>
      </a><br />
      <sub>@codex</sub>
    </td>
    <td align="center">
      <a href="https://github.com/claude">
        <img src="https://github.com/claude.png" width="80px;" alt="Claude"/><br />
        <sub><b>Claude</b></sub>
      </a><br />
      <sub>@claude</sub>
    </td>
  </tr>
</table>


For an illustrated example of the journal and heatmap, open the [standalone guide](public/readme.html).

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/1step4ward-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./public/1step4ward-light.svg" />
    <img src="./public/1step4ward-light.svg" alt="1step4ward EVERYDAY — Log9t5" width="840" />
  </picture>
</p>


