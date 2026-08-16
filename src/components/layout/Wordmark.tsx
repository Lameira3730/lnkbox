import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export async function Wordmark({ href = "/" }: { href?: string }) {
  const t = await getTranslations("Global");

  return (
    <Link
      href={href}
      aria-label={t("homeLabel")}
      className="inline-flex h-10 items-center gap-2 rounded-md pr-1 outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-stone-600 dark:focus-visible:ring-offset-stone-950"
    >
      <Image
        src="/Icon.svg"
        alt=""
        width={32}
        height={32}
        priority
        className="dark:invert"
      />
      <span className="font-serif text-lg leading-none text-stone-900 dark:text-stone-100">
        LnkBox
      </span>
    </Link>
  );
}
