import Link from "next/link";

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2">
      <span className="flex h-6 w-6 items-center justify-center rounded-sm border border-stone-900 font-serif text-sm font-semibold text-stone-900 dark:border-stone-100 dark:text-stone-100">
        L
      </span>
      <span className="font-serif text-lg text-stone-900 dark:text-stone-100">LnkBox</span>
    </Link>
  );
}
