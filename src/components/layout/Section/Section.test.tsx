import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SectionHeading } from '@/components/layout/SectionHeading/SectionHeading';
import { Section } from './Section';
import { SECTION_VARIANTS } from './sectionVariants';

describe('Section', () => {
  it('is a region named by its heading', () => {
    render(
      <Section labelledBy="about-title" id="about">
        <SectionHeading id="about-title" title="About us" />
      </Section>,
    );

    const region = screen.getByRole('region', { name: 'About us' });
    expect(region).toHaveAttribute('id', 'about');
  });

  it.each(SECTION_VARIANTS)('applies the %s variant class', (variant) => {
    const { container } = render(<Section variant={variant}>x</Section>);

    expect(container.querySelector('section')).toHaveClass('section', variant);
  });

  it('switches to the dark theme only on dark backgrounds', () => {
    const { container } = render(
      <>
        <Section variant="brand">a</Section>
        <Section variant="dark">b</Section>
        <Section variant="cream">c</Section>
      </>,
    );
    const [brand, dark, cream] = container.querySelectorAll('section');

    expect(brand).toHaveAttribute('data-theme', 'dark');
    expect(dark).toHaveAttribute('data-theme', 'dark');
    expect(cream).not.toHaveAttribute('data-theme');
  });

  it('wraps children in a Container unless full-bleed', () => {
    const { container, rerender } = render(<Section>content</Section>);
    expect(container.querySelector('section > .container')).toBeInTheDocument();

    rerender(<Section contained={false}>content</Section>);
    expect(container.querySelector('.container')).not.toBeInTheDocument();
  });
});
