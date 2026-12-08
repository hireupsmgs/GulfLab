import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import type { CommonContent } from '@/types/content';
import { SiteMenu } from './SiteMenu';

const language: CommonContent['header']['language'] = {
  label: 'Language',
  comingSoon: 'Coming soon',
  options: [{ locale: 'en', label: 'EN', available: true }],
};

const labels = { menu: 'Site menu', open: 'Open menu', close: 'Close menu' };
const nav = [
  { label: 'Home', href: '/' },
  { label: 'Drilling', href: '#drilling' },
];

function setup() {
  renderWithProviders(<SiteMenu nav={nav} language={language} labels={labels} />);
  const trigger = screen.getByRole('button', { name: 'Open menu' });
  const dialog = screen.getByRole('dialog', { hidden: true });
  return { trigger, dialog };
}

describe('SiteMenu', () => {
  it('opens a named modal dialog and reflects state on the trigger', async () => {
    const { trigger, dialog } = setup();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveAttribute('aria-controls', dialog.id);

    await userEvent.click(trigger);

    expect(dialog).toHaveAttribute('open');
    expect(screen.getByRole('dialog', { name: 'Site menu' })).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('navigation', { name: 'Site menu' })).toBeInTheDocument();
  });

  it('closes with the close button and returns focus to the trigger', async () => {
    const { trigger, dialog } = setup();
    await userEvent.click(trigger);

    await userEvent.click(screen.getByRole('button', { name: 'Close menu' }));

    expect(dialog).not.toHaveAttribute('open');
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes when a link is chosen', async () => {
    const { trigger, dialog } = setup();
    await userEvent.click(trigger);

    await userEvent.click(screen.getByRole('link', { name: 'Drilling' }));

    expect(dialog).not.toHaveAttribute('open');
  });

  it('closes on a backdrop click but not on a click inside the panel', async () => {
    const { trigger, dialog } = setup();
    await userEvent.click(trigger);

    await userEvent.click(screen.getByRole('navigation', { name: 'Site menu' }));
    expect(dialog).toHaveAttribute('open');

    await userEvent.click(dialog);
    expect(dialog).not.toHaveAttribute('open');
  });

  it('shows Customer Login and download in the menu, and closes when one is chosen', async () => {
    const actions = {
      login: { label: 'Customer login', href: '/customer-login' },
      download: { label: 'Download profile', href: '/downloads/profile.pdf' },
    };
    renderWithProviders(
      <SiteMenu nav={nav} actions={actions} language={language} labels={labels} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const dialog = screen.getByRole('dialog', { name: 'Site menu' });

    expect(screen.getByRole('link', { name: 'Download profile' })).toHaveAttribute('download');
    await userEvent.click(screen.getByRole('link', { name: 'Customer login' }));
    expect(dialog).not.toHaveAttribute('open');
  });
});
