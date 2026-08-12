import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { CSSProperties } from "react";

interface MarkdownProps {
  children: string;
  /** Accent color used for links. */
  accent?: string;
}

export function Markdown({ children, accent }: MarkdownProps) {
  return (
    <div
      className="markdown text-sm leading-relaxed text-stone-700 dark:text-stone-300"
      style={{ "--markdown-accent": accent } as CSSProperties}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}
