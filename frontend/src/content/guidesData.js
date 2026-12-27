export const GUIDES = [
  {
    id: 'calculate-limitation-deadline-india',
    title: 'How do I calculate a limitation deadline in India?',
    summary: 'Find the article, find the date time starts, exclude that day and add the period. Then check what can move the date.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'Pick the article, then the start event',
        body: 'Each article of the Schedule names a period and the event from which it runs. For specific performance of a contract (article 54) it is three years from the date fixed for performance or, if none is fixed, from when the plaintiff has notice that performance is refused. You decide which date that is; the API does not.',
      },
      {
        heading: 'Exclude the first day',
        body: 'Section 12(1) excludes the day from which the period is reckoned. A start of 10 March 2025 with a three-year period gives an estimated last day of 10 March 2028.',
      },
      {
        heading: 'What can move the date',
        body: 'Court closures (section 4), condonation of delay (section 5), disability, excluded time, fraud or mistake, acknowledgment and part payment can all change the result. A special law may set its own period. Treat the output as an estimate and take legal advice.',
      },
    ],
    sample: '/v1/deadline?article=54&start=2025-03-10',
  },
  {
    id: 'limitation-period-money-lent-india',
    title: 'What is the limitation period to recover money lent in India?',
    summary: 'Articles 19 to 21 give three years, but the event that starts the count differs between a loan, a cheque and a loan payable on demand.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'Three years, from different events',
        body: 'Article 19 (money lent) runs from when the loan is made. Article 20 (lender gave a cheque) runs from when the cheque is paid. Article 21 (lent and payable on demand) also runs from when the loan is made, not from the demand.',
      },
      {
        heading: 'Deposits are different',
        body: 'Article 22, for money deposited and payable on demand, including a bank balance, runs from when the demand is made.',
      },
      {
        heading: 'Acknowledgment and part payment',
        body: 'Sections 18 and 19 of the Act can start a fresh period after a signed written acknowledgment or a payment. The Schedule alone does not show this.',
      },
    ],
    sample: '/v1/search?q=money+lent',
  },
  {
    id: 'time-limit-to-file-civil-appeal-india',
    title: 'How many days do I have to file a civil appeal in India?',
    summary: 'Under article 116, an appeal under the Code of Civil Procedure has ninety days to a High Court and thirty days to any other court.',
    date: '2026-12-26',
    modified: '2026-12-26',
    sections: [
      {
        heading: 'Ninety days or thirty days',
        body: 'Article 116(a): ninety days to a High Court from any decree or order. Article 116(b): thirty days to any other court. Both run from the date of the decree or order. Article 117 gives thirty days for an appeal from a High Court to the same court.',
      },
      {
        heading: 'Time for the certified copy',
        body: 'Section 12(2) and (3) exclude the time needed to obtain a copy of the decree or order. The deadline endpoint does not know that time, so its date can be earlier than the true last day.',
      },
      {
        heading: 'Special laws come first',
        body: 'Many statutes set their own appeal periods, for example in consumer, tax and arbitration matters. Check the law that created the appeal before using the Schedule.',
      },
    ],
    sample: '/v1/articles/116',
  },
];
