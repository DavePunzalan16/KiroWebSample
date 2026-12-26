import type { ButtonHTMLAttributes, ReactNode } from "react";

/** A navigation link item used in the Navbar */
export interface NavLinkItem {
  href: string;
  label: string;
}

/**
 * Props for the reusable Button component.
 * Extends the native button element's props so callers can pass
 * `type`, `aria-label`, `className`, event handlers, and anything else
 * a plain `<button>` accepts.
 */
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children?: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
};
