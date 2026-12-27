import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import { Button, ButtonLink } from './Button';

describe('Button', () => {
  it('is a real button (type="button" by default) that runs its action', async () => {
    const onClick = vi.fn();
    renderWithProviders(<Button onClick={onClick}>Send</Button>);
    const button = screen.getByRole('button', { name: 'Send' });

    expect(button).toHaveAttribute('type', 'button');
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it.each(['primary', 'outline', 'chip'] as const)('applies the %s variant', (variant) => {
    renderWithProviders(<Button variant={variant}>Go</Button>);

    expect(screen.getByRole('button', { name: 'Go' })).toHaveClass('button', variant);
  });

  it('adds a decorative trailing icon without changing the accessible name', () => {
    renderWithProviders(<Button icon="arrow-outward">Contact with us</Button>);
    const button = screen.getByRole('button', { name: 'Contact with us' });

    expect(button.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});

describe('ButtonLink', () => {
  it('navigates with a router link styled as a button', () => {
    renderWithProviders(
      <ButtonLink href="/drilling" variant="primary" fullWidth>
        Contact with us
      </ButtonLink>,
    );
    const link = screen.getByRole('link', { name: 'Contact with us' });

    expect(link).toHaveAttribute('href', '/drilling');
    expect(link).toHaveClass('button', 'primary', 'fullWidth');
  });

  it('keeps SmartLink safety for external links', () => {
    renderWithProviders(<ButtonLink href="https://maps.google.com">Get direction</ButtonLink>);

    expect(screen.getByRole('link', { name: /Get direction/ })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
  });
});
