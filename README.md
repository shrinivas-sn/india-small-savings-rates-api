# India Small Savings Rates API

Free, keyless REST API for the 137 articles of the Schedule to India's Limitation Act, 1963: what each covers, the period, and the event that starts it. Deadlines are estimates, **not legal advice**.

```bash
curl "https://india-small-savings-rates-api.vercel.app/v1/search?q=money+lent"
curl "https://india-small-savings-rates-api.vercel.app/v1/articles/116"
curl "https://india-small-savings-rates-api.vercel.app/v1/deadline?article=54&start=2025-03-10"
```

| Route | Returns |
|---|---|
| `GET /v1/articles` | Articles; `division`, `limit`, `offset` |
| `GET /v1/articles/{n}` | One article |
| `GET /v1/search?q=` | Matching periods |
| `GET /v1/deadline?article=&start=&sub=` | Estimated last day with warnings |
| `GET /v1/meta` | Source, licence, caveats |

No key. CORS `*`. 100 requests per 15 minutes per IP on each server instance.

## Source and licence

The Limitation Act, 1963, from the [High Court of Tripura copy](https://www.thc.nic.in/Central%20Governmental%20Acts/Limitation%20Act,%202019.pdf). The Act is reproduced with original commentary (`plain_note`) under section 52(1)(q)(ii) of the Copyright Act, 1957. Code is under `LICENSE`.

## Not provided

Sections of the Act, state amendments, periods under special laws, court holidays and case law.

## Run

```bash
npm install && npm test && npm start
```

<!-- identity:start -->
## Built by

Built and maintained by [Shrinivas Nemagoudar](https://www.shrinivasn.com/) ([GitHub](https://github.com/shrinivas-sn)). Why this API exists, and how to report a bug, a data error or a feature request: [About page](https://india-small-savings-rates-api.vercel.app/about).
More free India data APIs by Shrinivas Nemagoudar: [34 more on the About page](https://india-small-savings-rates-api.vercel.app/about#more-apis).
<!-- identity:end -->
