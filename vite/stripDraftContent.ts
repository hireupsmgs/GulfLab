import type { Plugin } from 'vite';

/** Content files: src/content/<locale>/<namespace>.json (Vite ids use forward slashes). */
const CONTENT_FILE = /\/src\/content\/[^/]+\/[^/]+\.json$/;

const isDraftSection = (value: unknown): boolean =>
  typeof value === 'object' && value !== null && 'status' in value && value.status === 'draft';

/**
 * Removes top-level sections marked `"status": "draft"` from a content JSON document.
 * Returns the input unchanged (same string) when there is nothing to strip.
 */
export function stripDraftSections(json: string): string {
  const document = JSON.parse(json) as unknown;
  if (typeof document !== 'object' || document === null || Array.isArray(document)) return json;

  const entries = Object.entries(document);
  const kept = entries.filter(([, value]) => !isDraftSection(value));
  return kept.length === entries.length ? json : JSON.stringify(Object.fromEntries(kept));
}

/**
 * PRODUCTION BUILDS ONLY: strips draft (placeholder) sections from bundled content JSON, so
 * dummy copy never ships in any file, not just hidden at render time. Development keeps
 * drafts so they can be reviewed. Runs before Vite's JSON plugin (`enforce: 'pre'`).
 */
export function stripDraftContent(): Plugin {
  return {
    name: 'gulf-labs:strip-draft-content',
    apply: 'build',
    enforce: 'pre',
    transform(code, id) {
      if (!CONTENT_FILE.test(id)) return null;
      const stripped = stripDraftSections(code);
      return stripped === code ? null : { code: stripped, map: null };
    },
  };
}
