# BigThink AI website

The site for BigThink AI at the University of Maryland. It speaks to two people:
a **UMD student** deciding which team or event to join, and a **partner** deciding
whether to work with us.

| Page | What it does |
|---|---|
| `/` | The pitch, the next event, every project, how to partner |
| `/projects`, `/projects/<id>` | Each project as its own startup: problem, team, open roles, progress |
| `/events` | What is coming up, the formats we run, past events |
| `/workshops` | Links to every slide deck and notebook |

## Updating the site

Each kind of content is one file in `src/content/`, with an example at the top.

| To change | Edit |
|---|---|
| Team members, open roles, progress updates | `teams.ts` (photos go in `public/team/`) |
| Events | `events.ts` (posters go in `public/events/`) |
| Workshop slides and notebooks | `workshops.ts` |
| Project descriptions, stage, demos | `projects.ts` |
| Discord, email, forms, partner copy | `club.ts` |

- **Events sort themselves.** The soonest one takes the bar on the home page. After its
  date it moves to Past events, with no redeploy.
- **Slides are links.** Google Slides or Canva, shared as "anyone with the link can view".
- **Applications.** Set `EDGE_APPLICATIONS_OPEN` in `club.ts` to `true` and every
  "Ask on Discord" button becomes "Apply", pointing at the form.
- **Placeholders.** With `npm run dev`, empty team, role, progress and workshop slots show
  as `[Name]`, `[Open role]` and so on. The live site hides them. To show them on a preview
  deploy, set `NEXT_PUBLIC_PLACEHOLDERS=1`.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm test`, `npm run lint` and `npm run build` should all pass before a merge. Delete
`.next/` between a `build` and a `dev`: they share the folder.

## Brand

Black, white and one typeface, **Outfit**, bundled in `src/fonts`. Every accent is the logo's
own line: thick, round-cornered, solid or hollow. Project art is the only colour.

- `src/styles/globals.css`: the whole design system
- `src/styles/motifs.css`: what moves inside the project art
- `src/brand/paths.ts`: the logo, lettering and event drawings as SVG paths
- `public/brand/`: icons and the link-preview image

The motifs in `components/projects/ProjectMotif.tsx` draw in the artwork's own 1400×787 pixels,
so they land on what they point at. They hold still under `prefers-reduced-motion`.

The link-preview image needs the site's address. Vercel supplies it; elsewhere, set
`SITE_URL=https://…` at build time.

## Good to know

- `public/heartbeat`, `public/world-model-bench` and `public/projects/lantern-demo` are
  self-contained demo pages with their own styles. `next.config.js` maps their addresses.
- `DESIGN.md` and `design/` describe an earlier look and are kept only for history.
