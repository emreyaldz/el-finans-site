# EL Finans Site Context

This file records layout constraints that must survive future design changes. Read it before editing `index.html`, `site.css`, `premium.css`, phone frames, screenshots, or full-screen sections.

## Non-negotiable viewport behavior

- The 27-inch, 1920-class desktop composition is the source of truth. Its reference layout canvas is 1920x930 CSS pixels, including the 64px fixed navigation allowance.
- The complete primary content of the hero, Features highlights, AI Assistant, Gallery, Plans, and Security sections must remain visible without clipping on desktop viewports from 1280x720 through 2560x1440 CSS pixels.
- Representative acceptance sizes are 1280x720, 1366x768, 1440x900, 1920x930, 1920x1080, and 2560x1440.
- On viewports at least 901px wide, the reference scene must scale as one unit from the available width and height. Headings, phones, cards, gaps, and panel dimensions must keep the same relative placement seen at the 1920-class reference.
- Sticky/full-screen scenes may use the available viewport height, but their visible content must fit between the fixed navigation and the bottom edge.
- On viewports below 901px wide, sections must return to natural document flow and may grow vertically. Do not force stacked mobile content into one viewport; the only exceptions are the AI Assistant and Plans scenes on phones (see "Phones").

## Preserve content and section proportions

- Do not hide, truncate, line-clamp, or remove headings, descriptions, feature cards, AI demo output, security cards, or gallery items to make a section fit.
- Keep site animations enabled independently of the operating system's `prefers-reduced-motion` preference. Do not add reduced-motion rules that leave animated content or phone screenshots in an initial hidden, transparent, transformed, or partially rendered state.
- Keep the established reference maximum widths, grid columns, card widths, and spacing inside the scaled desktop canvas.
- Do not make the section containers artificially shorter. Preserve the full-screen/sticky experience where it is safe.
- Do not add independent compact-height rules that shrink only headings, gaps, cards, panels, or phone mockups. Use the shared `--desktop-layout-scale` so the complete scene changes proportionally.
- The Features and AI scenes use a shared 8% safe inset scale on desktop so their complete compositions keep visible space above and below without changing internal proportions.
- The Gallery uses an inverse-width wrapper before the shared scale so its marquee remains full bleed while its cards and spacing retain reference proportions.
- Gallery preview images are small, duplicated from the same 15 cached URLs, and must load eagerly so transformed marquee items never remain blank until hover. Do not promote every `.shot` to its own compositor layer; the moving track is the only layer that needs `will-change`.
- Keep the Gallery marquee at the current calm reference pace of `54 CSS pixels per second` (roughly `54s` for the original 15-card track). After adding any wide-screen clones, JavaScript must derive `--gallery-marquee-duration` from each track's final `scrollWidth` so a longer track never moves faster. It must remain continuously animated, pause while hovered or while the preview modal is open, and must not be accelerated without a deliberate visual review.
- Screenshots inside phone frames must use `object-fit: contain`, remain top-aligned, and be fully visible.
- Larger displays should retain the spacious layout and the maximum phone size; compact-height rules must not affect 1080p/1440p layouts unnecessarily.

## Phone frame invariants

