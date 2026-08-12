import type { ButtonHTMLAttributes, ReactNode } from "react";
import { contrastTextColor } from "@/lib/color";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "outline" | "danger";
  accentColor?: string;
}

export function Button({
  children,
  type = "button",
  variant = "primary",
  accentColor,
  className = "",
  ...props
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 dark:focus-visible:outline-stone-100";
  const styles =
    variant === "primary"
      ? accentColor
        ? "border-transparent hover:opacity-90"
        : "border-stone-900 bg-stone-900 text-white hover:bg-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
      : variant === "danger"
        ? "border-red-300 bg-white text-red-600 hover:border-red-400 hover:bg-red-50 hover:text-red-700 dark:border-red-900 dark:bg-stone-900 dark:text-red-400 dark:hover:border-red-800 dark:hover:bg-red-950/30 dark:hover:text-red-300"
        : "border-stone-300 bg-white text-stone-700 hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100";

  return (
    <button
      type={type}
      className={`${base} ${styles} ${className}`}
      style={
        variant === "primary" && accentColor
          ? {
              backgroundColor: accentColor,
              color: contrastTextColor(accentColor),
            }
          : undefined
      }
      {...props}
    >
      {children}
    </button>
  );
}
