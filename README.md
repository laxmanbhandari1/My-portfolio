# Laxman Bhandari — Portfolio (Next.js)

Existing portfolio with a new handwritten introduction, physical-paper journal
and blog, an interactive contact cast, and the Nepal-to-London illustrated footer.
The original homepage hero, navigation, projects, skills, portfolio content,
and floating chat/API integration are preserved.

## Run the project

Use Node.js 18.17 or newer (Node.js 20 LTS is recommended for this project's
existing Next.js version). Extract the ZIP, then open the project directory:

```bash
npm ci
npm run dev
```

Open http://localhost:3000. For production:

```bash
npm run build
npm start
```

The archive intentionally excludes `node_modules`, `.next`, and Git history.
Dependencies are restored using the existing package lock. Keep your own Git
repository and deployment settings; copy these source files into it if desired.

## Updated experiences

- **Intro:** `src/components/Landing.jsx` — the previously designed SVG
  signature draws itself in a slower, legible single-pen sequence, then automatically fades into the existing hero.
  Skip intro / Escape bypasses it.
- **Journal:** About → See full story. `StoryModal.jsx` opens the original essay
  inside a notebook. Prev/next, arrow keys, and touch swipe turn the pages.
- **Blog:** `Blog.jsx` displays the existing posts in the same book; article
  links stay unchanged. The screenshots already supplied under `public1` are
  copied to `public/projects`.
- **Page engine:** `ui/PageTurnBook.jsx` models a double-sided, 21-strip flexible
  paper leaf with perspective and shadows. It becomes single-page below 680px
  of reader width and switches instantly for reduced-motion users. The leaf has an original paper-rustle sound and accessible sound toggle.
- **Contact:** `Contact.jsx` and `ui/PeekingCharacters.jsx`. Four characters
  independently track the pointer, look toward the active form while typing,
  blink, react to clicks/taps and respond to send/error states. No form text is
  exposed to the characters.
- **Footer:** `HeritageFooter.jsx`, `ui/HeritageVectors.jsx`, and
  `src/lib/heritageClock.js`. The full illustrated landscape is a background
  layer behind the actual footer content. It appears directly after Contact.
  The water, waterfall, London Eye and high-contrast clock are the only
  animated artwork. The animation stops offscreen or in a hidden tab. All
  cloud/rain/flood canvases and their update loop have been removed.
- **Sound:** `src/lib/siteAudio.js` creates original paper rustle and single
  bronze-bell strikes using Web Audio. After a user interaction unlocks
  browser audio, the clock rings once per hour with the correct 1–12 strikes,
  based on London local time. No sound plays on initial load; the reader and
  footer share a persistent mute toggle. Browser audio policies and background
  throttling still apply.
- **Styles:** `src/app/experience-refresh.css` is loaded after the original
  stylesheet. Edit its scoped rules to customize the new sections.

## Backend integration (unchanged)

The contact form and floating chat continue to call their existing endpoints
through `src/lib/api.js`. Configure `NEXT_PUBLIC_API_URL` as documented in
`.env.local.example` when a backend is available. No new AI service, database,
or contact-message storage has been added. The existing offline chat fallback
is preserved; contact submission reports failure if its backend is unavailable.

## Existing content

Edit `src/lib/data.js` to change the text, posts and links. The AlgoFlow
placeholder remains unchanged because no real project details were supplied.
Verify the blog URLs and LinkedIn link before deployment.

## Validation

The production Next.js build, static prerender, source parser and CSS parser
were checked in the working environment. Full interactive browser/device
testing is still recommended before replacing the live deployment.

The London clock boundary/DST smoke test can be repeated with:
```bash
node tests/refined-clock-smoke.cjs
```
