import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { NavDropdown, type NavDropdownProps } from './NavDropdown';

const items: NavDropdownProps['items'] = [
  {
    label: 'Ground investigation',
    href: '/ground-investigation',
    description: 'Soil conditions.',
    icon: 'stacks',
  },
  { label: 'Food analysis', href: '/food-analysis', description: 'Food safety.', icon: 'science' },
];
const feature = {
  badge: 'ISO/IEC 17025 Accredited',
  title: 'Enterprise Testing & Engineering Solutions',
  description: 'Supporting developments across the GCC.',
  link: { label: 'Explore All 40+ Test Methods', href: '/laboratory-testing' },
} satisfies NavDropdownProps['feature'];

function renderMega() {
  renderWithProviders(
    <>
      <NavDropdown label="Activity" items={items} feature={feature} />
      <p>Outside</p>
    </>,
  );
  return screen.getByRole('button', { name: 'Activity' });
}

describe('NavDropdown (Activity mega menu)', () => {
  it('starts closed and opens the feature card and described service links', async () => {
    const user = userEvent.setup();
    const button = renderMega();
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: /Ground investigation/ })).not.toBeInTheDocument();

    await user.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    const panel = document.getElementById(button.getAttribute('aria-controls') ?? '');
    if (!panel) throw new Error('panel missing');

    expect(within(panel).getByText('ISO/IEC 17025 Accredited')).toBeInTheDocument();
    expect(within(panel).getByText(feature.title)).toBeInTheDocument();
    expect(within(panel).getByRole('link', { name: /Explore All 40\+/ })).toHaveAttribute(
      'href',
      '/laboratory-testing',
    );
    const card = within(panel).getByRole('link', {
      name: /Ground investigation\s*Soil conditions/,
    });
    expect(card).toHaveAttribute('href', '/ground-investigation');
    // The icon is decorative.
    expect(card.querySelector('[data-icon="stacks"]')).toHaveAttribute('aria-hidden', 'true');
  });

  it('stays open while the panel is used, and closes on an outside click', async () => {
    const user = userEvent.setup();
    const button = renderMega();
    await user.click(button);

    await user.click(screen.getByText(feature.description));
    expect(button).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByText('Outside'));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes on Escape with focus back on the button, and after choosing a link', async () => {
    const user = userEvent.setup();
    const button = renderMega();

    await user.click(button);
    await user.keyboard('{Escape}');
    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(button).toHaveFocus();

    await user.click(button);
    await user.click(screen.getByRole('link', { name: /Food analysis/ }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('is keyboard operable: Enter opens it and Tab past the last link closes it', async () => {
    const user = userEvent.setup();
    const button = renderMega();

    button.focus();
    await user.keyboard('{Enter}');
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await user.tab(); // Explore link
    await user.tab(); // Ground investigation
    await user.tab(); // Food analysis
    expect(screen.getByRole('link', { name: /Food analysis/ })).toHaveFocus();
    await user.tab();
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });
});
