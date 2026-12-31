// All ad settings are here. Every kind of ad has its own on/off switch.

export const ADS = {
  /** Opens the direct link in a new tab when a visitor clicks on the page. */
  popunder: {
    on: true,
    /** The Adsterra direct link, starting with "https://". While it is empty, nothing opens. */
    directLink: '',
    /** The shortest time between two openings, for all pages and tabs of one visitor together. */
    intervalMs: 120 * 1000,
  },
  socialBar: {
    on: true,
    src: 'https://bancadeltempoidea.org/14/d98718c2ed78bd60f23dd154e309fd6b',
  },
  /** The 300x250 banners. */
  banner: {
    on: true,
    key: '4a67f2e13f5592cdc98ba906968b5b26',
    src: 'https://bancadeltempoidea.org/22/4a67f2e13f5592cdc98ba906968b5b26',
  },
  /** The native banner: one on a page, across the full width. */
  native: {
    on: true,
    container: 'container-962abe6f4d84362d7ac2b1da0c309c7a',
    src: 'https://bancadeltempoidea.org/21/962abe6f4d84362d7ac2b1da0c309c7a',
  },
};

/** Legal and contact pages have no popunder and no social bar. */
const QUIET_PAGES = ['/privacy', '/terms', '/cookies', '/contact'];
export const isQuietPage = (pathname: string | null) => QUIET_PAGES.includes(pathname || '');

/** In long grids and lists: one banner after this many cards, and no more than MAX_BREAKS of them. */
const CARDS_PER_BREAK = 18;
const MAX_BREAKS = 2;

/** Is there a banner after this many cards? Only if at least "rest" more cards follow it. */
export const hasBreakAfter = (cards: number, total: number, rest = 1) =>
  ADS.banner.on && total - cards >= rest && cards % CARDS_PER_BREAK === 0 && cards / CARDS_PER_BREAK <= MAX_BREAKS;
