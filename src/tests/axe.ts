import axe from 'axe-core';
import { expect } from 'vitest';

/**
 * Rules jsdom cannot evaluate (no layout or rendering engine). They are checked in a real
 * browser instead (docs/ACCESSIBILITY.md).
 */
const NEEDS_REAL_BROWSER = ['color-contrast', 'color-contrast-enhanced', 'target-size'];

/**
 * Runs axe-core (WCAG 2.0–2.2 A/AA rules plus best practices) on a rendered tree and fails the
 * test with a readable list of violations.
 */
export async function expectNoAxeViolations(container: Element = document.body): Promise<void> {
  const results = await axe.run(container, {
    runOnly: {
      type: 'tag',
      values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'],
    },
    rules: Object.fromEntries(NEEDS_REAL_BROWSER.map((id) => [id, { enabled: false }])),
  });

  const violations = results.violations.map(
    (violation) =>
      `${violation.id} (${violation.impact ?? 'n/a'}): ${violation.help}\n` +
      violation.nodes
        .slice(0, 3)
        .map((node) => `    ${node.target.join(' ')}`)
        .join('\n'),
  );
  expect(violations, violations.join('\n')).toEqual([]);
}
