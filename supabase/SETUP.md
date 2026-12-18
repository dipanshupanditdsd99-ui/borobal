# Make uploads work on the live site (Supabase — free)

GitHub Pages only serves static files, so it can't run the upload API.
**Supabase** is a free backend that accepts uploads from anyone with the link.

Total time: about 5 minutes. Do it once — after that, uploads work from
anywhere in the world, including the live GitHub Pages site.

---

## Step 1 — create the project

1. Go to **https://supabase.com** → **Start your project**
2. Sign in with GitHub (same account, one click)
3. **Organization** → give it any name (e.g. `borobal`)
4. **Project name** → `borobal`
5. **Database password** → invent one, write it down, click **Create new project**
6. Wait ~1 minute while it spins up

## Step 2 — run the schema

1. In the Supabase dashboard open **SQL Editor** → **New query**
2. Open the file `supabase/schema.sql` from this repo, copy all of it
3. Paste it into the editor and click **Run**

You should see `Success. No rows returned`. That created the table, the
security policies, and the public `memories` bucket.

## Step 3 — copy your two keys

1. Left sidebar → **Project Settings** (gear at the bottom) → **API**
2. Copy these two:

   | Where | What |
   |---|---|
   | **Project URL** | `https://xxxxxxxxxxxx.supabase.co` |
   | **anon** **public** key | the long `eyJ...` string |

   > Use the **anon / public** key. Never the `service_role` key — that one is
   > the master key and must never go into a website.

## Step 4 — paste them into the site

Open `js/backend.config.js` and fill in:

```js
supabase: {
  url: 'https://xxxxxxxxxxxx.supabase.co',
  anonKey: 'eyJhbGciOi...your-anon-public-key...',
  bucket: 'memories'
}
```

Save, then publish:

```bash
git add js/backend.config.js
git commit -m "connect Supabase for live uploads"
git push
```

## Step 5 — test it

Open **https://dipanshupanditdsd99-ui.github.io/borobal/memories.html**,
drop in a photo, hit upload. It should appear in ~2 seconds.

---

## How it works

```
visitor's browser  ──uploads file──►  Supabase Storage  (bucket: memories)
                     └─writes row──►  Supabase table    (public.memories)
                                          │
GitHub Pages (static site)  ──reads list─►┘  GET /rest/v1/memories
```

The `anon` key is safe to publish — every action it can perform is already
allowed by the policies in `schema.sql`. It can only add rows and add files;
it cannot delete, edit other people's data, or reach any other table.

## Notes

- **Free tier limits:** 1 GB storage, 50 MB per file. Plenty for a friends'
  crew wall.
- **Abuse:** anyone with the link can upload. The policy set here is
  deliberately open because that's the brief. To lock it down later, change
  the two `for insert` policies to `to authenticated` — then only signed-in
  users can add memories.
- **Old memories:** the wall automatically merges what's in the repo's
  `data/media.json` with what's in Supabase, so nothing disappears.
- **Local server still works** — `npm start` takes priority over Supabase, so
  you can still upload from your own machine without the internet.
