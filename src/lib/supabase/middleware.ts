import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";

/**
 * Per-request Content-Security-Policy with a nonce.
 *
 * The nonce is a fresh UUID per request (edge-safe, Web Crypto). It is
 * propagated two ways:
 * - on the request headers (`x-nonce`), so Next.js applies it to its own
 *   inline scripts — the documented mechanism for CSP + nonce in the App
 *   Router;
 * - on the response headers (`x-nonce` + the CSP itself), so pages can read
 *   it via `headers()` to nonce their own inline scripts (see layout.tsx).
 *
 * In development the webpack runtime executes modules via `eval()` (the
 * `eval-source-map` devtool), so `'unsafe-eval'` and the HMR WebSocket are
 * allowed ONLY when NODE_ENV === "development". Production keeps the strict
 * policy — prod bundles never rely on eval.
 */
function buildCsp(nonce: string): string {
  const isDev = process.env.NODE_ENV === "development";
  const scriptSrc = isDev
    ? `'self' 'nonce-${nonce}' 'unsafe-eval' https://cdn.paddle.com https://sandbox-cdn.paddle.com`
    : `'self' 'nonce-${nonce}' https://cdn.paddle.com https://sandbox-cdn.paddle.com`;
  const connectSrc = isDev
    ? "'self' https://*.supabase.co ws://localhost:* http://localhost:* https://*.paddle.com https://api.paddle.com https://sandbox-api.paddle.com"
    : "'self' https://*.supabase.co https://*.paddle.com https://api.paddle.com https://sandbox-api.paddle.com";
  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://cdn.paddle.com https://sandbox-cdn.paddle.com",
    "img-src 'self' blob: data: https: https://cdn.paddle.com https://sandbox-cdn.paddle.com",
    "font-src 'self' data: https://cdn.paddle.com https://sandbox-cdn.paddle.com",
    `connect-src ${connectSrc}`,
    "frame-src 'self' blob: https://buy.paddle.com https://sandbox-buy.paddle.com",
    "worker-src 'self' blob:",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
  ].join("; ");
}

function cloneNextResponse(response: NextResponse): NextResponse {
  const clone = response.clone();
  return new NextResponse(clone.body, clone);
}

export async function updateSession(request: NextRequest, baseResponse?: NextResponse) {
  // CSP + nonce are computed before the Supabase client so that every
  // rebuilt response keeps the header overrides (see setAll below).
  const nonce = crypto.randomUUID();
  const csp = buildCsp(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  let supabaseResponse = baseResponse
    ? cloneNextResponse(baseResponse)
    : NextResponse.next({ request: { headers: requestHeaders } });

  if (baseResponse) {
    const overriddenHeaders = new Set(
      (supabaseResponse.headers.get("x-middleware-override-headers") ?? "")
        .split(",")
        .filter(Boolean)
    );
    overriddenHeaders.add("x-nonce");
    supabaseResponse.headers.set(
      "x-middleware-override-headers",
      [...overriddenHeaders].join(",")
    );
    supabaseResponse.headers.set("x-middleware-request-x-nonce", nonce);
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          const next = baseResponse
            ? cloneNextResponse(supabaseResponse)
            : NextResponse.next({ request: { headers: requestHeaders } });
          cookiesToSet.forEach(({ name, value, options }) =>
            next.cookies.set(name, value, {
              httpOnly: true,
              secure: process.env.NODE_ENV === "production",
              sameSite: "lax",
              path: "/",
              ...options,
            })
          );
          supabaseResponse = next;
        },
      },
    }
  );

  // Refresca a sessão se necessário.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const locale = routing.locales.find(
    (candidate) =>
      pathname === `/${candidate}` || pathname.startsWith(`/${candidate}/`)
  );
  const pathWithoutLocale = locale
    ? pathname.slice(locale.length + 1) || "/"
    : pathname;
  const isAccountRoute =
    pathWithoutLocale === "/account" ||
    pathWithoutLocale.startsWith("/account/");
  const isLoginRoute = pathWithoutLocale === "/login";

  // Apply security headers before any auth redirect so refreshed Supabase
  // cookies, CSP and nonce are retained whichever response is returned.
  supabaseResponse.headers.set("x-nonce", nonce);
  supabaseResponse.headers.set("Content-Security-Policy", csp);

  if (isAccountRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale ?? routing.defaultLocale}/login`;
    url.searchParams.set(
      "next",
      locale ? pathname : `/${routing.defaultLocale}${pathname}`
    );
    return NextResponse.redirect(url, { headers: supabaseResponse.headers });
  }

  if (isLoginRoute && user) {
    const url = request.nextUrl.clone();
    url.pathname = `/${locale ?? routing.defaultLocale}/account`;
    url.search = "";
    return NextResponse.redirect(url, { headers: supabaseResponse.headers });
  }

  return supabaseResponse;
}
