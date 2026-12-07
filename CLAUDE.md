# Budapest Labs

## What this is

Landing page for Budapest Labs: a software and AI studio for Hungarian businesses. Services: Claude integrations (connecting invoicing, webshop, CRM to the AI assistant), custom business software, automation and AI agents, websites and webshops, AI training, AI assessment. Quote-based, no prices on the page. Single-page marketing site, trilingual (Hungarian default, English and German toggles).

## Commands

- `bun run dev` — start dev server
- `bun run build` — production build (always run after changes to verify; also runs the message sync check)
- `bun run lint` — ESLint (flat config in `eslint.config.mjs`) + message sync check
- `bun run check:messages` — verify en/hu/de message files have identical keys
- `bun run generate:legal-pdfs` — regenerate privacy/terms/imprint PDFs from message files

## Tech stack

- Next.js 16 (App Router, Turbopack), React 19, TypeScript
- Tailwind CSS v4 (uses `@import "tailwindcss"`, `@theme inline`, `@custom-variant` — NOT v3 syntax)
- `components/landing/feature-card.tsx`: the pastel card shared by Szolgáltatások and the AI examples (pass `inButton` when it's inside a button).
- ShadCN-style UI primitives in `src/components/ui/` (button, input, textarea, label, badge, flow-line)
- Framer Motion for scroll animations
- next-intl for i18n (HU/EN/DE; Hungarian is always the default at `/`, browser-language detection is off in `routing.ts`); pages are statically rendered via `generateStaticParams` + `setRequestLocale` — every page component must call `setRequestLocale(locale)` before using translations
- next-themes for dark/light mode (class-based toggling on `<html>`)
- Inter is the only font, self-hosted via `next/font` (`--font-inter` → `--font-sans` in `globals.css`) — do not add a Google Fonts `<link>` or a second typeface
- Bun as package manager

## Important conventions

### Tailwind v4
- Do NOT use `@apply` with custom utility classes that reference each other — Tailwind v4 doesn't support this
- Theme uses `@theme inline` block, not `tailwind.config.js`

### Translations
- All user-facing text lives in `src/messages/en.json`, `src/messages/hu.json`, and `src/messages/de.json`
- Components use `useTranslations("sectionName")` from next-intl
- All three files must stay in sync — same keys, same structure (`bun run check:messages` enforces this; it also runs as part of `build` and `lint`)
- **No tech jargon in translations.** The target audience is business owners, not developers. Say "secure hosting" not "Vercel + SSL + CDN", "connect" not "API" or "MCP". Name only Claude as the AI (never "Claude and/or ChatGPT"). Other product names customers already know are fine in moderation: the systems we connect (Billingo, Számlázz.hu, Shoprenter, UNAS, Shopify, MiniCRM, Slack, ...).
- **Tone: brief, human, upfront.** Short sentences, no filler, no numbered mega-lists. Copy should read like a person wrote it, not a template.
- **No em-dashes or en-dashes anywhere in user-facing copy** (messages, titles, meta descriptions). Use periods, commas, or colons; plain hyphens for ranges (1-2 days). 

### Design system
- **Dark/light mode** via `next-themes` with class strategy (`<html class="dark">`)
  - Default theme: light. Toggle in navbar (Sun/Moon icon) next to language switcher.
  - `globals.css` has `:root` (light) and `.dark` (dark) CSS variable blocks
  - Other theme-dependent CSS (selection) scoped by `.dark` / `:root:not(.dark)`
- **Palette** (earthy, approachable, premium): light mode is linen (`oklch(0.968 0.013 80)`) with espresso ink; dark mode is espresso night (`oklch(0.165 0.012 50)`, darkened Dec 2026 at the user's request). Buttons and text stay ink/linen.
- **Earth tones**: `clay`, `ochre`, `olive`, `moss`, `sand`, `stone` tokens (deep muted versions in dark mode) for card tints, icon tiles, step cards. `brand` (terracotta, light `oklch(0.5 0.13 40)`: darkened from 0.57 so small text passes WCAG AA on linen and sand) leads, `brand-2` (olive) supports: eyebrows, highlighter, flow lines, focus rings, CTA arrow discs.
- **Type**: Inter only. Each h1/h2 can carry one `<em>` phrase in the message files (rendered with `t.rich(key, rich)` from `section-header.tsx`): upright, terracotta in h2, ochre highlighter in the hero h1.
- **Contrast and focus**: every text colour passes WCAG AA (4.5:1) in both themes: don't put small text below `text-foreground/70` on the pastels, and use `text-destructive` for errors (not `text-red-*`). `--ring` is solid and `:focus-visible` has a global 2px outline in `globals.css`: don't hide it with `outline-none` unless a ring replaces it.
- **Glass**: `glass` utility (paper-like frosted panel) for the diagram card. The scrolled navbar pill is `bg-background/50` + `backdrop-blur-lg` + border (the original look; keep it).
- **Animations** (each a different technique, all respect reduced motion; ask before adding more):
  - `motion-primitives/contours.tsx`: topographic contour lines that draw in and turn very slowly (hero with ochre sun, AI panel, contact). In-view is watched on the whole SVG (rings cropped by a section's overflow-hidden never "intersect" on their own, which left them undrawn on phones). The SVG has `overflow="visible"`: the outer rings wobble past the viewBox, and clipping them showed a straight cut while the hero rings scroll.
  - Hero (Dec 2026): text left-aligned (off centre); the original contour rings (as before Dec 2026: `Contours sun` with 11 rings in the top right corner, `rings={8}` bottom left; a denser 20/12-ring version and a centred cluster were tried and rejected), with scroll parallax and a soft fade at the bottom. Tried and rejected for this spot: the live chat card, a framed 3D dunes card ("like a phone"), full-bleed 3D raymarched dunes (too laggy), drifting sand grains, a sun with horizon lines, slow WebGL silk, and a shader topographic map. Headline words rise from a mask; the `<em>` phrase gets an ochre highlighter sweep.
  - `motion-primitives/roll-text.tsx`: text roll on hover for CTAs (needs `group/roll` on the button); CTA arrow disc turns -45°.
  - Section titles slide up from a mask (in-view is observed on the mask wrapper, not the clipped title) with a drawn eyebrow line.
  - Services: sand curtain wipes up to uncover each card; on hover (minimal: cards aren't clickable, so no lift and no colour change) icons stay still, and only a short accent line in the card's own colour grows under the title (never terracotta); the AI automation cards use the same `FeatureCard` but are clickable: hover = small lift + peek turn, click = flip.
  - AI diagram: `ui/flow-line.tsx` lines draw in once, then a soft gradient pulse and a data dot travel along each (staggered); the hub ripples slowly. The dot stays at opacity 0 until its SMIL animation is started from JS after the line draws, otherwise it flashes at the SVG origin.
  - Process: plain 4-card grid, cards just rise in. Keep it simple: no progress lines, no sticky/scroll-linked stacking (both were removed on request).
  - Navbar: reading-progress line, underline-draw hover links.
  - Building (stealth deck): frosted glass cards over four static warm orbs (radial gradients in terracotta, ochre, olive, clay). No `backdrop-filter` on the cards and no animated or filter-blurred orbs: re-blurring moving content every frame made the section and the navbar flicker, and so did a turning rim and drifting sheen (they repaint the cards every frame): only transform/opacity animations here; each card has a static glass rim (`holo-rim` in `globals.css`: a bright top-left edge fading to faint terracotta bottom-right, the same on both cards; a multicolour conic rim looked patchy once it stopped turning), a static soft warm sheen (`holo-sheen`) and a faint, wide light sweep every 11s (a brighter, narrower sweep was too strong: keep it glassy). The small diamond before each name (Redhorse `--brand` terracotta, Wrath `--foreground` ink, so both follow the palette and flip with the theme: dark on linen, light at night; set via `--diamond`, animated by `diamond-pulse` in `globals.css`; custom reds were tried and rejected as off-palette) glows, swells very slightly and fades (a stronger pulse was too much) on a slow 2.8s loop. A neon rainbow version was tried and rejected as off-palette: keep the shine in the earth tones. A hover spread (cards drifting apart) was tried and removed.
  - Easter eggs (`pixel-claude.tsx`: `PixelCritter`, `PixelBubble`): a pixel Claude critter peeking over the AI examples panel when the last example is reached (no bubble: the "Mind a nyolcat én csinálom" bubble was removed at the user's request), one peeking over the hero "Időpontot foglalok" button on hover (no bubble, mouse only), and one standing in for "Claude" in the footer line "Made with ❤️, ☕️ and <critter> in Budapest" (hover: `footer.easterEgg`, informal "hagyd"). The hub keeps the Sparkles star (critter there was tried and rejected), and no critter on the progress line. Bubbles near screen edges must be right-anchored: hidden bubbles still widen the page on phones. It resembles Anthropic's Claude Code mascot: check Partner Hub brand rules after acceptance.
- **Hungarian copy**: abbreviation compounds take a hyphen (AI-asszisztens, AI-integráció, AI-ügynök, AI-oktatás, Claude-integráció, Claude-workshop). Short headings (card, step, promise titles, eyebrows) go through `keepHyphens()` from `lib/utils.ts` so they never wrap after "AI-"; headings use `text-balance`, paragraphs `text-pretty`. "Claude" takes no article in Hungarian copy ("összekötjük Claude-ot", "Claude-dal", not "a Claude-ot"). Speak to the real KKV concerns: data safety, mistakes (show sources, human approval), job fears, "start small with an assessment". Formal "Ön".
- **Hover-only effects** use the `can-hover` variant (`@custom-variant` in `globals.css`: hover + fine pointer). Always give touch screens a visible fallback. When screenshot-testing touch with Playwright, take the screenshot via CDP `Page.captureScreenshot`: element screenshots reset emulated hover/pointer media.
- **Voice agent** (`ai.automations.items.voice`): built on ElevenLabs Agents, named in the tools chips (ElevenLabs, Claude, Twilio, Google Naptár). Verified Oct 2026 in ElevenLabs docs: Hungarian supported by Flash v2.5 and Eleven v3 (not Multilingual v2); Claude selectable as the agent LLM; native Twilio + SIP trunking. Some LLMs are unavailable with EU data residency, so check before promising EU-only hosting for voice.
- **Tool names** (tech badges in the AI examples, researched Nov 2026): name only real mechanisms. Official Claude connectors (MCP): Gmail, Google Drive, Google Calendar, Microsoft 365, Slack, HubSpot, Canva, Google Sheets via Workspace. Claude features: Agent Skills (SKILL.md folders), Cowork scheduled tasks (Pro+), Agent SDK, Claude API. Shopify: Storefront MCP (catalog/cart/policies; order status needs the Customer Accounts MCP with login), Admin API. WhatsApp: Cloud API (Meta's WhatsApp MCP is for setup/testing only). Billingo: public API with NAV Online Számla reporting, no official connector (we build it). ElevenLabs Agents: Claude selectable as LLM, Twilio + SIP trunking, RAG knowledge base, post-call webhook with `analysis.transcript_summary`. The (unused) hero chat demo sources stay generic ("A számlázójából").
- **Hero**: left-aligned audience badge ("KKV-knak és nagyvállalatoknak"), "Szoftvermegoldások és AI, ami ismeri a cégét." headline, CTAs and 3 trust ticks, with the contour rings on the right (see Animations). The live-typing glass chat (cycles `hero.chat.items`) moved to `hero-chat.tsx`, unused but kept (with its `SafetyNote`); so is the old particle video in `hero-video.tsx`. Don't delete either.
- **Animated shader backgrounds**: 16 WebGL/CSS components live in the separate templates repo at `labs/templates/shaders/`. Copy into client projects as needed. See `templates/pipeline/CUSTOMIZATION.md` in that repo.
- Framer Motion animations use `whileInView` with `once: true`
- **Color classes**: Use semantic Tailwind tokens (`text-foreground`, `text-muted-foreground`, `bg-foreground/5`, `border-border`, `text-brand`) — do NOT hardcode `text-white`, `bg-black`, `text-white/60` etc. These break in the opposite theme.

### Theme toggle
- Component: `src/components/landing/theme-toggle.tsx` (Sun/Moon icon button). No keyboard shortcut (a bare "t" shortcut was removed: it fired inside the form's select and fails WCAG 2.1.4)
- Placed in navbar between language switcher and CTA
- Uses `useTheme()` from `next-themes`, guards against hydration mismatch with a `useSyncExternalStore` mounted check (eslint forbids setState in an effect)
- `layout.tsx` wraps content in `<ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="theme-v2">` (the key was renamed in Dec 2026 so choices saved earlier reset to light)
- `<html>` has `suppressHydrationWarning` (required by next-themes)

### Business model & messaging priorities

**Quote-based, no prices on the page.** Every project gets an individual quote after a free assessment, with a fixed price per phase in writing. Ongoing operation is a monthly fee agreed in the contract. Never add price figures, packages, or "from X Ft" to the page, metadata, OG image, or JSON-LD.

**Legal status: a concept, not a business yet** (Nov 2026: no longer run as an EV). There is no registered company, tax number or registration number, so never add them. The legal pages say so: the imprint has a status section and names Révész Péter as the private individual operating the site, the terms are website Terms of Use (no services, contracts, payments or invoices), and the privacy policy names him as data controller with no accounting retention. When a business is founded, restore company details and full ÁSZF.

The landing page sells on these pillars, in order:
1. **AI that does the work** — Claude automating concrete jobs (documents, inbox, customer service, phone, leads, content, reports), not just a chat over company data. Research (Oct 2026): business AI use is ~77% automation (Anthropic Economic Index); SMBs mostly use it for content, customer communication and admin; "ask your data" is one capability, not the pitch
2. **One team, idea to operation** — software, automation, websites, training (services section)
3. **Safe by default** — read-only access, data stays in their systems and the EU, DPA, revocable access
4. **No surprises** — free assessment, written plan, fixed price per phase, weekly results, documentation, monthly operation

Don't show partner badges (Claude Partner Network, OpenAI) until actually accepted. Don't invent clients, testimonials, or case studies; the chat demo answers are labelled as examples.

## Project structure

```
src/
├── app/
│   ├── [locale]/
│   │   ├── layout.tsx           # Locale layout, metadata, next/font Inter, generateStaticParams
│   │   ├── page.tsx             # Main page, assembles all sections + JSON-LD (Organization, ProfessionalService; no FAQPage since there is no FAQ section)
│   │   ├── opengraph-image.tsx  # Generated OG image (per-locale tagline)
│   │   ├── privacy/page.tsx     # Privacy Policy (minimal layout)
│   │   ├── terms/page.tsx       # Terms of Service (minimal layout)
│   │   └── imprint/page.tsx     # Imprint (minimal layout)
│   ├── api/contact/route.ts     # Contact form → Resend email (zod-validated, honeypot, HTML-escaped, JSON + same-origin only, in-memory rate limit 5/10 min per IP)
│   ├── robots.ts                # robots.txt
│   ├── sitemap.ts               # sitemap.xml with hreflang alternates
│   └── globals.css              # Tailwind v4 config, theme variables
├── components/
│   ├── landing/              # navbar, hero, hero-video (unused), services, ai-integration, process, contact, footer, section-header, theme-toggle
│   └── ui/                   # button, input, textarea, label, badge, flow-line
├── i18n/
│   ├── routing.ts            # Locale config (hu, en, de)
│   ├── request.ts            # Server request config
│   └── navigation.ts         # Navigation helpers
├── messages/
│   ├── en.json               # English translations
│   ├── hu.json               # Hungarian translations (default locale)
│   └── de.json               # German translations
├── proxy.ts                  # Locale detection (renamed from middleware.ts in Next.js 16)
└── lib/utils.ts              # cn() helper
scripts/check-messages.mjs    # Fails if message files drift out of sync
scripts/generate-legal-pdfs.mjs  # Regenerates public/legal PDFs from messages
```

## Section order on page

The landing page is built from **Tailark blocks** (tailark.com, shadcn-style marketing blocks) adapted to next-intl. Supporting primitives live in `src/components/logo.tsx`, `src/components/ui/`, and `src/components/motion-primitives/` (contours, roll-text; they import from framer-motion, not motion/react).

1. Navbar — translucent pill on scroll (50% background, blur), links (services, AI, process), language switcher, theme toggle, contact CTA
2. Hero — contour map, headline with highlighted phrase, CTA pair, trust ticks, live glass chat with safety note
3. Services (`#services`) — earthy bento, 6 cards (ai, software, automation, web, training, audit); `serviceKeys` also feeds the contact form's interest select
4. AI integration (`#ai`) — rounded sand panel: "Claude dolgozik a háttérben." header + Cal.com demo CTA, flow-line diagram (invoices/email/phone/webshop → Claude → done work), then `ai-automations.tsx` ("Pár példa arra, mit vehet le a válláról"): 8 examples (`ai.automations.items`: invoices, chase, inbox, reports, support, voice [Új], leads, content; each has title, two-sentence `description`, `example`, 4 `tools` shown as monospace tech badges under a `techLabel` ("Technológia"); no subtitle), picked Oct 2026 to mirror Anthropic's Claude for Small Business workflows. Compact fixed-height panel (section should stay small): desktop = side menu of the 8 jobs with a vertical progress bar on the left, the examples scroll vertically inside a `lg:h-72` snap container on the right (one per stop, each in its own pastel); clicking a menu item scrolls the panel. Phones = horizontal swipe with a progress bar on top. Every slide must fit the fixed height in all 3 locales; re-check if copy grows. User rejected before: sidebar tabs, explorer, Tailark scroll-spy rows, flip cards, sticky colour panel and stacking cards (too much space/focus), gradients, illustrations on these cards.
4b. Building (`#projects`, `building.tsx`, nav label "Projektek"). Currently hidden (commented out in `page.tsx`, navbar and footer links too); keep the component. A stealth teaser in place of the projects mosaic. Eyebrow "Csendben épül", title "Amin most dolgozunk." (no subtitle), then two frosted glass cards below the heading, side by side from `md` at equal height (Redhorse left, Wrath right, chips pinned to the bottom; a staggered, uneven pair was rejected), stacked on phones. The heading used to sit beside an overlapping stack, which felt awkward once the cards grew. The glass follows the theme (milky on linen, smoky at night); Redhorse is tinted terracotta, Wrath is clear. Names stay lowercase monospace. Still Inter only: no blackletter or display font without asking. Each card has a quoted English description and monospace tech chips, the same in every locale (the `products` object in `building.tsx`, not in the message files: the user found the Hungarian translations unnatural and asked for English in quotation marks). Each name has a short English slogan under it: Redhorse "Cavalry, orchestrated.", Wrath "Righteous fury, automated.". This section is an exception to the no-jargon rule: the user asked for tech-heavy copy based on their own description (Nov 2026). Keep it short so it still reads as stealth: no stack names, screenshots, dates or customers. Redhorse is a cloud-first orchestrator for AI coding agents (an orchestrator, never call it a platform), used from a CLI, a web app, a desktop app, an iOS app and over MCP (not only iOS); the user confirmed (Nov 2026) scoped repo access, setup scripts with encrypted secrets, browser checks, pull requests with test runs/screenshots/logs, review comments going back to the agent and human approval for sensitive actions, so these may be claimed; (parallel, sandboxed, with a security runtime at its core) that runs in the customer's own cloud account or on a server rented from us with easy setup (the user's "Vercel for AWS" idea: don't name Vercel or AWS on the page); Wrath does security and UI/UX audits on live systems and runs on Redhorse (per the user, Nov 2026). The mosaic (`projects.tsx`) is hidden (commented out in `page.tsx`); keep it, see the Projects section below
5. Process (`#process`) — 4 step cards. Currently hidden (commented out in `page.tsx`, removed from navbar and footer); keep the component
6. Team (`#team`, `team.tsx`, custom: Tailark's team blocks need a paid plan) — two small equal cards (side by side from `sm`, `lg:max-w-4xl`): portrait, name, role, "Bővebben" with an accent line, and the CTA arrow disc. A click opens the full profile in a Radix Dialog (the shadcn Dialog pattern; a bottom sheet on phones, focus returns to the card). An in-place accordion was tried first and rejected. Details: square photo portrait (`public/team/<key>.jpg`, 384px, original background: a background-removed cutout was tried and rejected; a member without `photo` falls back to the pixel critter), name, accent line, role (Péter: Társalapító & CEO, Kristóf: Társalapító & CTO), then a `lead` line and `bio` paragraphs (plain text: no bullets, no bold, no tags), and at the bottom a subtle outlined tag with a tiny pixel critter (`team.certified.title`/`subtitle`: "Anthropic-minősített" / "Claude-fejlesztő", both members, per the user; no Anthropic logo). Keep Péter's bio to one paragraph (the full CV summary was too long). Péter's 3000+ sites platform is past tense ("futott"). No stats panels, company lists or highlight stripes (removed at the user's request: facts go into the bio text). Péter's facts come from his CV (Nov 2026): two-time founder (not 3×), Anthropic-certified, Midbound (Fusion VC, platform on 3000+ enterprise sites incl. Nvidia, Datadog, CrowdStrike), NIX United (US healthcare/edtech for enterprise clients), Vidarex (Hiventures, cloud-based AI-powered video surveillance platform). Don't add "10+ years" or other unbacked claims. Kristóf's bio was supplied by the user.
7. Contact — form (interest select) + Cal.com link in subtitle
8. Footer — nav anchors + legal links

Styling: `text-4xl font-medium tracking-tight lg:text-5xl` headings with a glass eyebrow pill via `SectionHeader`, `py-16 md:py-32`, generous radii (`rounded-3xl`, buttons `rounded-full`).

## Projects

A section on the main page (`#projects`, `projects.tsx`, between AI and Team, linked from navbar and footer). There is no separate projects page: a `/projects` library was built and removed once the mosaic made it redundant (see git history if the list ever outgrows the section).
- **Mosaic**: a tight block (2px gaps, small corners) of same-size squares with pixel art and an always-visible name, beside the heading on large screens. 6 columns on desktop and 4 on phones, so 12 cells make a full rectangle on both. Plain tinted squares are scattered between the projects (`plainSpots`), and the "+" square is always last. Floating icons, draggable icons, larger squares and hover-only names were tried and rejected.
- **Modal**: a click turns the tile into a modal (shared `layoutId`, `max-w-3xl`, larger text, scrolls inside itself, screenshots at natural proportions, never cropped, and a click expands them full screen), and closing glides it back into its square. The open project lives in the URL hash (`/#<slug>`), so the back button closes it.
- **`lockedProjects`** are lock squares with no modal, no hover and no details. The "+ Legyen a következő az Öné." square links to the contact form.
- **Wording**: this is a selection, not the full list (the team has done far more work than is shown). Headlines must not imply otherwise: no "what we've built so far".
- **Technical descriptions**: `projects.items.<slug>.description` is the one exception to the no-jargon rule. It may name the stack and how things are built, at the user's request, but every claim must be true of the repo. `solutions` stay plain. Thrift and Scanner have no repo, so no stack is named for them. Gaited stays limited to what is on its card.
- **Motion level**: the user found tilt, bounce, big scale, dimming neighbours and a critter here too gamified. Keep it calm: small hover, no overshoot.

To add a project: an entry in `lib/projects.ts` (`tech` isn't translated), a full-window 16:10 screenshot in `public/projects/` (1200x750 at 2x, all the same ratio), a 16x16 pixel icon in `project-icon.tsx`, and `projects.items.<slug>` in all 3 message files (`name`, `type`, `description`, `solutions`). Only list real work and name tech from the project's actual dependencies: no invented results or client quotes. Unlaunched work gets `status: "building"` (shown in the modal) and is named "Project <one word>" (Project Gradio, Project Mamor, Project Thrift, Project Scanner), not translated. No screenshot or verified tech yet: `image: null`, `tech: []`. Thrift and Scanner have no repo yet.

Scoutingdot (live at scouting.agency): first-screen screenshot only (sample applicants appear further down the live page). Copy claims only what the code does, so check its repo before adding to it.

Gaited: keep it to what is on the card: no roadmap, internal architecture, pricing or code. Only claim what works: account flows, onboarding, per-type interfaces, admin console, data export and deletion. Gradio has `url: null` until its live page is ready to link.

## Security and accessibility basics

- `next.config.ts` sends security headers on every route (CSP without nonces: `frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'`, plus X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy). A script CSP would need nonces and make the static pages dynamic: ask first.
- JSON-LD goes through `jsonLd()` in `page.tsx` (escapes `<`).
- `components/reduced-motion.tsx` wraps the app in `MotionConfig reducedMotion="user"` so every Framer animation respects reduced motion.
- Navbar has a skip link to `#main`, translated aria-labels (`nav.*`), and Escape closes the mobile menu. The AI examples track is focusable (`tabIndex={0}`) so it scrolls with arrow keys on phones.
- Dependencies are pinned with `^` ranges: never `"latest"`.

## Client delivery pipeline

Client templates, themes, and shader components live in the separate **`labs/templates`** repo (`pipeline/`, `themes/`, `shaders/`). This landing repo does not include them.

## Things to avoid

- Adding new visual effects without asking — user is particular about keeping it clean
- Tech jargon in customer-facing copy
- Over-engineering or adding features not requested
- Creating new files when editing existing ones would work
- Committing without being asked
