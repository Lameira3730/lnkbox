"use client";

import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";

const PUBLIC_PAGE = /^\/p\//;
const EDITOR_PATH = "/account/editor";

/**
 * Adds print/copy protection CSS classes to <body> for protected routes.
 * Runs client-side only (useEffect), so the classes never appear in SSR HTML.
 * - .print-protected: @media print hides all content and shows a message.
 * - .copy-protected:  blocks text selection/copy (except inputs/textareas).
 */
export function PrintProtection() {
  const pathname = usePathname();

  useEffect(() => {
    const isProtected = PUBLIC_PAGE.test(pathname) || pathname === EDITOR_PATH;
    if (!isProtected) return;

    document.body.classList.add("print-protected", "copy-protected");
    return () => {
      document.body.classList.remove("print-protected", "copy-protected");
    };
  }, [pathname]);

  return null;
}
