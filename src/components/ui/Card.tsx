import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
  glass?: boolean;
}

export function Card({
  children,
  className,
  hoverable = false,
  glass = false,
  ...rest
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-subtle shadow-card transition-all duration-200',
        glass ? 'bg-glass' : 'bg-surface',
        hoverable && 'hover:-translate-y-0.5 hover:shadow-card-hover hover:border-strong',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
