export const SITE_NAME = 'India Small Savings Rates API';
export const DEFAULT_SITE_URL = 'https://india-small-savings-rates-api.vercel.app';
export const ATTRIBUTION = 'Reserve Bank of India, Handbook of Statistics, Table 108 (31/07/2026)';
export const REPO_URL = 'https://github.com/shrinivas-sn/india-small-savings-rates-api';

// "2026-07-01" -> "1 July 2026"
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function longDate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}
