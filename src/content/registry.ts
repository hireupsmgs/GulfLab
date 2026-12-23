import { mapCommonContent } from './mappers/common';
import { mapHomeContent } from './mappers/home';
import { mapPagesContent } from './mappers/pages';
import { mapToolsContent } from './mappers/tools';
import { commonContentSchema } from './schemas/common';
import { homeContentSchema } from './schemas/home';
import { pagesContentSchema } from './schemas/pages';
import { toolsContentSchema } from './schemas/tools';

/**
 * One entry per content namespace (one JSON file per locale, one API endpoint later).
 * Add a namespace here, plus src/content/<locale>/<namespace>.json, to make it loadable.
 */
export const CONTENT_REGISTRY = {
  common: { schema: commonContentSchema, map: mapCommonContent },
  pages: { schema: pagesContentSchema, map: mapPagesContent },
  home: { schema: homeContentSchema, map: mapHomeContent },
  /** Search page, quote form and chat. */
  tools: { schema: toolsContentSchema, map: mapToolsContent },
} as const;

export type ContentNamespace = keyof typeof CONTENT_REGISTRY;

/** The mapped (view model) type a namespace resolves to. */
export type ContentOf<N extends ContentNamespace> = ReturnType<(typeof CONTENT_REGISTRY)[N]['map']>;

/** Dotted paths accepted by useContent, e.g. 'common.footer'. */
export type ContentPath = {
  [N in ContentNamespace]: `${N}.${Extract<keyof ContentOf<N>, string>}`;
}[ContentNamespace];

export type ContentAt<P extends ContentPath> =
  P extends `${infer N extends ContentNamespace}.${infer K}`
    ? K extends keyof ContentOf<N>
      ? ContentOf<N>[K]
      : never
    : never;

export function parseContentPath(path: ContentPath): {
  namespace: ContentNamespace;
  key: string;
} {
  const separator = path.indexOf('.');
  return {
    namespace: path.slice(0, separator) as ContentNamespace,
    key: path.slice(separator + 1),
  };
}
