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
