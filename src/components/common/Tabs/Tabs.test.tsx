import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Tabs, type TabItem } from './Tabs';

const items: TabItem[] = [
  { id: 'ground', label: 'Ground investigation', panel: <p>Ground panel</p> },
  { id: 'lab', label: 'Laboratory testing', panel: <p>Lab panel</p> },
  { id: 'drill', label: 'Drilling services', panel: <p>Drill panel</p> },
];

function setup(props: Partial<Parameters<typeof Tabs>[0]> = {}) {
  render(<Tabs items={items} label="Our core services" {...props} />);
  const tab = (name: string) => screen.getByRole('tab', { name });
  return { tab };
}

describe('Tabs', () => {
  it('wires tablist, tabs and panels with ARIA', () => {
    const { tab } = setup();

    expect(screen.getByRole('tablist', { name: 'Our core services' })).toHaveAttribute(
      'aria-orientation',
      'horizontal', // matchMedia stand-in = mobile layout
    );
    const first = tab('Ground investigation');
    expect(first).toHaveAttribute('aria-selected', 'true');
    const panel = screen.getByRole('tabpanel', { name: 'Ground investigation' });
    expect(first).toHaveAttribute('aria-controls', panel.id);
    expect(panel).toHaveTextContent('Ground panel');
  });

  it('shows only the selected panel and uses roving tabindex', () => {
    const { tab } = setup({ defaultSelectedId: 'lab' });

    expect(tab('Laboratory testing')).toHaveAttribute('tabindex', '0');
    expect(tab('Ground investigation')).toHaveAttribute('tabindex', '-1');
    expect(screen.getByText('Lab panel')).toBeVisible();
    expect(screen.getByText('Ground panel').closest('[role="tabpanel"]')).toHaveAttribute('hidden');
  });

  it('selects a tab on click and reports the change', async () => {
    const onChange = vi.fn();
    const { tab } = setup({ onChange });

    await userEvent.click(tab('Drilling services'));

    expect(tab('Drilling services')).toHaveAttribute('aria-selected', 'true');
    expect(onChange).toHaveBeenCalledWith('drill');
  });

  it('moves selection and focus with arrow keys (wrapping), Home and End', async () => {
    const { tab } = setup();
    await userEvent.click(tab('Ground investigation'));

    await userEvent.keyboard('{ArrowDown}');
    expect(tab('Laboratory testing')).toHaveFocus();
    expect(tab('Laboratory testing')).toHaveAttribute('aria-selected', 'true');

    await userEvent.keyboard('{ArrowRight}{ArrowRight}');
    expect(tab('Ground investigation')).toHaveFocus(); // wrapped past the end

    await userEvent.keyboard('{ArrowUp}');
    expect(tab('Drilling services')).toHaveFocus(); // wrapped past the start

    await userEvent.keyboard('{Home}');
    expect(tab('Ground investigation')).toHaveFocus();

    await userEvent.keyboard('{End}');
    expect(tab('Drilling services')).toHaveFocus();
  });

  it('is a single Tab stop: Tab leaves the tab list for the panel content', async () => {
    render(
      <Tabs
        label="Services"
        items={[
          { id: 'a', label: 'A', panel: <a href="/a">Know more A</a> },
          { id: 'b', label: 'B', panel: <a href="/b">Know more B</a> },
        ]}
      />,
    );

    await userEvent.tab();
    expect(screen.getByRole('tab', { name: 'A' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Know more A' })).toHaveFocus();
  });
});
