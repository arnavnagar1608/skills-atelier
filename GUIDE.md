# Skills Atelier — Complete Owner & Customization Guide

Everything in this storefront is driven by typed configuration files under `src/config/` and modular skill files under `src/data/skills/`. You do **not** need to hunt through React components to change copy, prices, links, icons, About Me details, or the visiting-card footer.

Design artifacts created for this project:
- **FigJam Architecture & User Flows**: https://www.figma.com/board/tUQ5MwcaMu1m18cxTORM1l
- **Figma Design System & UI Screens**: https://www.figma.com/design/6C4cDmjHWl7B0evLvQ5SRz

---

## 1. Folder Structure Map

```
skills-atelier/
├── GUIDE.md                         # This owner handbook
├── index.html                       # Google Fonts (Poppins) & page metadata
├── public/_redirects                # SPA route fallback for Netlify / Cloudflare Pages
├── server-examples/                 # Optional Stripe & Razorpay serverless starters
├── vercel.json                      # SPA route fallback for Vercel
└── src/
    ├── config/
    │   ├── site.config.ts           # Brand name, navigation, hero copy, currency, catalog & workflow copy
    │   ├── icons.config.ts          # ALL SVG icon slots (paste raw <svg> markup here)
    │   ├── media.config.ts          # Reserved image & 3D stage slots (hero, about, skill preview)
    │   ├── socials.config.ts        # Discord, GitHub, Instagram, YouTube, X, etc.
    │   ├── about.config.ts          # Entire About Me narrative, specs table, principles
    │   ├── footer.config.ts         # Visiting-card footer (front + back + colophon)
    │   ├── payment.config.ts        # Payment provider labels, custom endpoint, notices
    │   └── theme.config.ts          # Color palette preset selector (6 built-in themes)
    ├── data/skills/
    │   ├── _template.skill.ts       # Copy this file to create a new skill
    │   ├── index.ts                 # Master list of published skills (add/remove/reorder here)
    │   └── *.skill.ts               # Individual AI skill pages (/skills/<slug>)
    ├── components/
    │   ├── SvgSlot.tsx              # Renders your SVG or clean placeholder box
    │   ├── MediaSlot.tsx            # Renders image, 3D iframe, Three.js mount, or placeholder stage
    │   ├── SkillCard.tsx            # Card linking to full /skills/<slug> webpage
    │   ├── VisitingCardFooter.tsx   # Interactive front/back visiting-card footer
    │   ├── Header.tsx               # Responsive desktop + mobile drawer header
    │   ├── CopyButton.tsx           # Clipboard copy with live confirmation
    │   └── PriceBadge.tsx           # Free / Paid pill badge
    ├── pages/
    │   ├── HomePage.tsx             # Landing page (Hero, Filterable Skills Index, Workflow, About Me)
    │   ├── SkillDetailPage.tsx      # Dedicated full webpage per skill (/skills/:slug)
    │   ├── CheckoutSuccessPage.tsx  # Post-payment redirect page (/checkout/success)
    │   └── NotFoundPage.tsx         # Clean fallback for unknown routes
    └── styles/
        ├── tokens.css               # All colors (OKLCH + hex fallback), fonts, spacing, radii
        ├── surfaces.css             # Base typography, accessible focus rings, paper grain, reduced motion
        └── layout.css               # Responsive grids, component layouts, visiting-card flip styles
```

---

## 2. How to Run Locally & Build

From `c:\Desktop\New folder\skills-atelier`:

```powershell
# Using the portable Node.js already inside c:\Desktop\New folder\.tools:
$env:Path = "c:\Desktop\New folder\.tools\node-v24.22.3-win-x64;" + $env:Path

npm install          # Only needed once
npm run dev          # Starts local dev server (http://127.0.0.1:5173)
npm run typecheck    # Verifies all TypeScript config/skill files have zero missing fields
npm run build        # Outputs production static bundle into dist/
```

---

## 3. How to Add, Edit, or Remove AI Skills (Zero Hardcode)

Every skill automatically gets:
1. A card in the **Skills Index** on the home page (with category & price filtering).
2. Its own dedicated **full webpage** at `/skills/<your-slug>` (not a modal popup).

### Step-by-step: Adding a new skill
1. Duplicate `src/data/skills/_template.skill.ts` and rename it, for example:
   `src/data/skills/prompt-debugger.skill.ts`
