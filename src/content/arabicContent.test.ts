import { describe, expect, it } from 'vitest';
import arCommon from './ar/common.json';
import arHome from './ar/home.json';
import arPages from './ar/pages.json';
import arTools from './ar/tools.json';
import enCommon from './en/common.json';
import enHome from './en/home.json';
import enPages from './en/pages.json';
import enTools from './en/tools.json';
import { commonContentSchema } from './schemas/common';
import { homeContentSchema } from './schemas/home';
import { pagesContentSchema } from './schemas/pages';
import { toolsContentSchema } from './schemas/tools';

/** Path → value for every leaf of a content file. */
function leaves(value: unknown, path = ''): [string, unknown][] {
  if (typeof value !== 'object' || value === null) return [[path, value]];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, `${path}.${key}`));
}

/** Not text: identical in both languages. */
const SHARED = /\.(src|href|id|type|icon|locale|status|date|category|network)$/;
const ARABIC = /[\u0600-\u06FF]/;
/** Phone numbers, e-mail and web addresses, the "EN" switch and the brand watermarks. */
const LATIN_TEXT = /^[\d()+\s]+$|@|^https?:|^www\.|^En$|^GulfLab$|^GULF( LABS)?$/;
const tokens = (value: string) => (value.match(/\{\w+\}/g) ?? []).sort();

describe.each([
  ['common', enCommon, arCommon, commonContentSchema],
  ['pages', enPages, arPages, pagesContentSchema],
  ['home', enHome, arHome, homeContentSchema],
  ['tools', enTools, arTools, toolsContentSchema],
] as const)('Arabic %s content', (_name, en, ar, schema) => {
  const english = new Map(leaves(en));
  const arabic = leaves(ar);

  it('is valid and has exactly the same fields as the English file', () => {
    expect(schema.safeParse(ar).success).toBe(true);
    expect(arabic.map(([path]) => path)).toEqual([...english.keys()]);
  });

  it('leaves no text in English and keeps links, ids and {tokens}', () => {
    for (const [path, value] of arabic) {
      const original = english.get(path);
      if (typeof value !== 'string' || SHARED.test(path) || LATIN_TEXT.test(value)) {
        expect(value, path).toBe(original);
      } else if (value !== '') {
        expect(value, path).toMatch(ARABIC);
        expect(tokens(value), path).toEqual(tokens(String(original)));
      }
    }
  });
});
