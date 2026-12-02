# Playwright E2E Test Framework

[![E2E tests](https://github.com/aanjaneymishra7/playwright-e2e-framework/actions/workflows/e2e.yml/badge.svg)](https://github.com/aanjaneymishra7/playwright-e2e-framework/actions/workflows/e2e.yml)

An end-to-end test framework built with **Playwright and TypeScript**, testing **ShopLite**, a small online shop included in this repo (login, catalog, cart, checkout, order history, REST API).

It covers UI, API and accessibility testing, runs on desktop and mobile viewports, and runs in **GitHub Actions** split across parallel machines, with one merged HTML report.

| | |
|---|---|
| Tests | **49** (UI, API, end-to-end journeys, accessibility) |
| Patterns | Page Object Model, custom fixtures, data-driven tests, JSON-schema validation |
| Browsers | Desktop Chrome, mobile Chrome (Pixel 7) |
| CI | GitHub Actions: type-check, 2 parallel shards, merged HTML report, traces of failures |
| Proven | 7 planted bugs in the app, 7 caught (see [below](#does-the-suite-catch-real-bugs)) |

## Quick start

```bash
npm ci
npx playwright install --with-deps chromium
npm test                 # all tests (starts the ShopLite app automatically)
npm run test:smoke       # only @smoke tests
npm run test:api         # only API tests
npm run report           # open the HTML report
```

Run against an installed Chrome instead of the bundled Chromium: `PW_CHANNEL=chrome npm test`.

## Project structure

```
app/                      ShopLite: Express API + static pages (the system under test)
src/
  pages/                  Page objects: LoginPage, ProductsPage, CartPage, CheckoutPage, OrdersPage
  fixtures/test.ts        Custom fixtures: clean data per test, logged-in browser, API client, page objects
  api/client.ts           Typed REST client + expectSchema() helper
  api/schemas.ts          JSON Schemas for every API response
  data/users.ts           Test accounts and data-driven cases
tests/
  ui/                     Login, catalog, cart, checkout, accessibility
  api/                    Auth, catalog, cart and orders, at the HTTP level
  e2e/                    Full user journeys mixing UI and API
playwright.config.ts      Projects, retries, traces, reporters, auto-started web server
.github/workflows/e2e.yml CI pipeline
```

## How it works (walkthrough)

**1. Every test starts from a clean shop.** The `api` fixture calls `POST /api/test/reset` (only enabled when the app runs with `TEST_MODE=1`) before each test. Tests never depend on each other's data or order.

**2. Logging in is done through the API, not the UI.** The `loggedIn` fixture logs in with one API call and puts the session cookie into the browser. Only the login tests use the login form. This makes UI tests faster and less flaky, because they don't repeat the same login steps hundreds of times.

**3. Page objects keep selectors in one place.** Tests say `productsPage.add('Headlamp')`, not CSS selectors. Locators use roles and labels (`getByRole`, `getByLabel`), the way users and screen readers find elements, so tests break only when real behaviour changes, not when markup is restyled.

**4. Data-driven tests.** Invalid logins and bad checkout addresses are tables in `src/data/users.ts`; one test definition generates a test per row.

**5. API tests check contracts, not just status codes.** Each response is validated against a JSON Schema (`src/api/schemas.ts`, using Ajv). If the API adds, removes or renames a field, the test fails with a readable message.

**6. Security checks in API tests.** For example, `a user can never read another user's order` logs in as two different users and checks the second gets `404` for the first one's order (an IDOR check).

**7. Hybrid tests.** UI tests set up state through the API (for example, fill the cart) and then test only the screen that matters. The full journey test then cross-checks the UI against the API.

**8. Accessibility.** `axe-core` scans every page for WCAG 2.1 A/AA problems and fails on serious or critical ones.

**9. No fixed waits.** There is no `waitForTimeout` anywhere. Assertions like `toHaveText` retry until the page is ready, and `toPass()` wraps multi-step checks.

**10. Failures come with evidence.** On failure Playwright keeps a screenshot and a video, and on retry in CI it records a full trace (DOM snapshots, network, console) you can open with `npx playwright show-trace`.

## Does the suite catch real bugs?

I planted one bug at a time in the app and ran the suite:

| Planted bug | Caught |
|---|---|
| Free shipping from ₹2,500 instead of ₹3,000 | ✅ |
| Any user can read any order (IDOR) | ✅ |
| PIN codes starting with 0 accepted | ✅ |
| Orders don't reduce stock | ✅ |
| Locked account can log in | ✅ |
| Price sort reversed | ✅ |
| Password field loses its label (accessibility) | ✅ |

While building it, the tests also found a real bug in the app: the "Added to cart" message never appeared, because the page script used `status`, which in browsers means the built-in `window.status`, not the message element.

## CI pipeline

On every push and pull request:
1. **Type-check** the framework.
2. **Run the tests in 2 shards** on separate machines at the same time.
3. **Merge** the shard results into one HTML report (download it from the run's artifacts).
4. On failure, **upload** traces, screenshots and videos.

Retries (`2`) are only enabled in CI, so a flaky test shows up as "flaky" in the report instead of being hidden locally.

## Tech

Playwright Test · TypeScript · Node.js · Express · Ajv (JSON Schema) · axe-core · GitHub Actions
