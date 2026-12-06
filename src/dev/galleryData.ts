/**
 * DEV-ONLY sample data for the component gallery (/__gallery). Never shipped: the gallery route
 * is registered only when import.meta.env.DEV is true. Real pages take all text from content.
 */
import type { ImageContent } from '@/types/content';

export const avatar: ImageContent = {
  src: '/images/avatar-1-144.webp',
  srcSet: [
    { src: '/images/avatar-1-72.webp', width: 72 },
    { src: '/images/avatar-1-144.webp', width: 144 },
  ],
  alt: '',
  width: 72,
  height: 72,
};

export const servicePhoto: ImageContent = {
  src: '/images/service-ground-investigation-1024.webp',
  srcSet: [
    { src: '/images/service-ground-investigation-640.webp', width: 640 },
    { src: '/images/service-ground-investigation-1024.webp', width: 1024 },
  ],
  alt: 'Drilling rig on a desert site',
  width: 1024,
  height: 434,
};

/** Icon exports are pending, so this shows ContentImage's placeholder at the right size. */
export const pendingIcon: ImageContent = {
  src: '/images/icon-pending.webp',
  alt: '',
  width: 72,
  height: 72,
};

export const features = [
  { id: 'mission', title: 'Our mission', text: 'Reliable, accurate and timely testing services.' },
  { id: 'vision', title: 'Our vision', text: 'A trusted partner in geotechnical testing.' },
  { id: 'values', title: 'Our core values', text: 'Integrity, accuracy, quality and safety.' },
];

export const services = [
  'Ground investigation',
  'Laboratory testing',
  'Drilling services',
  'Environmental analyses',
  'Petroleum testing',
  'Food analysis',
];

export const faqs = Array.from({ length: 4 }, (_, index) => ({
  id: `faq-${String(index + 1)}`,
  question: `Sample question ${String(index + 1)}?`,
  answer:
    'Sample answer text that wraps across several lines to show the open state, its light-blue panel and comfortable reading width.',
}));

export const testimonials = Array.from({ length: 6 }, (_, index) => ({
  id: `t-${String(index + 1)}`,
  name: `Client ${String(index + 1)}`,
  quote: 'The team delivered accurate results on time and explained every finding clearly.',
}));
