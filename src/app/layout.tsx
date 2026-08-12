import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces, Inter } from "next/font/google";
import { headers } from "next/headers";
import { PaddleProvider } from "@/components/pro/PaddleProvider";
import { PrintProtection } from "@/components/PrintProtection";
import "@/styles/globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LnkBox",
  description: "Interactive web profiles and CVs",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The nonce is generated in the middleware (x-nonce) and required by the
  // CSP for inline scripts. This inline theme script runs before hydration
  // to avoid a flash of the wrong color scheme.
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-stone-100 font-sans text-stone-900 antialiased dark:bg-stone-950 dark:text-stone-100">
        {/* suppressHydrationWarning: browsers hide the `nonce` attribute of
            <script>/<style> from getAttribute(), so React sees `nonce=""` in
            the DOM during hydration and reports a benign mismatch even though
            the CSP nonce is present and active. */}
        <script
          nonce={nonce}
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("lnkbox:theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})();`,
          }}
        />
        <PrintProtection />
        <PaddleProvider />
        {children}
        <footer className="border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950">
          <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
            <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
              © 2026 LnkBox
            </span>
            <nav className="flex items-center gap-5">
              <Link
                href="/terms"
                className="font-mono text-xs text-stone-400 transition-colors hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300"
              >
                Terms
              </Link>
              <Link
                href="/privacy"
                className="font-mono text-xs text-stone-400 transition-colors hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300"
              >
                Privacy
              </Link>
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
