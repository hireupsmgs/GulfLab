import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SectionHeading } from './SectionHeading';

describe('SectionHeading', () => {
  it('renders the title at the requested level with its id', () => {
    render(<SectionHeading id="services-title" title="Our services" level={3} />);

    const heading = screen.getByRole('heading', { level: 3, name: 'Our services' });
    expect(heading).toHaveAttribute('id', 'services-title');
  });

  it('defaults to h2 and renders the eyebrow as a paragraph, not a heading', () => {
    render(<SectionHeading title="FAQs" eyebrow="Questions? We have answers." />);

    expect(screen.getAllByRole('heading')).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('FAQs');
    expect(screen.getByText('Questions? We have answers.').tagName).toBe('P');
  });

  it('renders the description and alignment only when provided', () => {
    const { container } = render(
      <SectionHeading title="News" description="Latest updates" align="center" />,
    );

    expect(screen.getByText('Latest updates')).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('heading', 'center');
  });

  it('forces the dark theme with tone="onDark"', () => {
    const { container } = render(<SectionHeading title="Mission" tone="onDark" />);

    expect(container.firstElementChild).toHaveAttribute('data-theme', 'dark');
  });
});
