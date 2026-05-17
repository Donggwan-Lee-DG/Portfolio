# Donggwan Lee — Portfolio site

A static, hand-authored portfolio. **No build step.** Open in any browser,
deploy to anything that serves static files.

---

## Directory layout

```
.
├── index.html              # Home / hero
├── work.html               # Work index (rendered from data)
├── films.html              # Films index (YouTube embeds, lightbox)
├── writing.html            # Writing index (rendered from data)
├── about.html              # About
├── contact.html            # Contact
├── resume.html             # Résumé summary + PDF download
├── 404.html                # Not-found page
│
├── work/
│   └── sample.html         # Template for a single work detail page.
│                           # Duplicate + rename per entry (slug-based).
├── writing/
│   └── sample.html         # Template for a single essay / post.
│
├── assets/
│   ├── css/
│   │   ├── tokens.css      # Design tokens (color, type, space, motion)
│   │   ├── base.css        # Reset + typography + page scaffold
│   │   └── components.css  # Nav, footer, cards, grids, lightbox, etc.
│   ├── js/
│   │   └── site.js         # All behaviors + per-page renderers
│   ├── data/
│   │   ├── profile.json    # Name, bio, links, email, résumé path
│   │   ├── works.json      # Selected work entries
│   │   ├── films.json      # Film entries (YouTube IDs)
│   │   └── writing.json    # Essay / post entries
│   ├── images/             # Imagery (cover, work figures, etc.)
│   └── docs/
│       └── resume.pdf      # Replace with the real PDF
│
├── _partials.html          # Reference snippets (header + footer markup).
│                           # NOT loaded by any page — kept as a copy-paste
│                           # source-of-truth so the same chrome lives in
│                           # every page.
└── README.md
```

---

## How it works

- **Pages are plain HTML.** Every page links the three CSS files and the
  one JS file, and pastes the same `<header>` and `<footer>` markup.
  Editing nav links? Update each HTML file (or run a small find-replace).
- **Content lives in JSON.** `assets/data/*.json` is the source of truth
  for the listings on `work.html`, `films.html`, `writing.html`, and the
  homepage teasers. `site.js` fetches them at runtime and templates them
  into elements marked with `data-render="works"` etc.
- **Profile data is injected.** Anywhere on a page you can write
  `<span data-profile="email"></span>` or `<ul data-profile="links"></ul>`
  and `site.js` fills it from `profile.json`. Anchors marked
  `data-profile-href="email"` get their `href` populated too.

### Adding a new work entry

1. Append a new object to `assets/data/works.json`:
   ```json
   {
     "slug": "my-new-paper",
     "title": "My New Paper",
     "kind": "Research Paper",
     "year": "2026",
     "tags": ["Labor"],
     "summary": "One-line description.",
     "page": "work/my-new-paper.html"
   }
   ```
2. Copy `work/sample.html` → `work/my-new-paper.html` and edit the body.

### Adding a new film

Append to `assets/data/films.json`. The `id` field is the YouTube video
ID (the `v=` part of the URL):
```json
{
  "id": "ABC123xyz_0",
  "title": "Film Title",
  "kind": "Short Documentary",
  "year": "2026",
  "runtime": "8 min",
  "role": "Director",
  "description": "One-line description."
}
```
The thumbnail and embedded player are derived from the ID automatically.

### Adding a new essay

Append to `assets/data/writing.json`, then duplicate `writing/sample.html`
following the same pattern as work entries.

### Changing colors, type, or spacing

Edit `assets/css/tokens.css`. Every component reads from these variables;
nothing else should need to change. The accent color is a single token.

---

## Running locally

Because pages fetch JSON at runtime, **open via a local server**, not by
double-clicking the HTML file (the `file://` protocol blocks `fetch()`).

```bash
# Python 3
python3 -m http.server 8000

# Or Node
npx serve .
```

Then visit `http://localhost:8000`.

---

## Deploying to Vercel

1. Push this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Use the static settings:
   - Framework preset: **Other**
   - Build command: leave blank
   - Output directory: `.`
   - Install command: leave blank
4. Deploy and verify the production URL.

The included `vercel.json` enables clean URLs and long-lived caching for
static assets.

---

## Design system, briefly

- **Type.** Newsreader (display, serif) + Geist (UI, sans) + Geist Mono
  (metadata). All from Google Fonts; loaded in each page's `<head>`.
- **Color.** Warm off-white paper, ink black, a single rust accent.
  Defined in `tokens.css`; a dark-mode block is included but is
  **opt-in** — add `class="respect-os"` to `<html>` if desired.
- **Layout.** A max-width page container (`--max-w`) with generous
  outer padding; a recurring rail/body split (`--rail` × 1fr) gives
  the site its editorial rhythm.
- **Motion.** Light. Hover transitions on links, a small play-button
  scale, and a fade for the film lightbox. No scroll animation.

---

## Replace before launch

- `assets/data/profile.json` — replace email, LinkedIn, GitHub, YouTube,
  location, education, and availability with real values.
- `assets/data/works.json`, `films.json`, `writing.json` — current entries
  are recruiter-oriented placeholders; replace with real projects.
- `assets/docs/resume.pdf` — placeholder PDF; drop the real PDF here with
  the same filename.
- `assets/images/` — favicon is included; add headshot, project screenshots,
  film stills, and any cover imagery referenced by detail pages.
- `<title>` and `<meta description>` on each page — review and tighten.
