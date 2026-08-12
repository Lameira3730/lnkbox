"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    Paddle?: {
      Environment: { set: (env: "sandbox" | "live") => void };
      Initialize: (options: { token: string }) => void;
      Checkout: {
        open: (options: { transactionId: string }) => void;
      };
    };
  }
}

const PADDLE_SCRIPT_SRC = "https://cdn.paddle.com/paddle/v2/paddle.js";

/**
 * Loads Paddle.js and initializes it with the client-side token.
 *
 * Paddle.js must be present on the page that a checkout payment link points
 * to: the default payment link (e.g. http://localhost:3000) plus the ?_ptxn=
 * query parameter. When the browser lands on that URL, Paddle.js detects the
 * parameter and opens the checkout overlay automatically — no redirect to a
 * separate checkout domain needed. Since the payment link points at the app
 * root, this loader lives in the root layout.
 *
 * Initialization is skipped until NEXT_PUBLIC_PADDLE_CLIENT_TOKEN is set, so
 * the app keeps working before Paddle is configured.
 */
export function PaddleProvider() {
  useEffect(() => {
    const token = process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN;
    if (!token) return;

    const isSandbox = process.env.NEXT_PUBLIC_PADDLE_ENV === "sandbox";

    const init = () => {
      const paddle = window.Paddle;
      if (!paddle) return;
      paddle.Environment.set(isSandbox ? "sandbox" : "live");
      paddle.Initialize({ token });
    };

    if (window.Paddle) {
      init();
      return;
    }

    const script = document.createElement("script");
    script.src = PADDLE_SCRIPT_SRC;
    script.async = true;
    script.onload = init;
    document.head.appendChild(script);
  }, []);

  return null;
}
