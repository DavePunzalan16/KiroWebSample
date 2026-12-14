"use client";
import type { ButtonProps } from "@/types";
import { cn } from "@/lib/utils";

export default function Button({ children, onClick, variant = "primary", disabled = false }: ButtonProps) {
  const base = "px-4 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed";
  const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-400",
    ghost: "bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-300",
  };
  return (
    <button onClick={onClick} disabled={disabled} className={cn(base, variants[variant ?? "primary"])}>
      {children}
    </button>
  );
}
