# Candidate: India Small Savings Interest Rates History API

Date: 2026-10-22
Researched by: api-idea-scout (discovery mode). Area: fintech and government finance.
Gathering by haiku-helper (its official hosts failed TLS); official-site checks redone by hand with `curl -k` (marked **verified**).

## Idea

The Ministry of Finance notifies interest rates for PPF, Sukanya Samriddhi, NSC, KVP, SCSS and post office schemes every quarter. Calculator and fintech apps
need the current rate and the rate on any past date. A keyless API serves current and historical rates with effective dates.

## Gates

- dedupe-gate: exit 1 (provider unavailable), so fallback to a manual read of `IDEA-LOG.md`: no logged idea shares this problem or source.
- prescreen-gate: `ask-user`, criteria 1, 2, 5 unsure.

## Data source

- Notification: an Office Memorandum of the Department of Economic Affairs (OM No. 1/4/2019-NS dated 30 Jun 2026 for Jul-Sep 2026; Oct-Dec 2026 rates
  notified 30 Sep 2026, unchanged: PPF 7.1%, NSC 7.7%, SSY 8.2%). These facts come from press reports only (Business Today, Free Press Journal, Angel One), **not from an official page**.
- Official hosts: `https://www.nsiindia.gov.in` answers 200 only with TLS verification off (**verified**); `finmin.gov.in` did not connect; `dea.gov.in` answers 200 but its homepage
  has no small-savings link. The only OM PDF found on NSI (`.../OM Revision of interest rates by NSSF in CG and States.pdf`) is a 2021 memo on lending to states, with partly garbled text, not the quarterly rate notice.
- No official history page found.

## Real records (research step 6): not obtained from an official source

The rate numbers above are secondary. Criterion 4 cannot be confirmed.

## License findings (criterion 1)

NSI copyright page `InternalPage.aspx?Id_Pk=43` (**verified**):
> "This contents of this website may not be reproduced partially or fully, without due permission from NIC. If referred to as a part of another publication, the source must be appropriately acknowledged."

Reproduction needs permission. Criterion 1: **unconfirmed** (and leans fail on that source).

## Duplication check (criterion 2)

No keyless rates API found in public-apis README (0 hits for savings or interest rate), GitHub, or search. Banks and calculators publish current rates as web pages only.
Criterion 2: **pass.**

## Update cadence (criterion 3)

Quarterly, with dated notifications on or just before 30 Jun and 30 Sep 2026. Criterion 3: **pass** (but evidenced through press, not the official page).

## Scope sketch (criterion 4)

About 12 schemes by 4 quarters a year; endpoints `/v1/rates`, `/v1/rates/{scheme}`, `/v1/rates/{scheme}/history`. Tiny. Without an official, fetchable rate notice it is unconfirmed.

## Scorecard

| # | Criterion | Result |
|---|---|---|
| 1 | Source and redistribution | unconfirmed (permission required on NSI) |
| 2 | Not already well-served | pass |
| 3 | Sane update cadence | pass (quarterly) |
| 4 | Buildable v1 scope | unconfirmed (no official rate notice fetched) |
| 5 | Awesome-list fit | pass |

## Verdict: caution

A small, clean, useful dataset, but the official publication path is not established and the host asks for permission. A history built from press articles would not be an
official source. To resolve: find where DEA posts each quarterly OM and read its reuse terms; if permission is needed, email NSI.

---

## Final verdict 2026-10-22: no-go

The quarterly rate notices were not found on any official page I could read (dea.gov.in homepage has no link; finmin.gov.in did not connect). Rates reached me only through press and aggregator sites (taxguru, staffnews). NSI's copyright page says content may not be reproduced without permission. No official, reusable ingestion path exists.

Criterion 1 is not met on the ingestion path, so the status is rejected under the scout rules. The facts above stay as the record of what would have to change.

---

## Re-score 06/12/2026 — rules.json

### Unblock attempts
- Opened `https://dea.gov.in/` in Playwright headless Edge (`2026-12-06`): navigation aborted (`chrome-error://chromewebdata/`).
- Searched `site:pib.gov.in "Small Savings Schemes"`: `pib.gov.in` Copyright Policy permits free reproduction without prior approval and confirms 2025–2026 rates (PPF 7.1%, SSY 8.2%, NSC 7.7%, SCSS 8.2%), but full quarterly historical series is scattered across press releases rather than one structured feed.

## Verdict 06/12/2026: caution (Criterion 1 & historical records unconfirmed)

- **Ranking score (rules.json):** `gap_strength=3` (9) + `demand=0` (0) + `data_quality=0` (0) + `scope_small=1` (1) + `cadence_cronable=1` (1) = **11 / 21**.
- **One unblock action:** Locate DEA's quarterly small-savings OM feed or RBI DBIE small-savings table (`rbi.org.in/Scripts/Disclaimer.aspx` permits accurate reproduction with attribution) and fetch 3+ historical quarters.

## Update 26/12/2026 evening: SURVIVES (narrowed to revision snapshots)

- Source: RBI Handbook "Table 108 : Small Savings Schemes", dated 31 Jul 2026, opened without login or CAPTCHA: https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23933
- Coverage (corrected 22:22 while preparing the data): 11 rate dates, 1 Apr 2016 to 1 Jul 2026, 132 records. The 1993 and 1999 columns are maturity columns, not rates. These are selected dates, not every quarter; nothing before 2016. Checked data: `research/small-savings-rates-data/`.
- Reuse (https://www.rbi.org.in/Scripts/Disclaimer.aspx): "The material featured on this website may be reproduced accurately and without modification, subject to appropriate acknowledgement of the RBI as the source." Third-party material is excluded.
- NSI still forbids reuse without permission: not used.
- Known values (column since 1 Jul 2026): PPF 7.1, NSC VIII 7.7, SSY 8.2, SCSS 8.2, KVP 7.5.
- Oct-Dec 2026: unchanged per press (Business Today, 30 Sep 2026); no official notice opened.
- Rivals: no hosted keyless API found (short check only).
- Demand (code-search hits, files not opened): https://github.com/kumarsujita6/bpm-offline-companion (lib/models/rates_config.dart), https://github.com/Mrugankkakade17-svg/Finex (data/reference/retirement_schemes.json). Issue search: 0 results.
- Routes: /v1/schemes, /v1/rates/{scheme}, /v1/rates/{scheme}?on=date.
- Updates: re-read the yearly Handbook table; quarterly changes need a DEA notice, not yet located.
- Cannot answer: rate for every quarter or any date inside a gap.
- data.gov.in quarterly CSV (Sep 2018-Dec 2022) returned 403: not pursued.
