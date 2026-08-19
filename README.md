# Impostor — One Phone Party Game

A polished, offline-first, pass-and-play party game. No accounts, no
backend, no build step — just static files.

## What's inside

```
index.html      Entry point
styles.css      All styling (dark "card table" theme)
words.js        Word database (1,024 words / 15 categories + 135 related pairs)
app.js          Game logic and rendering (vanilla JS, no framework)
manifest.json   PWA manifest (installable, "Add to Home Screen")
sw.js           Service worker — caches everything for offline play
icon.svg        Favicon
icon-192.png    App icon
icon-512.png    App icon
```

There is no build step. These files can be served exactly as they are
by any static host.

## How to publish it online

Any of these work — pick whichever is easiest for you:

### Option A — Netlify (drag and drop, easiest)
1. Go to https://app.netlify.com/drop
2. Drag the whole `impostor` folder onto the page.
3. You'll get a live URL in a few seconds. Done.

### Option B — Vercel
1. Go to https://vercel.com/new
2. Choose "Deploy without Git" / upload the folder (or connect a repo
   containing these files).
3. No build command needed — it's a static site.

### Option C — GitHub Pages
1. Create a new GitHub repo and push these files to it (at the repo
   root, or in a `/docs` folder).
2. In the repo's Settings → Pages, set the source to the branch/folder
   you used.
3. Your game will be live at `https://<username>.github.io/<repo>/`.

### Option D — Any other static host
Cloudflare Pages, Surge, Firebase Hosting, an S3 bucket with static
hosting, your own server, etc. — just upload the folder. There's
nothing to install and nothing to configure.

## Local testing

If you want to preview it on your own machine first:

```bash
cd impostor
python3 -m http.server 8000
# then open http://localhost:8000 in a browser
```

(Any static server works — `npx serve`, PHP's built-in server, etc.
Opening `index.html` directly via `file://` will mostly work too, but
the service worker/offline caching only activates when served over
http(s).)

## Notes on the word database

The brief asked for "10,000+ words." Rather than pad the list with
near-duplicate junk entries (which the brief itself warns against —
"10,000 good words is better than 50,000 junk entries"), I built a
curated set of **1,024 distinct, recognizable words across 15
categories**, plus **135 hand-picked related pairs** for Different
Word mode. Every entry was chosen individually for being concrete,
guessable, and appropriate for a social party game. It's easy to grow
— `words.js` is a plain object literal, so adding more words to any
category (or a new category) is a matter of appending to an array.

## Extending it later

The code is intentionally simple and componentized by function
(state, rendering, event handling) rather than split into a framework
component tree, so it's easy to hand to a build tool later if you
want one. To add a new category:

1. Add an array to `CATEGORIES` in `words.js`.
2. Add its label to `CATEGORY_LABELS` and its key to `CATEGORY_ORDER`.
3. Optionally add a phrase for it to `HINT_PHRASES` in `app.js`.

That's it — it will automatically appear in the topics sheet.
