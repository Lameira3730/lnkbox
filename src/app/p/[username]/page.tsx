import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";

type SearchParams = Record<string, string | string[] | undefined>;

export default async function LegacyPublicCvPage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { username } = await params;
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(await searchParams)) {
    if (Array.isArray(value)) {
      value.forEach((item) => query.append(key, item));
    } else if (value !== undefined) {
      query.append(key, value);
    }
  }

  const queryString = query.toString();
  const destination = `/${routing.defaultLocale}/p/${encodeURIComponent(username)}`;

  redirect(queryString ? `${destination}?${queryString}` : destination);
}
