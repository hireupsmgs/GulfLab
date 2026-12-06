import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Accordion, type AccordionItem } from './Accordion';

const items: AccordionItem[] = [
  { id: 'q1', question: 'Do you test soil samples?', answer: 'Yes, in our Doha laboratory.' },
  { id: 'q2', question: 'How long do results take?', answer: 'Usually within five days.' },
];

function getDetails(question: string) {
  const details = screen.getByText(question).closest('details');
  if (!details) throw new Error(`no <details> for "${question}"`);
  return details;
}

describe('Accordion', () => {
  it('renders each question as a native summary and keeps answers in the DOM', () => {
    const { container } = render(<Accordion items={items} />);

    expect(container.querySelectorAll('details > summary')).toHaveLength(2);
    expect(screen.getByText('Usually within five days.')).toBeInTheDocument();
  });

  it('opens the default item only', () => {
    render(<Accordion items={items} defaultOpenId="q1" />);

    expect(getDetails('Do you test soil samples?')).toHaveAttribute('open');
    expect(getDetails('How long do results take?')).not.toHaveAttribute('open');
  });

  it('toggles an item when its summary is activated', async () => {
    render(<Accordion items={items} />);
    const details = getDetails('How long do results take?');

    await userEvent.click(screen.getByText('How long do results take?'));
    expect(details).toHaveAttribute('open');

    await userEvent.click(screen.getByText('How long do results take?'));
    expect(details).not.toHaveAttribute('open');
  });

  it('groups items with a shared name so only one opens at a time, unless not exclusive', () => {
    const { container, rerender } = render(<Accordion items={items} />);
    const names = [...container.querySelectorAll('details')].map((d) => d.getAttribute('name'));
    expect(names[0]).toBeTruthy();
    expect(names[0]).toBe(names[1]);

    rerender(<Accordion items={items} exclusive={false} />);
    container.querySelectorAll('details').forEach((details) => {
      expect(details).not.toHaveAttribute('name');
    });
  });

  it('hides the chevron indicator from assistive technology', () => {
    const { container } = render(<Accordion items={items} />);

    container.querySelectorAll('summary svg').forEach((icon) => {
      expect(icon.closest('[aria-hidden="true"]')).not.toBeNull();
    });
  });
});
