import { GUIDES } from './guidesData.js';
import { SITE_NAME } from './site.js';

const PAGES = {
  '/': {
    title: `${SITE_NAME}: PPF, NSC, SSY`,
    description: "Free, keyless API for India's small savings scheme rates (PPF, NSC, SSY, SCSS, KVP, post office deposits) on the dates in RBI's table.",
  },
  '/docs': {
    title: `API Docs | ${SITE_NAME}`,
    description: 'Endpoint reference, parameters, error codes and curl examples for the India Small Savings Rates API.',
  },
  '/playground': {
    title: `API Playground | ${SITE_NAME}`,
    description: 'Try live requests: list the schemes, read the rate history of PPF or NSC, or ask for the rate on a date.',
  },
  '/guides': {
    title: `Guides | ${SITE_NAME}`,
    description: 'How to get the PPF rate from an API, find a rate on a past date and read post office time deposit rate history.',
  },
  '/status': {
    title: `Status & Coverage | ${SITE_NAME}`,
    description: 'The dates the data covers, the RBI table it comes from, the schemes left out and the known gaps.',
  },
  '/about': {
    title: `About & Contact | ${SITE_NAME}`,
    description: 'Why the India Small Savings Rates API exists, where its figures come from, who maintains it and how to report issues.',
  },
  '/404': {
    title: `Page Not Found | ${SITE_NAME}`,
    description: 'The requested page does not exist on the India Small Savings Rates API.',
  },
};

export function metaForPath(route) {
  if (PAGES[route]) return PAGES[route];
  if (route.startsWith('/guides/')) {
    const id = route.slice('/guides/'.length);
    const guide = GUIDES.find((g) => g.id === id);
    if (guide) {
      const shortTitles = {
        'ppf-interest-rate-api': 'How to get the PPF interest rate from an API',
        'small-savings-rate-on-a-past-date': 'Small savings interest rate on a past date',
        'post-office-time-deposit-rate-history': 'Post Office time deposit rates since 2016',
      };
      return { title: shortTitles[id] || guide.title, description: guide.summary, guide };
    }
  }
  return PAGES['/404'];
}
