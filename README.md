# MarsAir – Playwright Test Automation

## About the framework
UI test automation for the **MarsAir** flight-booking web app, written in **TypeScript** with **Playwright Test**.
It is the Playwright version of the [marsair-automation](https://github.com/suciista09/marsair-automation) Selenium/Cucumber project and covers the same scenarios (MA-01 … MA-04).

```
pages/                 Page Objects: SearchPage, ResultPage (+ expected messages), HomePage
data/promoCode.ts      Random valid / invalid promo code generator (mod-10 check digit)
tests/                 One spec file per user story
playwright.config.ts   Workers, retries, reporters, screenshots / video / trace
docker-compose.yml     Runs 4 shards in 4 containers
.github/workflows/     GitHub Actions pipeline (4 shards + merged report)
.env.example           Template for the app URL
```

| Story | Spec file | Scenarios |
|---|---|---|
| 1. Search flights | `search-flights.spec.ts`, `search-dropdowns.spec.ts` | MA-01-01 … MA-01-08 |
| 2. Promotional codes | `promotional-codes.spec.ts` | MA-02-01/02/07/08/15 + random valid / invalid codes |
| 3. Link to home page | `link-to-home-page.spec.ts` | MA-03-01 |
| 4. Invalid return dates | `invalid-return-dates.spec.ts` | MA-04-01 … MA-04-04 |

## Capabilities
- **Page Object Model**: locators and actions live in `pages/`; tests only describe behaviour.
- **Auto-waiting**: Playwright waits for elements to be ready, so there are no manual sleeps or explicit waits.
- **Tags**: every test has its ID and priority (e.g. `@MA-01-01 @high`), so you can run any subset.
- **Data-driven and random data**: promo codes are generated on every run, valid and invalid, with a check-digit oracle.
- **Parallel with workers (threads)**: several browsers on one machine (default 3).
- **Parallel with shards (machines)**: the suite is split across machines or containers, and the reports are merged into one.
- **Soft assertions and steps**: a test can check several things and still report each step.
- **Debugging evidence**: a screenshot, a video and a **trace** (every step, DOM, network, console) for each failed test.
- **Retries**: 1 retry in CI; a test that passes on retry is marked **flaky**.
- **Reports**: HTML, JUnit XML (for CI tools) and console output.
- **Docker**: runs in the official Playwright image, so no local browser is needed.
- **CI/CD**: GitHub Actions runs 4 shards × 2 workers, then merges everything into one HTML report.
- **Config by environment variable**: the URL comes from `.env` or CI variables and is never hardcoded.

## Set up
**Prerequisites:** Node.js 20.6 or newer (`node -v`), Git, and Docker Desktop (only for the Docker run).

```bash
git clone <this-repo-url>
cd marsair-playwright
npm ci                              # install dependencies
npx playwright install chromium     # download the browser
cp .env.example .env                # create your local config
```
Edit `.env` and set your MarsAir URL:
```
BASE_URL=https://your-marsair-url/your-path
```
`.env` is git-ignored, so the URL is never pushed.

**For CI:** in GitHub, go to **Settings → Secrets and variables → Actions → Variables** and add `MARSAIR_URL`.

## How to run
| What | Command |
|---|---|
| All tests (3 workers) | `npm test` |
| More or fewer workers | `npx playwright test --workers=5` or `WORKERS=5 npm test` |
| One scenario | `npx playwright test --grep @MA-01-01` |
| Several scenarios | `npx playwright test --grep "@MA-04-01\|@MA-04-02"` |
| By priority | `npm run test:high` |
| One file | `npx playwright test tests/promotional-codes.spec.ts` |
| See the browser | `npm run test:headed` |
| Interactive UI mode | `npm run test:ui` |

### Shards on your machine (4 terminals)
```bash
PLAYWRIGHT_BLOB_OUTPUT_FILE=all-blob-reports/shard-1.zip npx playwright test --shard=1/4 --output=test-results/shard-1
PLAYWRIGHT_BLOB_OUTPUT_FILE=all-blob-reports/shard-2.zip npx playwright test --shard=2/4 --output=test-results/shard-2
PLAYWRIGHT_BLOB_OUTPUT_FILE=all-blob-reports/shard-3.zip npx playwright test --shard=3/4 --output=test-results/shard-3
PLAYWRIGHT_BLOB_OUTPUT_FILE=all-blob-reports/shard-4.zip npx playwright test --shard=4/4 --output=test-results/shard-4
```

### Shards in Docker (4 containers)
```bash
docker compose up --abort-on-container-exit     # reads BASE_URL from .env
docker compose down
```

### GitHub Actions
The pipeline runs on every push and pull request to `main`.
To run it by hand, go to **Actions → Playwright tests → Run workflow**; the optional `grep` field takes a tag such as `@high`.

## How to generate the report
**Normal run:** an HTML report is created in `playwright-report/` and a JUnit report in `test-results/junit.xml`.
```bash
npm run report            # open the HTML report
```

**Shard run:** each shard writes only a partial "blob" report. Merge them into one HTML report:
```bash
npx playwright merge-reports --reporter html ./all-blob-reports
npm run report
```

**CI:** download the `playwright-report` artifact from the workflow run, unzip it, then run `npx playwright show-report <folder>`.

**Trace of a failed test:** open the test in the HTML report and click **Trace**, or run:
```bash
npx playwright show-trace test-results/<test-folder>/trace.zip
```
