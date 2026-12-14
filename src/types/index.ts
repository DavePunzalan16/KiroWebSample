/** Props for a navigation link item */
export interface NavLinkItem {
  href: string;
  label: string;
}

/** Props for a reusable Button component */
export interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  disabled?: boolean;
}

/** Generic API response wrapper */
export interface ApiResponse<T> {
  data: T;
  error: string | null;
  status: number;
}
