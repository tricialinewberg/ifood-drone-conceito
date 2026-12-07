# Quality assurance and release

## Reproduce

```sh
npm ci
npm run build
npm run lint
npm run build-storybook
npx playwright install chromium
npm test
```

The [quality workflow](../.github/workflows/quality.yml) runs these gates on PRs and publishes Playwright evidence. Use `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/usr/bin/chromium` when using the Cloud system Chromium. To rerun compatible alternate engines, set `TEST_BROWSER=firefox` or `TEST_BROWSER=webkit` and install their browser and host dependencies.

## Final local result

Build, lint and Storybook build passed. Chromium completed **23 passed, 0 failed**. The 41 viewport captures and the additional dialog, interruption and success checks reported no axe violations under the configured WCAG tags. See also the [Design System and Case Study evidence](evidence/ecosystem-editorial.webp).

## Coverage

- Eligibility, cart quantity and money, consent, receipt, fallback, refund and invalid transitions.
- Shared order across three tabs, reload persistence, version rejection, duplicate rejection, packaging gates and explicit reset.
- Interrupted receipt, recovery and mandatory re-release. The final implementation limits incident form reset to the incident action so an earlier operation cannot clear a later selection.
- Navigation, language persistence, keyboard skip links, focus restoration, landing content and both desktop and mobile layouts.

The final Chromium sweep covers Consumer at 320, 375, 390, 768, 1024, 1440 and 1920 px. Restaurant, Operations, Design System and Case Study use 320, 768, 1024, 1440 and 1920 px. The suite checks page width, applies reduced motion, runs axe and captures the states. See [Consumer](../public/portfolio/consumer.webp), [Restaurant](../public/portfolio/restaurant.webp) and [Operations](../public/portfolio/operations.webp) for curated evidence. Raw generated captures are available in Playwright output. The original Consumer evidence in `docs/evidence` records the initial design milestone.

Firefox was retried with a workspace temp directory and still exited before running assertions with “Could not find profile folder.” WebKit could not launch because of missing Cloud system libraries. Their smoke tests do not establish compatibility.

## Performance

Production Vite build measured approximately 236 kB of initial JavaScript (73.8 kB gzip) compared with 259.97 kB (80.81 kB gzip) at the original Consumer PR commit. The new page modules are lazy loaded. A local Chromium production-preview smoke check returned HTTP 200 for the landing, Consumer, Restaurant, Operations and Case Study. Observed CLS was 0 on those first-load samples at 1440 × 900 without network throttling. Decoded JavaScript was approximately 236 kB for landing, 274 kB for Consumer and 292 kB for each portal or case route. These are local samples, not field metrics or Lighthouse scores. New case and hub pages use an optimized cover derived from original art, and case screenshots load lazily with reserved dimensions.

## Publication checks

1. Verify Cloud/CI build, lint, Storybook and Playwright.
2. Check Vercel preview for the PR commit and smoke-test direct query links and their assets.
3. After a separate merge decision, confirm Production serves the same case and ecosystem via direct links with successful asset requests.
4. Only after that check, merge the separate portfolio update and validate the three language entries.

This prototype uses static assets and client-side query routes. Host configuration uses the Vite build and `dist` output. No environment variables, secret keys or paid API are needed for the demo.
