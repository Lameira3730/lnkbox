import type { CSSProperties, ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export function Card({ children, className = "", style }: CardProps) {
  return (
    <div
      className={`rounded-md border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900 ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}
