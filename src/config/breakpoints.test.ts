/// <reference types="node" />
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { BREAKPOINTS, minWidthQuery, type Breakpoint } from './breakpoints';

/** Extracts `--bp-<name>` → query from the @custom-media rules in media.css. */
function parseCustomMedia(css: string): Map<string, string> {
  const rules = css.matchAll(/@custom-media\s+--bp-([\w-]+)\s+(\([^;]+\));/g);
  return new Map([...rules].map(([, name = '', query = '']) => [name, query]));
}

describe('breakpoints', () => {
  // Read from disk: Vitest stubs CSS imports (including ?raw) to empty strings.
  const mediaCss = readFileSync(path.join(import.meta.dirname, '../styles/media.css'), 'utf8');
  const cssBreakpoints = parseCustomMedia(mediaCss);

  it('defines the same breakpoint names in CSS and TypeScript', () => {
    expect([...cssBreakpoints.keys()].sort()).toEqual(Object.keys(BREAKPOINTS).sort());
  });

  it.each(Object.keys(BREAKPOINTS) as Breakpoint[])('uses the same value for %s', (name) => {
    expect(cssBreakpoints.get(name)).toBe(minWidthQuery(name));
  });

  it('builds em-based min-width queries', () => {
    expect(minWidthQuery('sm')).toBe('(min-width: 48em)');
  });
});
