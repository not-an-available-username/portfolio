import type { ReactNode } from 'react';
import { useSystem } from '../../lib/system';

type Props = {
  children: ReactNode;
  variant?: 'solid' | 'alt' | 'red';
  size?: 'md' | 'sm' | 'lg';
  href?: string;
  external?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  className?: string;
  icon?: ReactNode;
  /** For links: save the file instead of navigating (value = suggested filename). */
  download?: string;
  /** trailing arrow (default on) */
  arrow?: boolean;
};

const Arrow = () => (
  <svg className="cy-btn__arrow" viewBox="0 0 18 18" aria-hidden="true">
    <path d="M2 9h12M9 3l6 6-6 6" stroke="currentColor" strokeWidth="2.6" fill="none" strokeLinecap="square" />
  </svg>
);

/** Solid, angular, layered-shadow button. Yellow by default; cyan ("alt") or red for secondary actions. */
export function CyberButton({ children, variant = 'solid', size = 'md', href, external, onClick, type = 'button', disabled, className = '', icon, download, arrow = true }: Props) {
  const { sfx } = useSystem();
  const cls = `cy-btn cy-btn--${variant} cy-btn--${size} ${className}`;
  const inner = (
    <>
      <span className="cy-btn__face">
        {icon}
        <span className="cy-btn__text" data-text={typeof children === 'string' ? children : undefined}>
          {children}
        </span>
        {arrow && <Arrow />}
      </span>
    </>
  );
  const click = () => {
    sfx('click');
    onClick?.();
  };
  if (href)
    return (
      <a className={cls} href={href} download={download} onClick={click} onMouseEnter={() => sfx('hover')} {...(external ? { target: '_blank', rel: 'noreferrer noopener' } : {})}>
        {inner}
      </a>
    );
  return (
    <button className={cls} type={type} onClick={click} onMouseEnter={() => sfx('hover')} disabled={disabled}>
      {inner}
    </button>
  );
}
