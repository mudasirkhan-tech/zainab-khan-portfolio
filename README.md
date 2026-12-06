# Zainab Khan - AI Student & Developer portfolio

Next.js 15, React 19, Tailwind CSS v4, TypeScript. Theme: tea-pink, beige and mocha (light pages with a dark mocha Skills band and footer).

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

`/home?intro=1` plays the opening again (it normally plays once per browser session).

## The opening (first visit)

1. Dark background with soft light ribbons.
2. The ZK monogram with its orbit, orbiting dots, a sparkle and circuit lines.
3. ZAINAB KHAN, then AI ENGINEER.
4. Thousands of small blocks gather from the whole screen and build the hero picture, then the hero text comes in.
5. In About, the portrait is built from blocks the first time it scrolls into view.

The first paint is dark (a small script in `layout.tsx` sets `data-intro="run"` before the page paints). Skip button and the Esc key end it at once. It is skipped for reduced motion.

## What to fill in (the site shows only real information)

Open `src/config/site.ts`:

- `resumePath`: put the CV at `public/resume/Zainab-Khan-CV.pdf`, then set `"/resume/Zainab-Khan-CV.pdf"`. Until then the button says "CV coming soon".
- `socialLinks`: set the `href` of LinkedIn, Fiverr, Upwork, Instagram, Email, WhatsApp. Links that are `null` are hidden automatically.
- `src/data/projects.ts`: add the GitHub and live demo links for NexaCare, and the description, technologies and demo for XANIX Cosmetics.
- `src/data/journey.ts`: add dates if wanted.

Nothing here is invented: no fake statistics, reviews or experience.

## Contact form

The form posts to `/api/contact` and stores messages in Firestore (Zainab's own Firebase project).

1. Copy `.env.example` to `.env.local`.
2. Fill `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` from her Firebase service-account key.
3. Never commit `.env.local` or the service-account JSON (both are in `.gitignore`).

Without these values the form answers politely that it is not available.

## Checks

```bash
npm run typecheck
npm run lint
npm test
```


## Design (cream / beige / taupe)
- Light cream theme with satin taupe accents, glass panels and silk ribbons. No gold.
- Intro: particles gather into the ZK logo, ZAINAB KHAN, AI ENGINEER, then particles build the hero photo. "Skip intro" and Esc work; "Watch Intro" in the hero replays it.
- Project screenshots: put a real image in `public/images/projects/` and set `screenshot` in `src/data/projects.ts`. Until then a labelled placeholder shows.
- Contact form (name, email, subject, message) stores messages in your own Firestore project: copy `.env.example` to `.env.local` and fill it in.
- Not verified here: `next build`, `tsc`, lint and tests could not be run in the build environment. Run `npm install && npm run build` on your PC.

## Scenes (v3)
Robot, AI chip, platforms, envelope and orbiting tiles are built with SVG, CSS 3D and one small requestAnimationFrame loop (`src/components/scene/`). Three.js was not used (it could not be installed in the build environment). Project laptops show a labelled "Concept preview" until you set a real `screenshot` in `src/data/projects.ts`.

## Contact form: email + Firestore (setup)
Visitor message -> saved in Firestore (document id = one random id per submission) -> emailed to Zainab through Resend. "Message sent" is shown only after Resend accepted the email. A failed email is recorded (`emailStatus: "failed"`); retrying the same submission never creates a second document or a second email.

Environment variables (local `.env.local`, and Vercel > Project > Settings > Environment Variables, then Redeploy):
`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` (Zainab's own Firebase project), `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, optional `CONTACT_SEND_CONFIRMATION=true`, `IP_HASH_SALT`.
The old error "The contact form is not available right now" means the Firebase variables are missing or invalid on the server. The Vercel function log names the missing variables (never their values).

## Extra websites in Featured Projects
Seven websites (LUGZ, Porter & York, ShopCart, OSW, ThreadSphere LLC, Ferron Immigration, MG Directory) are in `src/data/projects.ts` with `confirmed: false`, so they are hidden. Change a site to `confirmed: true` only if Zainab built it or worked on it. Add a real screenshot path in `screenshot` for each card.

## Project screenshots
All 10 projects are visible. The seven extra websites expect `public/images/projects/<id>.jpg` (lugz, porter-york, shopcart, osw, threadsphere, ferron, mg-directory). Until a file exists the card shows the labelled "Concept preview". Create them automatically on your PC: `npm i -D playwright && npx playwright install chromium && npm run screenshots`.

## Windows install, checks and deployment (PowerShell 5.1)

```powershell
cd D:\projects\classmate\zainab-portfolio
node -v                      # needs Node 20.9 or newer
npm install                  # creates package-lock.json (commit it)
npm audit
npm audit --omit=dev
npm run typecheck
npm run lint
npm test
npm run build
npm run dev                  # http://localhost:3000
```

Copy `.env.example` to `.env.local` and fill in your own values (never commit it).
Deploy on Vercel: import the repo, add the same variables under Settings > Environment Variables
(Firebase + Resend), then deploy. See `SECURITY-FIX-REPORT.md` for what changed in the dependencies
and what still has to be verified on your computer.
