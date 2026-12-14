/**
 * Formats a date into a human-readable relative string.
 * @param date - The date to format
 * @returns A string like "2 days ago" or "just now"
 * @example
 * formatRelativeDate(new Date(Date.now() - 86400000)) // "1 day ago"
 */
export function formatRelativeDate(date: Date): string {
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "just now";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

/**
 * Merges class names, filtering out falsy values.
 * Useful for conditionally applying Tailwind CSS classes.
 * @param classes - Class strings to merge
 * @returns A single space-separated class string
 * @example
 * cn("px-4", isActive && "bg-blue-600") // "px-4 bg-blue-600" or "px-4"
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
