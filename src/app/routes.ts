/**
 * Every route's path, keyed by the same name used in src/content/<locale>/pages.json.
 * To add a page: add it here, add its entry to pages.json, then give it a component in router.tsx
 * (or add it to PLACEHOLDER_PAGES until it's built).
 */
export const ROUTES = {
  home: '/',
  groundInvestigation: '/ground-investigation',
  laboratoryTesting: '/laboratory-testing',
  drilling: '/drilling',
  executiveTeam: '/executive-team',
  news: '/news',
  customerFeedback: '/customer-feedback',
  contact: '/contact',
  whoWeAre: '/who-we-are',
  environmentalAnalyses: '/environmental-analyses',
  petroleumTesting: '/petroleum-testing',
  foodAnalysis: '/food-analysis',
} as const;

export type RouteKey = keyof typeof ROUTES;

/** Content key for the 404 page's title and description. */
export const NOT_FOUND_KEY = 'notFound';

export type PageKey = RouteKey | typeof NOT_FOUND_KEY;

/** Routes that show the "coming soon" placeholder until their page is designed and built. */
export const PLACEHOLDER_PAGES: readonly Exclude<RouteKey, 'home'>[] = [
  'groundInvestigation',
  'laboratoryTesting',
  'drilling',
  'executiveTeam',
  'news',
  'customerFeedback',
  'contact',
  'whoWeAre',
  'environmentalAnalyses',
  'petroleumTesting',
  'foodAnalysis',
];
