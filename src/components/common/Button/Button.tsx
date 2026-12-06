import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Icon } from '@/components/common/Icon/Icon';
import type { IconName } from '@/components/common/Icon/icons';
import { SmartLink, type SmartLinkProps } from '@/components/common/SmartLink/SmartLink';
import { buttonClasses, type ButtonStyleProps } from './buttonClasses';
import styles from './Button.module.css';

interface ButtonContentProps {
  children: ReactNode;
  /** Decorative trailing icon (the label already names the action). */
  icon?: IconName;
}

function ButtonContent({ children, icon }: ButtonContentProps) {
  return (
    <>
      <span>{children}</span>
      {icon && <Icon name={icon} size="md" className={styles.icon} />}
    </>
  );
}

export type ButtonProps = ButtonStyleProps &
  ButtonContentProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

/** An action on this page (submit, open, toggle). For navigation use ButtonLink. */
export function Button({
  variant,
  fullWidth,
  className,
  icon,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={buttonClasses({ variant, fullWidth, className })} {...rest}>
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </button>
  );
}

export type ButtonLinkProps = ButtonStyleProps &
  ButtonContentProps &
  Omit<SmartLinkProps, 'className' | 'children' | 'nav'>;

/** Navigation styled as a button; gets SmartLink's routing and external-link safety. */
export function ButtonLink({
  variant,
  fullWidth,
  className,
  icon,
  children,
  ...rest
}: ButtonLinkProps) {
  return (
    <SmartLink className={buttonClasses({ variant, fullWidth, className })} {...rest}>
      <ButtonContent icon={icon}>{children}</ButtonContent>
    </SmartLink>
  );
}
