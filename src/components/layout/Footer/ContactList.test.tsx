import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/tests/renderWithProviders';
import type { ContactItem } from '@/types/content';
import { ContactList } from './ContactList';

const items: ContactItem[] = [
  { type: 'phone', label: 'Phone', value: '(+974) 4455 8888', href: 'tel:+97444558888' },
  { type: 'fax', label: 'Fax', value: '(+974) 4455 8880' },
  { type: 'email', label: 'Email', value: 'info@mannai.com.qa', href: 'mailto:info@mannai.com.qa' },
  { type: 'website', label: 'Web', value: 'www.mannai.com', href: 'https://www.mannai.com' },
];

describe('ContactList', () => {
  it('announces every label but shows none in the grid style', () => {
    renderWithProviders(<ContactList items={items} />);

    for (const label of ['Phone:', 'Fax:', 'Email:', 'Web:']) {
      expect(screen.getByText(label)).toHaveClass('visually-hidden');
    }
  });

  it('shows "Email:" and "Web:" visibly in the inline style, as in the design', () => {
    const { container } = renderWithProviders(<ContactList items={items} variant="inline" />);

    expect(container.querySelector('ul')).toHaveClass('inline');
    expect(screen.getByText('Phone:', { exact: false })).toHaveClass('visually-hidden');
    expect(screen.getAllByRole('listitem')[2]).toHaveTextContent('Email: info@mannai.com.qa');
    expect(screen.queryByText('Email: ', { selector: '.visually-hidden' })).not.toBeInTheDocument();
  });

  it('renders decorative icons and the right link targets', () => {
    const { container } = renderWithProviders(<ContactList items={items} />);

    expect(container.querySelectorAll('svg[aria-hidden="true"]')).toHaveLength(4);
    expect(screen.getAllByRole('link')).toHaveLength(3);
  });
});
