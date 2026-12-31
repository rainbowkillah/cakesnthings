# cakesnthings

Cakes N Things by Kristen — responsive V1 website scaffold, based on the approved website design direction: Home, Our Creations, About Kristen, and Contact/Inquiry.

## Run locally

No framework or production build is required. From the repository root:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080. The static pages use relative links and can be hosted on GitHub Pages or another static host after launch approval.

## Structure

- `index.html`: hero, featured creation categories, and inquiry CTA.
- `creations.html`: six-category gallery with filter and category-specific inquiry links.
- `about.html`: Kristen's supplied and accepted About bio.
- `contact.html`: validated browser-only inquiry draft and email handoff.
- `assets/css/site.css`: shared responsive design tokens and layout.
- `assets/js/site.js`: mobile navigation, category filtering and draft preparation.
- `assets/images/`: slots/documentation for approved client assets.
- `tests/static.cjs`: dependency-free structure and privacy checks.
- `tests/smoke.cjs`: desktop/mobile browser smoke checks.

## Preview and QA

```sh
npm install
npx playwright install chromium
npm test
```

Run `npm run test:static` without a browser, or `npm run test:browser` for the browser suite. Set PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH to a locally installed Chromium executable if using that browser instead.

## Launch gates

This is a scaffold, not a published website or pixel-perfect Figma export. No orders, payments, backend form endpoint, analytics, CRM, or deployment workflow are configured. The inquiry form prepares a local draft and lets the visitor open their email client; it never sends or confirms an order automatically.

Before publishing:

- Add Kristen's approved logo, product photos and owner photo.
- Verify social links, final public inquiry contact method and inquiry wording.
- Confirm final domain spelling, hosting, pricing and maintenance arrangements.
- Review mobile and desktop designs and test the approved live inquiry process.
- Do not store personal submissions or client files in this public repository.

The current site uses the confirmed red, black and white brand direction, “Baking is love made visible,” and inquiry-first scope. Client assets remain placeholders.
