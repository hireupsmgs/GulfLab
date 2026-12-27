import type { ReactNode } from 'react';

export interface LinkLabelProps {
  children: ReactNode;
  className?: string;
  /** For text that reads the same way in every language, e.g. phone numbers. */
  dir?: 'ltr';
}

/**
 * The text of a text link: a line draws under it on hover, keyboard focus and press, from the
 * start of the text (src/styles/interactions.css). Put it inside the link or button. The inner
 * element stays inline, so text over several lines is underlined line by line.
 */
export function LinkLabel({ children, className, dir }: LinkLabelProps) {
  return (
    <span className={className} dir={dir}>
      <span className="link-underline">{children}</span>
    </span>
  );
}
