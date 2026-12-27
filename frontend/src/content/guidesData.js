export const GUIDES = [
  {
    id: 'ppf-interest-rate-api',
    title: 'How do I get the PPF interest rate from an API?',
    summary: "Call /v1/rates/ppf. It returns the PPF rate on each date in RBI's Handbook table, the latest in the table being 7.1 per cent on 1 July 2026. No key is needed.",
    date: '2026-12-27',
    modified: '2026-12-27',
    sections: [
      {
        heading: 'One request',
        body: 'The id of the Public Provident Fund is ppf. The answer has the rates as text, exactly as RBI prints them, each with its date. Without the on parameter you get all eleven dates; the last one is the latest in the table.',
      },
      {
        heading: 'The PPF rates in the table',
        body: '8.1 from 1 April 2016, 7.9 from 1 April 2017, 7.6 from 1 April 2018 and 8.0 from 1 April 2019. On every later date in the table, from 1 April 2020 to 1 July 2026, it is 7.1. All figures are per cent per annum.',
      },
      {
        heading: 'Latest is not the same as current',
        body: "The table is dated 31 July 2026. The government reviews small savings rates every quarter, and rates for October to December 2026 are not in this data. Check the government's latest notice before you show a rate as today's rate.",
      },
    ],
    sample: '/v1/rates/ppf',
  },
  {
    id: 'small-savings-rate-on-a-past-date',
    title: 'How do I find a small savings interest rate on a past date?',
    summary: "Add on=YYYY-MM-DD to a scheme's rates. If RBI's table does not give that date, the rate is null and you get the nearest listed dates instead.",
    date: '2026-12-27',
    modified: '2026-12-27',
    sections: [
      {
        heading: 'Ask for a date',
        body: "Sukanya Samriddhi (id ssy) on 1 January 2024 returns 8.2. RBI's table has eleven dates: 1 April of 2016 to 2020 and 2023, 1 July 2023, 1 October 2023, 1 January 2024, 1 July 2025 and 1 July 2026.",
      },
      {
        heading: 'A date that is not listed',
        body: 'For 1 January 2022 the API returns rate null, date_before 2020-04-01 and date_after 2023-04-01. It does not copy the earlier rate forward, because the rate can have changed and changed back between two listed dates.',
      },
      {
        heading: 'What this cannot tell you',
        body: 'There is nothing before 1 April 2016, and no rate for most quarters. The table also says nothing about compounding, so do not compute maturity amounts from the rate alone.',
      },
    ],
    sample: '/v1/rates/ssy?on=2022-01-01',
  },
  {
    id: 'post-office-time-deposit-rate-history',
    title: 'How have Post Office time deposit rates changed since 2016?',
    summary: 'The 5-year time deposit was 7.9 per cent in April 2016, 6.7 in April 2020 and 7.5 on each listed date from April 2023 to July 2026.',
    date: '2026-12-27',
    modified: '2026-12-27',
    sections: [
      {
        heading: 'Four terms, four ids',
        body: 'Use time-deposit-1y, time-deposit-2y, time-deposit-3y or time-deposit-5y. On 1 July 2026 the table gives 6.9, 7.0, 7.1 and 7.5 per cent per annum for them.',
      },
      {
        heading: 'The 5-year deposit',
        body: '7.9 in April 2016, 7.7 in April 2017, 7.4 in April 2018, 7.8 in April 2019 and 6.7 in April 2020. On each listed date from 1 April 2023 to 1 July 2026 it is 7.5.',
      },
      {
        heading: 'Read the gaps correctly',
        body: "These are RBI's selected dates, not a quarter-by-quarter series. In particular the table has no date between 1 April 2020 and 1 April 2023, so do not draw a straight line or a flat one across those three years.",
      },
    ],
    sample: '/v1/rates/time-deposit-5y',
  },
];