2. Change the exported variable name (e.g., `export const promptDebuggerSkill: SkillItem = { ... }`).
3. Fill out its fields:
   - `slug`: URL path (`/skills/prompt-debugger`). Must be unique, lowercase, hyphenated.
   - `price`: Set `0` for **FREE**, or any number (`9`, `29`, `99`, etc.) for a paid tier.
   - `priceLabelOverride`: Optional string if you want custom wording like `"PWYW $0+"` or `"Early Bird $19"`.
   - `iconSlot`: Pick any key from `src/config/icons.config.ts` (or create a new slot key).
   - `overview`, `whatItSolves`, `prerequisites`, `includedFiles`, `installSteps`, `promptExamples`, `changelog`: All rendered cleanly on the skill's own page.
   - `skillMarkdownDownload`: For free skills, paste your actual `SKILL.md` text here so visitors can click **Download SKILL.md Free** or **Copy SKILL.md Markdown** directly.
4. Open `src/data/skills/index.ts`, import your new file, and add it to `skillsCatalog`:
   ```ts
   import { promptDebuggerSkill } from './prompt-debugger.skill';

   export const skillsCatalog: SkillItem[] = [
     boundaryAuditorSkill,
     editorialDesignPackSkill,
     releaseGatekeeperSkill,
     researchDossierSkill,
     promptDebuggerSkill,
   ];
   ```
5. Run `npm run typecheck` to confirm every required property is valid.

### Removing or hiding a skill
Open `src/data/skills/index.ts` and remove or comment out that skill from `skillsCatalog`. Its card disappears from the catalog immediately.

---

## 4. How to Edit Everything Else Manually

| What you want to change | File to edit |
|---|---|
| Brand name, top nav links, currency (`$` / `₹` / `€`), Hero headline, Workflow, Loading screen (`minDurationMs`, `backendHealthUrl`), 404/Error screens | `src/config/site.config.ts` (error artwork: `public/images/error-state.png`) |
| Discord, GitHub, Instagram, YouTube, X links & handles | `src/config/socials.config.ts` |
| About Us headline, story paragraphs, profile specs, working principles | `src/config/about.config.ts` (desktop/mobile images in `src/config/media.config.ts`) |
| Visiting-Card Footer (Front name/title/email/location, Back services & CTA, copyright) | `src/config/footer.config.ts` |
| Color palette preset (`cobalt-studio`, `jade-ivory`, `noir-crimson`, `graphite-amber`, `midnight-cyan`) | `src/config/theme.config.ts` |
| Custom colors, fonts, spacing, border radii | `src/styles/tokens.css` |

---

## 5. SVG Icon Slots (`src/config/icons.config.ts`)

There are **zero emojis** anywhere in the site. Every icon position uses `<SvgSlot name="..." />` backed by `src/config/icons.config.ts`.

### How to plug in your SVGs
Open `src/config/icons.config.ts` and paste your `<svg ...>...</svg>` string into the `svg` field of any slot.
Tip: Use `stroke="currentColor"` or `fill="currentColor"` inside your `<svg>` so the icon adapts cleanly to buttons, cards, and the dark visiting-card footer.

### Complete Slot Inventory

| Slot Key | Recommended Size | Used In |
|---|---|---|
| `brand-mark` | `28x28` (and `32x32` on card) | Header brand lockup & Visiting Card top-right monogram |
| `arrow-right` | `16x16` | Hero primary button, skill card CTA, visiting card back CTA |
| `arrow-left` | `16x16` | Skill detail breadcrumb (`Back to Skills Index`), 404 button |
| `copy` | `16x16` | Code block copy, prompt copy, visiting card email copy |
| `check` | `16x16` | Copied confirmation state & "What this skill solves" list |
| `search` | `18x18` | Skills Index search input |
| `filter` | `16x16` | Skills Index category bar |
| `download` | `18x18` | Free skill download button on `/skills/:slug` |
| `external-link` | `16x16` | Paid checkout CTA & About social card arrows |
| `flip-card` | `16x16` | Visiting-card footer "Flip to Back of Card" button |
| `menu` | `20x20` | Mobile header menu button |
| `close` | `20x20` | Mobile navigation drawer close button |
| `social-discord` | `20x20` | About Me social links & Visiting Card footer |
| `social-github` | `20x20` | Header, About Me, & Visiting Card footer |
| `social-instagram` | `20x20` | About Me social links & Visiting Card footer |
| `social-youtube` | `20x20` | About Me social links & Visiting Card footer |
| `social-x` | `20x20` | Optional X/Twitter slot when enabled in `socials.config.ts` |
| `social-email` | `20x20` | Optional direct email icon slot |
| `skill-architecture` | `24x24` | Skill cards & detail page emblem |
| `skill-design` | `24x24` | Skill cards & detail page emblem |
| `skill-automation` | `24x24` | Skill cards & detail page emblem |
| `skill-research` | `24x24` | Skill cards & detail page emblem |
| `skill-custom-a` | `24x24` | Extra reserved slot for new skills |
| `skill-custom-b` | `24x24` | Extra reserved slot for new skills |

