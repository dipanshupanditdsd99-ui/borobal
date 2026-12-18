# BOROBAL — The Crew

A dark, glowing home for your friends' group. Static HTML/CSS/JS (no build step)
plus a tiny zero-dependency Node server for local browsing.

```
index.html     3D fire "BOROBAL" homepage + crew preview + stats
friends.html   the full roster with live search
friend.html    individual profile (timeline, stats, facts, gallery)
memories.html  shared photos & videos, ordered by the crew timeline
js/            data + behaviour
css/           one stylesheet (tokens, fire engine, profile, responsive)
assets/photos/ drop real photos here
server.js      static file server + upload API
```

## Run it

```bash
npm start            # http://localhost:5173
```

Any other static server works too (`npx serve`, VS Code Live Server, …).
Opening `index.html` directly works as well, but photo auto-detection needs the
Node server (it exposes `/api/photos`).

## Publish it (GitHub Pages)

The site is 100% static, so GitHub Pages hosts it for free:

```bash
git init
git add .
git commit -m "BOROBAL crew site"
gh repo create borobal --public --source=. --remote=origin --push
gh api -X POST repos/:owner/borobal/pages -f "source[branch]=main" -f "source[path]=/"
```

Your site then lives at `https://<your-github-username>.github.io/borobal/`.

On the hosted copy the **upload panel is hidden** — GitHub Pages cannot run
`server.js`. To add memories: clone the repo, run `npm start` locally, upload,
then `git add uploads data/media.json && git commit -m "new memories" && git push`.

### Want uploads on the live site too?

Connect a free [Supabase](https://supabase.com) project — about 5 minutes,
one time. Then **anyone with the link** can add memories straight to the
public site, no local server involved.

**Full walkthrough: [`supabase/SETUP.md`](supabase/SETUP.md)**

Short version:

1. Create a free project at supabase.com (sign in with GitHub)
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the SQL editor
3. Copy your **Project URL** and the **anon public** key
4. Paste them into `js/backend.config.js` → commit → push

The `anon` key is safe to publish — every action it can perform is already
allowed by the policies in the SQL file.

## Make changes later

* **Online:** open the repo on GitHub → edit `js/data.js` → *Commit changes* → the
  site redeploys in ~1 minute
* **From your machine:** `git pull`, edit, then `git add . && git commit -m "..." && git push`
* **New person?** add a block to `js/data.js` → `friends` (and a marker in `crewPhoto.people`)

## The Memories wall (photos + videos)

`memories.html` is a shared wall: anyone with the link can add photos or videos, and
everything is lined up along the crew's own timeline.

* Drop files on the panel (or click it to browse) — JPG, PNG, WEBP, GIF, AVIF, MP4, WEBM, MOV
* Pick a **crew member** → pick the **moment** from that person's timeline → the **date**
  fills itself in
* The homepage shows the latest few memories as a teaser

### Where the files live

`js/backend.js` picks a backend automatically:

| Backend | When | Uploads work? | Files stored in |
|---|---|---|---|
| **local** | you're running `npm start` | ✅ | `uploads/` + `data/media.json` |
| **remote** | Supabase is configured | ✅ | Supabase Storage + `public.memories` |
| **static** | hosted, no backend | ❌ (panel hidden) | `data/media.json` only |

The wall always shows the union of Supabase memories and the ones committed in
`data/media.json`, so nothing ever disappears.

Limits: 20 MB per image, 150 MB per video (local server); 50 MB per file (Supabase free tier).

## Add your friends' information

Everything editable lives in **`js/data.js`** — plain text, no build step.
For each friend you can set: `name`, `nickname`, `initials`, `role`,
`tagline`, `bio`, `accent` / `accent2` (their glow colours), `tags`, `facts`,
`stats`, `timeline` and `gallery`.

Add a new friend by copying one block and changing the `id`.

## Add photos

Just drop image files into **`assets/photos/`** — no code changes needed:

| File | Shows up as |
|---|---|
| `arjun.jpg` | Arjun's avatar (grid + profile + prev/next) |
| `arjun-goa.jpg` | Arjun's gallery tile for the label "Goa 2021" |
| `rohan-hills.webp` | Rohan's gallery tile for the label "Hills" |

Rules:

* one avatar per friend, named exactly after the friend's `id`
* gallery tiles are named `<id>-<gallery-label>` (spaces become `-`)
* square images look best, 600×600 or larger
* if a photo is missing, the gradient + initials avatar is used automatically
* explicit paths still win: set `photo: 'assets/photos/arjun.jpg'` or a
  `galleryPhotos: [...]` array in `js/data.js`

## Handy bits

* **Random friend** buttons everywhere
* **Search** the roster by name, nickname or role; `Enter` opens the first hit
* **← / →** on a profile jumps to the previous / next crew member
* **Memories** page: anyone can upload photos/videos, ordered by the timeline
* page-transition curtain, ember canvas, reduced-motion support
* built by **Pandit** — the `( by Pandit )` line under the flame
