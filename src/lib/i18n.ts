"use client";

import { useSyncExternalStore } from "react";

export type Locale = "en" | "zh";

export const LOCALE_STORAGE_KEY = "maiyu-locale-v1";

let cachedLocale: Locale | null = null;
const listeners = new Set<() => void>();

function readLocale(): Locale {
  try {
    return window.localStorage.getItem(LOCALE_STORAGE_KEY) === "zh" ? "zh" : "en";
  } catch {
    return "en";
  }
}

export function subscribeLocale(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLocaleSnapshot(): Locale {
  if (cachedLocale === null) cachedLocale = readLocale();
  return cachedLocale;
}

export function getLocaleServerSnapshot(): Locale {
  return "en";
}

export function setLocale(locale: Locale) {
  cachedLocale = locale;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Storage can be unavailable; the current page still switches.
  }
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  }
  listeners.forEach((listener) => listener());
}

export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocaleSnapshot, getLocaleServerSnapshot);
}