- All `feature-sections` screenshots in the hero, Features highlights cards, and AI Assistant use the shared `.phone > .screen` structure.
- The AI Assistant phone always shows the real `hizli-kayit-asistani.webp` screenshot. The demo only overlays it (`.ai-screen-overlay`): typed text inside the screenshot's own "Serbest Metin" (Free Text) box and glow rings around its tabs and buttons, positioned in screen percentages. On desktop, the receipt scan and result card sit to the right of the phone.
- Keep the silver metallic outer frame, black inner bezel, Dynamic Island, left-side controls, and right-side power button consistent.
- On desktop, phone size follows the same shared scene scale as its surrounding content. Do not scale the phone independently from the section composition.
- Every 3D phone uses the silver (cool aluminium) frame in both themes; the colour tokens live on `.phone` in `site.css`. The hero shows a tablet, a phone and a watch together (`.hero-devices`), all with the same `summary` data so the matching amounts show that the devices stay in sync. The three devices are static, share the AI Assistant phone's angle (rotateY -10deg, rotateX 3deg) and scale only through `--devices-w`; only the card and chips around them move. The chip amounts must equal the amounts on the screens. Below 901px the card and coins are hidden; on phones only the Net Position chip remains.
- The 3D side band uses ten rounded contour rings with the front face's corner radius, evenly spaced along the depth behind the front face.
- The screenshot must never be cropped to make the device fit.
- On desktop, Features is a horizontal highlights carousel (large rounded cards, caption on top, phone rising from the card bottom, dot pill with progress and a play/pause button). It auto-advances, pauses on hover/focus/off-screen, and supports dots, drag and arrow keys. Its rail may extend to the page edges; the page itself must not scroll horizontally.
- Screenshot swaps use an overlapping crossfade: the outgoing screenshot stays fully opaque while the incoming screenshot fades above it. Never expose the black screen background or add a scale transition that creates a dark flash, shadow, or ghosting between screenshots.

## Languages and localized screenshots

- The site offers the app's ten languages: tr, en, de, fr, es, pt, pt-BR, it, ja, zh. Turkish is the page's own text and English sits next to it in `data-en`, `data-label-en` and `data-alt-en`. The other languages come from `lang/<code>.json`, a dictionary keyed by the exact English text; `site.js` loads only the chosen one. A missing entry falls back to English, so after changing any English text update its key in all eight files.
- Support, Account Deletion and Cookie Policy keep only Turkish and English sections in the HTML; `site.js` translates the English section with the same dictionary. The support assistant's answers use the same dictionary.
- Privacy Policy and Terms are never translated here. `npm run legal:sync-site` in the app repository writes `lang/privacy-policy.<code>.html` and `lang/terms.<code>.html` from the app's own legal texts.
- Every screenshot has a version per language with the same file name: Turkish in `images/screens/…`, others in `images/screens/<code>/…`. `site.js` swaps the paths. Regenerate them from the app repository with `store-shots/tools/site-gorselleri.py`; when a new screenshot is added, add it for every language.
- Hero chip amounts, receipt lines and the AI demo follow the language's screenshots and currency. In the dictionaries these are the amount keys (`$5,238`, `45.00`…) and `@ai`. The description under the AI text box takes a different number of lines per language, so `--ai-shift` in `premium.css` moves the lower glow rings.
- First visit: a saved choice wins; otherwise the first supported language in `navigator.languages`, or English when none is supported. The detected language is not stored, only an explicit choice is. Search bots always get the page's own Turkish, because they report English and would otherwise replace the Turkish search listing.
- `lang-wait` in each page's head hides the page until the saved language is applied, for at most 2.5 seconds, so Turkish does not flash first.
- Never use long dashes (em or en dash) in any public text, page title, meta description, label or translation; use a plain hyphen `-`. The legal page generator converts them.

## Support privacy-link behavior

- The Privacy Policy link beside the support form consent checkbox must open the embedded policy reader without changing pages.
- The Privacy Policy links inside the FAQ must navigate to the standalone `/privacy-policy` page and must not open the embedded reader.
- The embedded reader's “Okudum ve anladım / I have read and understood” button must remain immediately available; do not make it depend on iframe scroll position, cross-window messages, timers, or end-of-document detection.
- Confirming the embedded policy must check the consent box belonging to the active language's support form and then close the reader.

## Legal content source and release workflow

