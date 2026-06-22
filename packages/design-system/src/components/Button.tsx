import React from 'react';
import { cn } from '../index.js'; // Use relative import with extension for ESM compatibility

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
}

export function Button({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'px-6 py-2.5 rounded-full font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none',
        {
          'bg-blue-primary text-white-primary hover:shadow-lg hover:shadow-blue-primary/20':
            variant === 'primary',
          'bg-gray-primary text-black-primary hover:bg-gray-primary/80':
            variant === 'secondary',
          'border border-gray-primary text-black-primary hover:bg-gray-primary/10':
            variant === 'outline',
        },
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
