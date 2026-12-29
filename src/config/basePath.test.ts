import { describe, expect, it } from 'vitest';
import { BASE_PATH, stripBase, withBase } from './basePath';

describe('base path', () => {
  it('starts and ends with a slash', () => {
    expect(BASE_PATH).toMatch(/^\/(.+\/)?$/);
  });

  it.each(['/', '/ar', '/images/a.webp', '/search?q=soil'])('adds and removes it: %s', (path) => {
    expect(withBase(path)).toBe(BASE_PATH.slice(0, -1) + path);
    expect(stripBase(withBase(path))).toBe(path);
  });

  it.each(['https://cdn.example.com/a.webp', 'data:image/png;base64,AA', '#top', 'tel:+974'])(
    'leaves other addresses alone: %s',
    (address) => {
      expect(withBase(address)).toBe(address);
    },
  );

  it('handles the folder without its slash, and paths outside it', () => {
    expect(stripBase(BASE_PATH.slice(0, -1))).toBe('/');
    expect(stripBase('/GulfLaboratoriesOther/x')).toBe('/GulfLaboratoriesOther/x');
  });
});
