import { GUIDES } from './guidesData.js';
import { SITE_NAME } from './site.js';

const PAGES = {
  '/': {
    title: `${SITE_NAME}: Limitation Act 1963`,
    description: 'Free, keyless API for the 137 articles of the Limitation Act, 1963: periods, when time starts, search and a deadline estimate.',
  },
  '/docs': {
    title: `API Docs | ${SITE_NAME}`,
    description: 'Endpoint reference, parameters, error codes and curl examples for the India Small Savings Rates API.',
  },
  '/playground': {
    title: `API Playground | ${SITE_NAME}`,
    description: 'Try live requests: search the Limitation Act Schedule, open an article or estimate a filing deadline.',
  },
  '/guides': {
    title: `Guides | ${SITE_NAME}`,
    description: 'How to calculate a limitation deadline, recover money lent and count the days for a civil appeal in India.',
  },
  '/status': {
    title: `Status & Coverage | ${SITE_NAME}`,
    description: 'What the dataset covers, the source copy of the Act, footnoted amendments and the known gaps.',
  },
  '/about': {
    title: `About & Contact | ${SITE_NAME}`,
    description: 'Why the India Small Savings Rates API exists, where its text comes from, who maintains it and how to report issues.',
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
        'calculate-limitation-deadline-india': 'How to calculate a limitation deadline in India',
        'limitation-period-money-lent-india': 'Limitation period to recover money lent in India',
        'time-limit-to-file-civil-appeal-india': 'Time limit to file a civil appeal in India',
      };
      return { title: shortTitles[id] || guide.title, description: guide.summary, guide };
    }
  }
  return PAGES['/404'];
}
