import { NextIntlClientProvider } from "next-intl";
import { NotFoundContent } from "@/components/layout/NotFoundContent";
import { routing } from "@/i18n/routing";
import messages from "@/messages/pt.json";

export default function RootNotFound() {
  return (
    <NextIntlClientProvider locale={routing.defaultLocale} messages={messages}>
      <NotFoundContent locale={routing.defaultLocale} />
    </NextIntlClientProvider>
  );
}
