# India Small Savings Rates API

Free, keyless REST API for India's small savings scheme rates (PPF, NSC, Sukanya Samriddhi, Senior Citizens Saving Scheme, Kisan Vikas Patra and Post Office deposits) on the 11 dates in RBI's Handbook table, 1 April 2016 to 1 July 2026. These are selected dates, not every quarter.

```bash
curl "https://india-small-savings-rates-api.vercel.app/v1/schemes"
curl "https://india-small-savings-rates-api.vercel.app/v1/rates/ppf"
curl "https://india-small-savings-rates-api.vercel.app/v1/rates/ppf?on=2026-07-01"
```

| Route | Returns |
|---|---|
| `GET /v1/schemes` | The 12 schemes with the latest rate in the table |
| `GET /v1/rates/{scheme}` | All rates of one scheme |
| `GET /v1/rates/{scheme}?on=YYYY-MM-DD` | The rate on that date, or `null` with the listed dates around it |
| `GET /v1/meta` | Source table, licence, caveats |

No key. CORS `*`. 100 requests per 15 minutes per IP on each server instance.

## Source and licence

Reserve Bank of India, Handbook of Statistics on Indian Economy, Table 108: Small Savings Schemes, dated 31/07/2026, read on 26/12/2026 from `https://www.rbi.org.in/Scripts/PublicationsView.aspx?id=23933`. RBI's website disclaimer permits accurate reproduction with RBI named as the source. Figures and scheme names are unchanged. Code is under `LICENSE`.

The 12 rates of 1 April 2023 were also checked against the Department of Economic Affairs memo of 31/03/2023.

## Not provided

Rates for October to December 2026, for dates the table does not list, or before April 2016; compounding; investment limits, maturity periods and tax deductions.

## Run

```bash
npm install && npm test && npm start
```

<!-- identity:start -->
## Built by

Built and maintained by [Shrinivas Nemagoudar](https://www.shrinivasn.com/) ([GitHub](https://github.com/shrinivas-sn)). Why this API exists, and how to report a bug, a data error or a feature request: [About page](https://india-small-savings-rates-api.vercel.app/about).
More free India data APIs by Shrinivas Nemagoudar: [37 more on the About page](https://india-small-savings-rates-api.vercel.app/about#more-apis).
<!-- identity:end -->
