import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { HomeContent } from '@/types/content';
import { FeatureGridSection } from './FeatureGridSection';

const icon = { src: '/images/icon.svg', alt: '', width: 72, height: 72 };

const values: HomeContent['values'] = {
  eyebrow: 'Our Core Services',
  title: 'Our Mission, Vision & Values',
  description: 'We operate across key industries.',
  items: [
    { id: 'mission', title: 'Our mission', description: 'Reliable testing.', icon },
    { id: 'vision', title: 'Our vision', description: 'A trusted partner.', icon },
    { id: 'values', title: 'Our core values', description: 'Integrity.', icon },
  ],
};

describe('FeatureGridSection', () => {
  it('is a region named by its h2 with a list of h3 features', () => {
    render(<FeatureGridSection id="values" content={values} variant="brand" />);

    const region = screen.getByRole('region', { name: 'Our Mission, Vision & Values' });
    expect(within(region).getByText('We operate across key industries.')).toBeInTheDocument();
    const items = within(region).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(
      within(region)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Our mission', 'Our vision', 'Our core values']);
  });

  it('switches to the dark theme on the brand background', () => {
    const { container } = render(
      <FeatureGridSection id="values" content={values} variant="brand" />,
    );

    expect(container.querySelector('section')).toHaveAttribute('data-theme', 'dark');
  });

  it('applies the 4-column layout and icon accents when asked', () => {
    const { container } = render(
      <FeatureGridSection
        id="why"
        content={{ ...values, title: 'Why choose?' }}
        columns={4}
        accent
      />,
    );

    expect(container.querySelector('ul')).toHaveClass('grid', 'four');
    expect(container.querySelectorAll('.accent')).toHaveLength(3);
    expect(screen.getByRole('heading', { level: 2 })).toHaveAttribute('id', 'why-title');
  });
});
