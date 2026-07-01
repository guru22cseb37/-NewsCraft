import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility to smartly merge Tailwind classes
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
