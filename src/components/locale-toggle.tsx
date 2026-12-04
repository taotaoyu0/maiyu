"use client";

import { setLocale, useLocale } from "@/lib/i18n";

export function LocaleToggle({ className = "" }: { className?: string }) {
  const locale = useLocale();

  return (
    <div className={`locale-toggle${className ? ` ${className}` : ""}`} role="group" aria-label="Language / 语言">
      <button type="button" data-active={locale === "en"} aria-pressed={locale === "en"} onClick={() => setLocale("en")}>EN</button>
      <button type="button" data-active={locale === "zh"} aria-pressed={locale === "zh"} onClick={() => setLocale("zh")}>中文</button>
    </div>
  );
}