---

## 6. How to Add Images or 3D Elements Later (`MediaSlot`)

Three stage slots are pre-built in `src/config/media.config.ts` (`hero-stage`, `about-portrait`, `skill-preview-default`):

1. **To display an image**:
   Put your file inside `public/images/hero.jpg`, then in `src/config/media.config.ts` change:
   ```ts
   mode: 'image',
   imageSrc: '/images/hero.jpg',
   imageAlt: 'Clear description of the image',
   ```
2. **To embed a Spline or hosted 3D viewer**:
   ```ts
   mode: 'iframe-3d',
   embedUrl: 'https://my.spline.design/your-scene-id/',
   ```
3. **To render native Three.js / React Three Fiber (`@react-three/fiber`)**:
   Install `three` + `@react-three/fiber`, register your `<Canvas>` component inside `custom3DScenes` in `src/components/MediaSlot.tsx`, and set `mode: 'three-custom'` + `customSceneKey` in `src/config/media.config.ts`.

---

## 7. Integrating a Real Payment Gateway (Any Price)

This frontend supports pricing any skill at `$0` (free) or any custom amount (`$9`, `$24`, `$49`, etc.). Because static frontend sites do not hold secret API keys safely, pick **one** of these two production architectures:

### Option A — Zero-Backend Payment Links (Fastest, Recommended to Start)
Works seamlessly with static hosting (Vercel, Netlify, Cloudflare Pages) and zero backend code:
1. **Stripe Payment Links** (global cards/Apple Pay/UPI), **Lemon Squeezy** (handles global VAT/sales tax automatically + hosts your `.zip` download automatically!), **Razorpay Payment Pages/Links** (great for India UPI/cards), or **Gumroad**.
2. Create a product for your skill at whatever price you choose, and upload the skill `.zip` / delivery redirect inside that gateway's post-purchase screen.
3. Copy the checkout link and paste it into that skill's file (`src/data/skills/your-skill.skill.ts`):
   ```ts
   payment: {
     mode: 'external-link',
     provider: 'lemonsqueezy', // or 'stripe' | 'razorpay' | 'gumroad'
     checkoutUrl: 'https://your-store.lemonsqueezy.com/buy/xxxxxxxx',
     buttonLabel: 'Unlock Pack ($24)',
   },
   ```
   When a visitor clicks the button on `/skills/<slug>`, they go straight to your verified checkout page, and the gateway handles payment + file delivery automatically.

### Option B — Custom Serverless Checkout + Protected File Delivery
If you want buyers to stay on your own domain and receive time-limited signed file downloads:
1. Ready-to-adapt serverless endpoint starters are included right in `server-examples/`:
   - `server-examples/stripe-checkout.ts` (Stripe Checkout Session handler)
   - `server-examples/razorpay-checkout.ts` (Razorpay INR / UPI Payment Link handler)
2. Deploy either handler as a Cloudflare Worker, Vercel Function, or Netlify Function with your secret key (`STRIPE_SECRET_KEY` or `RAZORPAY_KEY_SECRET` — **never** place secret keys in `src/` frontend code).
3. Point your gateway's success redirect to `/checkout/success?skill=<slug>` (already built at `src/pages/CheckoutSuccessPage.tsx`).
4. In any paid skill file (`src/data/skills/*.skill.ts`), set `payment.mode = 'custom-checkout'` — `src/pages/SkillDetailPage.tsx` automatically POSTs `{ slug }` to `paymentConfig.customCheckoutEndpoint` with loading & error states built in.

---

## 8. Deploying Publicly

1. Run `npm run build`. This creates the optimized `dist/` folder.
2. Push this folder (`skills-atelier/`) to GitHub and connect it to **Vercel**, **Netlify**, or **Cloudflare Pages**:
   - Build command: `npm run build`
   - Output directory: `dist`
   - SPA routing (`vercel.json` and `public/_redirects`) is already included so `/skills/:slug` links work directly on refresh and when shared publicly.