- The canonical Privacy Policy and Terms content lives in the app repository's `src/constants/legalDocuments.js`; the English counterparts live in `src/constants/legalTranslations.js`, while the app's other languages remain in their separate localization file. The site generator writes all ten languages and derives Brazilian Portuguese legal pages from the Portuguese source using the shared pt-BR terminology rules.
- After changing either legal document, run `npm run legal:sync-site` from the app repository. Do not manually let `privacy-policy.html` or `terms.html` diverge from the generated app content.
- Keep the Turkish, English, and Brazilian Portuguese last-updated labels synchronized between both legal pages. Both pages are currently dated December 28, 2026 / 28 Aralık 2026 / 28 de dezembro de 2026 (legal version 2026-12-28.1).
- Local-data deletion keeps the EL Finans session signed in and does not delete cloud records/backups, shared membership, or the account. Cloud records may return when sync resumes; cloud/account deletion are separate actions.
- AI response replay uses a server-held encryption key (not personal-cloud E2E encryption), supports retrieval for 24 hours, and normally deletes the response within approximately 25 hours. Minimal request metadata lasts until account deletion. The new backend rollout and existing-user consent transition remain separate from this website content update.
- Material legal changes must increment the app's legal-text version and require renewed in-app acceptance, as described by the Terms.
- Before production release, follow the app repository's `docs/deploy-runbook.md` to verify the actual data-controller identity, production Gemini billing/data-use configuration, the AdMob UMP message, and the store privacy declarations.

## Product, security, and privacy claim invariants

- Do not describe every EL Finans data path as end-to-end encrypted. Personal device data, personal cloud sync, and personal backups use AES-256-GCM with plaintext keys kept off the server; shared-account synchronization is the explicit exception.
- Shared-account transactions and related synchronization data are stored as unencrypted JSONB in Supabase so authorized members can collaborate. They are not public and must be described as protected by Row Level Security, membership, and owner/admin role checks.
- A member leaving or deleting their personal account does not automatically delete shared-account data retained for the other authorized members. Only the shared-account owner can permanently delete the shared account.
- Account deletion closes the account, removes user-scoped Supabase data and private Storage backups, clears local app data and device keys, and removes the cloud recovery envelope. Limited purchase/security records may remain for legal, store-verification, or fraud-prevention needs, and shared-account data may remain as described above.
- AI features are for users aged 18 or older, run only after a user-initiated request and separate explicit consent, and route through an authenticated Supabase Edge Function to Google Gemini API. Production must use the billing-enabled Gemini data-processing configuration documented in the policy.
- Free users may see banner or rewarded AdMob ads, but personal financial records are not used for ad targeting. Production diagnostics use Sentry only with the documented sensitive-field scrubbing.
- Keep the security wording consistent across homepage metadata and security cards, Support FAQ, Account Deletion, Privacy Policy, Terms, and all shared footers. Prefer “encrypted personal data, secure shared accounts” over blanket end-to-end-encryption claims.
- The shared footer description is currently “Şifreli kişisel veriler, güvenli ortak hesaplar ve yapay zekâ destekli finans yönetimi.” / “Encrypted personal data, secure shared accounts, and AI-powered finance management.” Keep it identical on every public page.

## Regression checks

- After layout changes, verify the representative desktop sizes above with special attention to 1366x768 and 2560x1440.
- Compare the 14-inch result with the 27-inch reference: section headings, text blocks, phones, panels, grids, and gallery cards must preserve their relative positions and proportions.
- Confirm the shared desktop scale is `1` at or above the reference canvas and decreases uniformly on smaller desktop viewports; below 901px it must reset to `1` for natural mobile flow.
- Confirm there is no vertical clipping from `overflow: hidden` in `.hero` or any `.viewport-stage`.
- Confirm hero entrance animations, reveal effects, showcase screen transitions, the AI typing demo, gallery marquee, phone parallax, and pointer tilt remain active even when the host operating system requests reduced motion.
- Confirm the sticky stages (Security, Plans, CTA and the others) center their content in the viewport below the fixed navigation.
- Confirm all public pages reference the same current shared asset versions (`site.css`, `site.js`, `pages.css`, `pages.js`, `consent.js`, `support-bot.*`; `premium.*` on the homepage).
- When CSS or JavaScript changes, bump its shared version query in every public HTML page.
- Keep production links extensionless and preserve the local-preview route fallback described in `AGENTS.md`.
- After legal-content changes, confirm the Privacy Policy and Terms have matching TR/EN dates and that the homepage, Support, Account Deletion, and shared footer claims still reflect the personal-data/shared-account distinction.

