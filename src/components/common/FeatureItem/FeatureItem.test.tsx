import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Card } from '@/components/common/Card/Card';
import { PersonBadge } from '@/components/common/PersonBadge/PersonBadge';
import type { ImageContent } from '@/types/content';
import { FeatureItem } from './FeatureItem';

const icon: ImageContent = { src: '/images/icon.webp', alt: '', width: 72, height: 72 };
const avatar: ImageContent = { src: '/images/avatar.webp', alt: '', width: 72, height: 72 };

describe('FeatureItem', () => {
  it('renders a decorative icon, a heading and the description', () => {
    const { container } = render(
      <FeatureItem icon={icon} title="Our mission" description="Reliable testing." />,
    );

    expect(screen.getByRole('heading', { level: 3, name: 'Our mission' })).toBeInTheDocument();
    expect(screen.getByText('Reliable testing.')).toBeInTheDocument();
    expect(container.querySelector('img')).toHaveAttribute('alt', '');
  });

  it('supports h4 headings, list items and the yellow accent', () => {
    const { container } = render(
      <ul>
        <FeatureItem
          as="li"
          headingLevel={4}
          accent
          icon={icon}
          title="Technical expertise"
          description="x"
        />
      </ul>,
    );

    expect(screen.getByRole('listitem')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 4 })).toBeInTheDocument();
    expect(container.querySelector('.accent')).toBeInTheDocument();
  });
});

describe('Card', () => {
  it('renders the chosen element and padding', () => {
    render(
      <Card as="article" padding="lg">
        Body
      </Card>,
    );

    expect(screen.getByRole('article')).toHaveClass('card', 'lg');
  });
});

describe('PersonBadge', () => {
  it('shows name and subtitle, and can credit a quote as a figcaption', () => {
    const { container } = render(
      <figure>
        <blockquote>Great service.</blockquote>
        <PersonBadge as="figcaption" avatar={avatar} name="Mirana Marci" subtitle="Client 04" />
      </figure>,
    );

    expect(container.querySelector('figcaption')).toHaveTextContent('Mirana MarciClient 04');
    expect(screen.getByText('Mirana Marci')).toHaveClass('name');
    expect(screen.getByText('Client 04')).toHaveClass('subtitle');
  });
});
