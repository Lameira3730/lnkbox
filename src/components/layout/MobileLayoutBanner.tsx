"use client";

import { useState, useEffect } from "react";
import { X, Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";

export function MobileLayoutBanner() {
  const t = useTranslations("Global.mobileBanner");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Apenas mostrar se estiver em mobile (client-side check)
    const isMobile = /Mobi|Android/i.test(navigator.userAgent) || window.innerWidth < 640;
    if (isMobile) {
      setIsVisible(true);
    }
  }, []);

  if (!isVisible) return null;

  return (
    <div className="sm:hidden fixed bottom-6 inset-x-4 z-[100] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 p-4 rounded-xl shadow-xl shadow-stone-200/50 dark:shadow-none flex items-start gap-4">
        <div className="shrink-0 p-2 bg-stone-100 dark:bg-stone-800 rounded-lg text-stone-600 dark:text-stone-400">
          <Smartphone className="w-5 h-5" />
        </div>
        
        <div className="flex-1 pt-0.5">
          <p className="text-sm text-stone-600 dark:text-stone-300 leading-snug">
            {t("text")}
          </p>
        </div>

        <button 
          onClick={() => setIsVisible(false)} 
          className="shrink-0 p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-100 transition-colors"
          aria-label={t("close")}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