## Site infrastructure (2 October 2026)

- Fonts are self-hosted in `fonts/` (IBM Plex Sans variable woff2, latin + latin-ext, SIL OFL); pages must not load Google Fonts.
- Every public page carries a canonical URL, Open Graph/Twitter tags and `images/og-image.png` (1200x630).
- `robots.txt` and `sitemap.xml` list the five public pages; `store-screenshots.html` is an internal tool page (`noindex`, disallowed).
- `404.html` is served by GitHub Pages for unknown paths; it uses root-relative asset paths so nested URLs work.
- Pages include a keyboard skip link (`#main`) and honor `prefers-reduced-motion`.
- Cookie consent: `consent.js` loads Google Analytics 4 only after "Kabul et"; Accept/Reject have equal weight; the choice is stored in `el-finans-cookie-consent` for 12 months and can be changed via the footer "Çerez Tercihleri" link. The banner always shows and records the choice; Google Analytics loads only when `GA_MEASUREMENT_ID` is set and the visitor accepted (empty ID: nothing is sent to Google). `cookie-policy.html` documents storage and GA; keep it in sync with `consent.js`.

## Page rhythm (premium layout)

- Every homepage section carries `data-tone="base|alt|ink"`. `base` uses `--bg`, `alt` uses `--section-alt`, and `ink` is a theme-independent dark block (dark tokens apply inside it).
- Section backgrounds are flat, full-width tone blocks with intentional boundaries. Do not reintroduce section glows, neon halos, gradient text, or glassy gradient borders.
- The palette is neutral (light: #fff / #f5f5f7, dark: #000 / #101012) with the brand blue reserved for real accents.

## Mobile (≤900px)

- Use a layout designed for touch and natural vertical flow at mobile widths.
- Use full-bleed, horizontally scrollable card rails for Stats, Security, and Plans. Keep scroll snap on the horizontal rails and keep vertical page scrolling free.
- Provide previous and next buttons for Security and Plans, with disabled states at the ends. Preserve all headings, descriptions, cards, and plan rows at full length.
- Features uses a native horizontal scroll-snap rail on mobile, with synchronized dots and autoplay disabled.
- On tablets (601–900px), the receipt scan and result cards in the AI Assistant demo sit side by side below the phone. Tablets are scaled from a 768px reference (see "Phones" for the shared system).
- On phones the hero phone stays the same size. The Income (left, top), Expense (right, middle) and Net Position (left, bottom) chips sit on either side of it, slightly overlapping its edge. They are pushed forward in 3D (`translate: 0 0 70px`) so the rotated phone never covers them.

## Phones (≤600px): one reference scene for every phone

- Every phone shows the same layout: same line breaks and the same relative positions. Only the size changes with the screen. The reference phone is 390px wide (6.1"). Each `.viewport-stage > .scene-frame` is drawn 350px wide (390 − 2 × 20px gutter; the gallery frame is 370px) and scaled as one unit with `--scale = clamp(width / 390, .8, 1.2)`, the same idea as the desktop canvas.
- `premium.js` `syncLayout` writes that `--scale` (and `--phone-scale` on the root). Because a transform does not change layout size, it also sets each stage's `height` to the scaled frame height plus its padding.
- Do not use `vw`/`vh` units inside scene frames below 901px; they would be scaled twice. Use px or rem values measured at the reference width.
- Tablets and foldables (601–900px) use the same system with a 768px reference. The frame is 692px wide (768 − 2 × 38px gutter; the gallery frame is 730px), and `--scale = clamp(width / 768, .78, 1.18)`. Landscape phones (for example 844×390) fall into this range.
- Fitting a scene to the screen height (AI Assistant and Plans) happens only when the scene still stays readable. The minimum fit scale is .73 on phones and .65 on tablets. If the scene would need to shrink below that (for example 320×568 phones or landscape phones), it keeps its width scale and scrolls a little instead. With the current .73 limit, iPhone SE (375×667) still fits.
- Below 901px, this height fit uses the small viewport height (`100svh`, the height while the browser toolbars are shown), measured with a hidden probe element, not `window.innerHeight`. Mobile browsers hide and show the address bar while scrolling, which changes `innerHeight`. Before this rule, the AI Assistant and Plans scenes visibly zoomed in and out and the page jumped about 170px. A resize that changes only the height (address bar, keyboard) does not recompute the layout; a width change (rotation) or an `svh` change does. Desktop keeps using `innerHeight`.
- The support chat button is 48px on phones (12px from the corner) and 58px on tablets. The AI Assistant and Plans stages reserve bottom padding for it (68px on phones, 84px on tablets), so the button never covers the result card or the small print.
- The AI Assistant scene must fit on one screen below the navigation. Its frame is ≤725px tall at the reference, and the script also caps its scale by the available height. Layout: a 170px phone on the left, then the curved flow arrow, then the receipt scan, down arrow and result card stacked on the right. The mode buttons and example prompts are compact, and the prompts wrap onto at most two lines.
- The Plans scene must also fit on one screen below the navigation; the script caps its scale by the available height in the same way. Its frame is ≤725px at the reference (currently about 642px). The two plan cards stay in the horizontal rail with previous/next arrows, using compact rows (about 42px) and compact actions. The small print under the plans takes two lines; the link in it gets its touch area from vertical padding instead of a 44px min-height, so it does not stretch the line spacing.
- The Stats strip, navigation and footer are not scene frames and are not scaled.
- Mobile menu (≤900px): the top bar shows only the brand, theme toggle and menu button; the language switch is one row inside the menu (globe, label, current language, chevron). Tapping it replaces the menu content with a full language list and a back button. `site.js` builds both from the page's own `.lang-menu` buttons, so each page offers the same languages in both places. Choosing a language returns to the still-open menu. On phones (≤600px) the menu is full screen with large links, chevrons and a staggered entrance; on tablets it is a 400px right panel with the same layout. "İndir" sits at the bottom above the language control. Desktop keeps the top-bar language dropdown: two columns, each language in its own name with its name in the active language below.

## Scrolling feel (desktop)

- Scrolling is fully native: no wheel paging, no `preventDefault` on wheel, no CSS `scroll-snap`, and no automatic settle onto sections during scrolling. All three were tried and rejected by the owner because they felt jumpy or fought the user's own scrolling.
- When a section link opens the homepage from another page, the first visible frame shows the target section below the navigation without showing the hero first.
- The "sections sit in place" feeling comes from the same technique the original site used: every full-screen section except the hero is one screen plus 15% of the viewport tall (the original site used 34%; the owner asked for a shorter pause), and its `.viewport-stage` is `position: sticky` below the nav. While scrolling through that extra 15%, the section stays fully framed, then scrolls away naturally. Keep this dwell and do not add `overflow: hidden/auto` to sections or their ancestors (it breaks sticky).
- The hero is a full screen; the stats strip appears only while scrolling between the hero and Features.

## Hero chip, screenshot viewer and assistant

- The hero has no coins (owner's choice). The net chip is anchored by its own centre (`--net-x`, `translate: -50%`) midway between the phone and the watch, so text length in other languages does not move it.
- The download card (`.cta-card`) must not react to the pointer; `data-tilt` is only for the security cards.
- The enlarged screenshot has previous/next buttons beside the image, or under it up to 700px, plus arrow keys, swipe and a counter. It wraps around.
- The assistant is an automatic answer bot without AI. It tries the Turkish/English keywords, then compares the question with the FAQ texts of the active language (`rankTopics`). An unclear question gets up to three suggested topics.
- Assistant topics quote the app's own button and tab names in every language (`translateText` and `SHORT_TAB_LABELS` in the app). When a label or a flow changes in the app, update the topic. `search` holds the phrases people type; it is only used for matching and is translated like the other texts.
