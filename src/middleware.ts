import createMiddleware from "next-intl/middleware";
import { type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { updateSession } from "@/lib/supabase/middleware";

const handleI18nRouting = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  const routingResponse = handleI18nRouting(request);
  return updateSession(request, routingResponse);
}

export const config = {
  matcher: [
    "/((?!api(?:/|$)|callback(?:/|$)|sitemap\\.xml$|robots\\.txt$|_next(?:/|$)|_vercel(?:/|$)|.*\\..*).*)",
  ],
};
