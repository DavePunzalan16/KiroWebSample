/**
 * Formats a date into a human-readable relative string.
 * @param date - The date to format
 * @returns A string like "2 days ago", "3 hours ago", "5 minutes ago", or "just now"
 * @example
 * formatRelativeDate(new Date(Date.now() - 86400000)) // "1 day ago"
 * formatRelativeDate(new Date(Date.now() - 3600000))  // "1 hour ago"
 * formatRelativeDate(new Date(Date.now() - 60000))    // "1 minute ago"
 */
export function formatRelativeDate(date: Date): string {
  const diff = Date.now() - date.getTime();
  if (diff < 0) return "just now"; // future dates
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  const hours = Math.floor(diff / 3600000);
  if (hours < 24) return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  const days = Math.floor(diff / 86400000);
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

/**
 * Merges class names, filtering out falsy values.
 * Useful for conditionally applying Tailwind CSS classes.
 *
 * Note: this does NOT resolve Tailwind utility conflicts.
 * `cn("p-4", "p-8")` produces "p-4 p-8" and the CSS cascade determines which wins.
 * For conflict resolution, use tailwind-merge instead.
 *
 * @param classes - Class strings to merge
 * @returns A single space-separated class string
 * @example
 * cn("px-4", isActive && "bg-blue-600") // "px-4 bg-blue-600" or "px-4"
 */
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
