import { NotFoundContent } from "@/components/layout/NotFoundContent";

export default async function NotFound({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return <NotFoundContent locale={locale} />;
}