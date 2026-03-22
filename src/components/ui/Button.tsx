'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
  disabled?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export function Button({
  className = '',
  variant = 'primary',
  size = 'md',
  style,
  children,
  disabled,
  onClick,
  type = 'button',
}: ButtonProps) {
  const sizeMap = {
    sm: { padding: '6px 14px', fontSize: 'var(--text-sm)' },
    md: { padding: '10px 20px', fontSize: 'var(--text-base)' },
    lg: { padding: '13px 28px', fontSize: 'var(--text-lg)' },
  };

  const cssClass =
    variant === 'primary'     ? 'btn-primary' :
    variant === 'ghost'       ? 'btn-ghost'   :
    variant === 'destructive' ? 'btn-primary'  : // destructive uses danger colour via style
    'btn-ghost';

  const extraStyle: React.CSSProperties = {
    ...sizeMap[size],
    ...(variant === 'destructive' ? { background: 'var(--danger)' } : {}),
    opacity: disabled ? 0.5 : 1,
    cursor: disabled ? 'not-allowed' : 'pointer',
    ...style,
  };

  return (
    <motion.button
      type={type}
      whileHover={disabled ? {} : { translateY: -1 }}
      whileTap={disabled ? {} : { scale: 0.97 }}
      className={`${cssClass} ${className}`}
      style={extraStyle}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </motion.button>
  );
}
