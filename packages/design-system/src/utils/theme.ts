import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// CSS class merger helper
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Runtime theme color overrides
export interface ThemeOverride {
  primaryColor?: string;
  fontFamily?: string;
  blackPrimary?: string;
  grayPrimary?: string;
  yellowPrimary?: string;
}

export function applyTheme(config: ThemeOverride) {
  const root = document.documentElement;

  if (config.primaryColor) {
    root.style.setProperty('--color-blue-primary-val', config.primaryColor);
  }
  if (config.fontFamily) {
    root.style.setProperty('--font-primary-family', config.fontFamily);
  }
  if (config.blackPrimary) {
    root.style.setProperty('--color-black-primary-val', config.blackPrimary);
  }
  if (config.grayPrimary) {
    root.style.setProperty('--color-gray-primary-val', config.grayPrimary);
  }
  if (config.yellowPrimary) {
    root.style.setProperty('--color-yellow-primary-val', config.yellowPrimary);
  }
}
