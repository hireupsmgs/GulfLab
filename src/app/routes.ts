import { SUPPORTED_LOCALES } from '../config/constants.ts';
import { localizePath } from '../config/localePath.ts';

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
  /** Has no page of its own: opens the contact form over the home page (router.tsx). */
  contact: '/contact',
  whoWeAre: '/who-we-are',
  environmentalAnalyses: '/environmental-analyses',
  petroleumTesting: '/petroleum-testing',
  foodAnalysis: '/food-analysis',
  search: '/search',
} as const;

export type RouteKey = keyof typeof ROUTES;

/** Every route in every language, e.g. "/drilling" and "/ar/drilling". */
export const LOCALIZED_PATHS: readonly string[] = SUPPORTED_LOCALES.flatMap((locale) =>
  Object.values(ROUTES).map((route) => localizePath(route, locale)),
);

/** Content key for the 404 page's title and description. */
export const NOT_FOUND_KEY = 'notFound';

export type PageKey = RouteKey | typeof NOT_FOUND_KEY;

/** Routes that show the "coming soon" placeholder until their page is designed and built. */
export const PLACEHOLDER_PAGES: readonly Exclude<RouteKey, 'home' | 'search' | 'contact'>[] = [
  'groundInvestigation',
  'laboratoryTesting',
  'drilling',
  'executiveTeam',
  'news',
  'customerFeedback',
  'whoWeAre',
  'environmentalAnalyses',
  'petroleumTesting',
  'foodAnalysis',
];
