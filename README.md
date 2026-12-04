# Data entry

A React demo for viewing, editing names and deleting records from the existing Alippo sample-data endpoint. Changes live only in browser memory and reset on reload; this app does not update the source or persist personal data.

## Run and verify

Use Node.js 22 and npm:

```sh
npm ci
npm run dev -- --host 127.0.0.1
npm run lint
npx playwright install chromium
npm test
npm run build
```

The browser tests build and serve the production bundle. Test fixtures are synthetic, test-only records, not actual users. Tests cover failed/malformed responses, retry, edit validation and cancellation, keyboard focus, deletion and responsive bounds. No separate TypeScript check applies to this JavaScript project.

## Behavior

- Loading, error, retry and empty states; requests time out after 15 seconds.
- Edit names with a labelled field, nonblank validation and Enter to save. Cancel/Escape discards changes and returns focus.
- Delete requires confirmation; Cancel receives initial focus. After deletion, focus returns to the page heading.
- Semantic table with local horizontal scrolling on narrow screens and visible focus indicators.

## Release status

The existing Netlify integration deploys PR previews. The December 4 preview loaded live records at 320px without page overflow; a separately mocked hosted edit also passed. Production remains unchanged and unmerged. Preview: https://deploy-preview-1--guileless-ganache-85d182.netlify.app/

A static host needs `npm ci && npm run build` and publish directory `dist`. Use existing free infrastructure only; keep development/preview servers bound to localhost.

Compatible dependency updates reduced the audit from 16 findings (including one critical) to three findings (one high, two moderate) on December 4, 2026. The remaining Vite/esbuild toolchain findings require a separately validated upgrade. Do not use a forced audit fix without reviewing the major-version changes.

The live provider and browser CORS worked during preview verification; ongoing availability is outside this app’s control. Dataset provenance and publication rights still need verification before production release. Automated regression tests mock the provider. See [improvement log](docs/improvement-log.md).
