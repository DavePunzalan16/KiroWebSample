import type { ReactNode } from "react";

/** A navigation link item used in the Navbar */
export interface NavLinkItem {
  href: string;
  label: string;
}

/** Props for the reusable Button component */
export interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
}
