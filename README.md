# BigThink AI website

Home is one long page, and the links at the top scroll to its sections:

| Section | What it is |
|---|---|
| Hero | The line, the logo, and whatever is next |
| `/#projects` | Five posters and a search bar. Clicking one plays that project's takeover |
| `/#events` | The season. Black is a workshop, white is a community event, colour is special |
| `/#workshops` | Slides, notebooks and recordings from every workshop |

Each project also has its own page at `/projects/<id>`, with the team and a one-sentence form to
join. `/projects`, `/events` and `/workshops` work as short links to the sections.

## Updating the site

Everything you would normally change is in `src/content/`, with an example at the top of
each file.

| To change | Edit |
|---|---|
| Team members, roles, photos, contacts | `teams.ts` (photos go in `public/team/`) |
| Events, special events, weekly builds, spring break | `events.ts` |
| Workshop slides and notebooks | `workshops.ts` |
| Project text, demos, jobs on the join form | `projects.ts` |
| Discord, Instagram, email, site address | `club.ts` |
| The questions at the bottom of the home page | `questions.ts` |

- **Events run themselves.** Add one with a date and the page puts it in the right week, opens
  on whatever is next, and moves it to the past when its day is over. No redeploy needed.
- **Secret events.** Leave the title out of a community event and the page shows a question
  mark until you add it.
- **Before there are any dates**, the page says the season is coming and points to Discord.
- **Photos.** Until someone has one, a character in the project's art style stands in
  (`public/characters/`). Put
  a square photo in `public/team/`, add `photo: '/team/name.jpg'`, and it takes over.
- **Slides are links.** Google Slides or Canva, shared as "anyone with the link can view".
- **Placeholders.** With `npm run dev` you see `[Name]` slots and a made-up season, so pages
  look full. The live site never shows them. `NEXT_PUBLIC_PLACEHOLDERS=1` turns them on for a
  preview deploy.

## Join forms

They land in a private Google Sheet, one row per person, with a box to tick once you have read
it. Set it up once, from the club's Google account:

1. Make a new Google Sheet. Keep it private: it will hold people's names and emails.
2. Open **Extensions > Apps Script**, delete what is there, and paste in `scripts/join-sheet.gs`.
3. **Deploy > New deployment > Web app**. Execute as **Me**, access **Anyone**. Copy the URL.
   (Anyone can reach that URL, but it ignores everything without the password.)
4. Pick `setup` in the toolbar and press **Run**. It makes the password and prints it in the log.
5. In Cloudflare, open the `bigthinkai-website` Worker, **Settings > Variables and Secrets**, and
   add `JOIN_SHEET_URL` (the URL) and `JOIN_SHEET_SECRET` (the password). Tick **Secret** for
   both: plain variables can be wiped when the site rebuilds. To try it on your computer, put
   both in `.env.local`.

To get an email for each one, use **Tools > Notification settings** in the Sheet.

Until this is set up, the form tells people it did not send and gives them the club email.
Never commit the secret.

## Being found on Google

Titles, descriptions, link previews and what search engines are told about the club come from
`club.ts` and `components/Seo.tsx`. When a project is added, add its page to
`public/sitemap.xml` (a test fails if you forget).

If the address ever changes, change `SITE` in `club.ts`, `public/robots.txt`, `public/sitemap.xml`
and the redirects in `next.config.js`. For Google Search Console, paste the code from its "HTML tag" option into
`GOOGLE_VERIFICATION` in `club.ts`.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm test`, `npm run lint` and `npm run build` should all pass before a merge. Delete `.next/`
between a `build` and a `dev`, because they share the folder. The live site is
bigthinkai.org. Cloudflare builds and publishes it whenever `master` changes.

## How the moving parts fit together

- **Startup** (`components/Startup.tsx`, `src/stage/startup.ts`). Plays when someone lands on
  `/`, and the logo lands in the hero. The full version runs once, then a cookie (`bt-started`, six months) makes it a short one.
  Links straight to other pages never show it. To see the full version again, clear the cookie.
- **Stage** (`components/Stage.tsx`, `src/stage/`). One canvas above every page.
  `takeovers/` holds the five animations, `residents/` holds what stays on each page.
  To change a project's animation, edit its file in those two folders.
- **Less motion.** Anyone with reduced motion turned on gets ordinary links and still pages.
- **Styles** (`src/styles/`). `base.css`, then one file per section. Outfit is the club's typeface.
  Each project also has its own lettering. All fonts are bundled in `src/fonts`.
- **Logo** as SVG paths in `src/brand/paths.ts`, icons and the link preview in `public/brand/`.

`public/heartbeat`, `public/world-model-bench` and `public/projects/lantern-demo` are
self-contained demo pages. `next.config.js` maps their addresses. `DESIGN.md` and `design/`
describe an earlier look and are kept only for history.
