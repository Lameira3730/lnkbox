import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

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

export async function updateSession(request: NextRequest) {
  // CSP + nonce are computed before the Supabase client so that every
  // rebuilt response keeps the header overrides (see setAll below).
  const nonce = crypto.randomUUID();
  const csp = buildCsp(nonce);
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);

  let supabaseResponse = NextResponse.next({
    request: { headers: requestHeaders },
  });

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
          // Rebuild the response from the request — but keep the modified
          // headers so x-nonce survives for downstream inline scripts.
          const next = NextResponse.next({
            request: { headers: requestHeaders },
          });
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

  // Refresca a sessão se necessário
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // Rotas de conta exigem sessão; login rejeita sessão ativa.
  // O /callback com um code OAuth passa SEMPRE (mesmo com sessão ativa):
  // o código é trocado e a sessão atualizada — se o intercetarmos aqui,
  // o novo login é descartado e o utilizador "entra" com a sessão antiga.
  const isAccountRoute = pathname.startsWith("/account");
  const isLoginRoute = pathname === "/login";
  const isCallbackRoute =
    pathname === "/callback" && !request.nextUrl.searchParams.has("code");

  if (isAccountRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if ((isLoginRoute || isCallbackRoute) && user) {
    const url = request.nextUrl.clone();
    url.pathname = "/account";
    return NextResponse.redirect(url);
  }

  // Response headers are applied last: setAll may have rebuilt
  // supabaseResponse above, and the final object is what reaches the client.
  supabaseResponse.headers.set("x-nonce", nonce);
  supabaseResponse.headers.set("Content-Security-Policy", csp);

  return supabaseResponse;
}
