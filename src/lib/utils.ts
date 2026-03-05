import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/** Merge tailwind classes */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Validate IMDb ID format (tt followed by 7 or 8 digits) */
export function isValidImdbId(id: string) {
  return /^tt\d{7,8}$/.test(id);
}
