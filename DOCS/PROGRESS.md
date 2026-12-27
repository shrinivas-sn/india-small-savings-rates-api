# Progress

## Step A: folder
- Done: copied from the limitation periods project, research note and prepared data placed in ingest/source (git-ignored).
- Output: `ls ingest/source` -> README.md parse.mjs rates.json source-table-108.html
- Next: ingest/build-data.mjs

## Step 1: data
- Done: `ingest/build-data.mjs` reads the prepared rates, compares every cell with the saved table page, writes `data/rates.json` and `data/meta.json`. The saved table was also rendered in Edge and read by eye: all 12 schemes on all 11 dates agree. The 1993 and 1999 columns sit under "Maturity Period".
- Second source: Department of Economic Affairs memo F.No.1/4/2019-NS of 31/03/2023 (scanned, read by eye): all 12 rates of 01/04/2023 agree with the table.
- Output: `npm run ingest` -> `schemes=12 dates=11 rates=132`
- Source spellings and groups to know: "Kisan Vikas Patra*" (footnote: Kisan Vikas Patra 2014), "Senior Citizens Saving Scheme", "Post Office Time Deposit Account (i) 1 Year" (four rows under one parent with dashes).
- Next: data tests

## Step 2: data tests
- Done: `test/data.test.js` (counts, known values, the 12 memo rates, meta hashes).
- Output: `node --test test/data.test.js` -> tests 6, pass 6, fail 0
- Next: API

## Step 3: API
- Done: `/v1/schemes`, `/v1/rates/{scheme}[?on=]`, `/v1/meta`; unknown parameter 400 on every /v1 route. `/v1/meta` leaves out the source addresses (RBI prohibits links; the plan asks both for meta.json and for no links in answers).
- Next: API tests

## Step 4: API tests
- Done: `backend/test/api.test.js` (every example answer and error row in the plan).
- Output: `npm test` -> tests 19, pass 19, fail 0
- Next: pages

## Step 5: pages
- Done: home (lookup and the full rate grid), docs, playground, status, about, three guides, favicon, share image, api.json, README. Every guide sample was run against the local API on port 4108.
- Output: `npm --prefix frontend test` -> pass 2, fail 0; build -> "Prerendered 9 routes + 404.html"; `manifest.js validate` -> valid
- Next: checks

## Step 6: checks, data proof, second read (27/12/2026)
- Tightened `guidesData.js` PPF guide summary wording ("the latest in the table being 7.1 per cent on 1 July 2026").
- `real-data-gate`: exit 0 (`PASS (0 finding(s))`).
- `npm run verify` (via `heavy.sh`): exit 0 (`tests 19, pass 19, fail 0`; frontend SSR `pass 2, fail 0`; dist `pass 1, fail 0`; `verify-seo`: `0 errors, 0 warnings`).
- `ui-audit` (via `heavy.sh`): exit 0 (`PASS india-small-savings-rates-api`).
- `run-checks.js --stage pre-pr`: exit 3; PASS on `upstream-duplicates`, `policy-reread`, `upstream-unchanged`, `row-shape`, `row-sort`; only expected pre-deploy FAILs (`open-batch`, `row-urls-live`, `live-fields`, `routes-live`).
- Leftover text grep: only `LICENSE:7`, `DOCS/PROGRESS.md:4`, `DOCS/RESEARCH.md:61` and `identity.json` (sister API entry); ports grep: only `identity.json`.
- Secrets / `.env` check: clean (exit 1, no matches). All 35 sister links in `identity.json`: HTTP 200.
- Data proof (not first rows) — saved `source-table-108.html` vs JSON/API:
  1. `nsc` on `2020-04-01`: HTML `NSC VIII issue (For 5 years)` col `Since Apr. 1, 2020` = `6.8` vs JSON/API `"6.8"` (exact match).
  2. `ssy` on `2023-10-01`: HTML `Sukanya Samriddhi Accounts` col `Since Oct. 1, 2023` = `8.0` vs JSON/API `"8.0"` (exact match).
  3. `time-deposit-5y` on `2019-04-01`: HTML `(iv) 5 Year` col `Since Apr. 1, 2019` = `7.8` vs JSON/API `"7.8"` (exact match).
- Second read: 132 records, 12 schemes, 11 dates confirmed; 19 cells verified directly against HTML; 1993/1999 confirmed under `Maturity Period (Years)`. All 5 known values, missing dates (before/between/after), `table_note` on `kvp`, unknown params on every `/v1` route, unknown scheme, bad/empty/duplicate/Hindi `on` verified on port 4108: no faults found.
- Next: publish to GitHub and Vercel.
