"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CartNavLink } from "@/components/cart-nav-link";
import { LocaleToggle } from "@/components/locale-toggle";
import { useLocale, type Locale } from "@/lib/i18n";

const COPY: Record<Locale, {
  collection: string;
  custom: string;
  track: string;
  cta: string;
  studio: string;
  openNav: string;
  home: string;
}> = {
  en: {
    collection: "Collection",
    custom: "Custom artwork",
    track: "Track order",
    cta: "Start custom",
    studio: "WHEAT STRAW ART STUDIO",
    openNav: "Open navigation",
    home: "MAIYU home",
  },
  zh: {
    collection: "作品集",
    custom: "定制作品",
    track: "订单查询",
    cta: "开始定制",
    studio: "麦秆画艺术工作室",
    openNav: "打开导航",
    home: "麦语首页",
  },
};

export function SiteHeader() {
  const locale = useLocale();
  const copy = COPY[locale];

  useEffect(() => {
    document.documentElement.lang = locale === "zh" ? "zh-CN" : "en";
  }, [locale]);

  const navigation = [
    { href: "/collection", label: copy.collection },
    { href: "/customize", label: copy.custom },
    { href: "/track-order", label: copy.track },
  ];

  return (
    <header className="site-header">
      <div className="container nav-shell">
        <Link className="brand" href="/" aria-label={copy.home}>
          <span className="brand-seal" aria-hidden="true">麦</span>
          <span className="brand-copy">
            <strong>麦语 MAIYU</strong>
            <small>{copy.studio}</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href}>{item.label}</Link>
          ))}
          <CartNavLink />
          <LocaleToggle />
        </nav>

        <Link className="nav-cta" href="/customize">{copy.cta}</Link>

        <details className="mobile-menu">
          <summary>
            <span className="menu-icon" aria-hidden="true"><i /><i /></span>
            <span className="sr-only">{copy.openNav}</span>
          </summary>
          <nav className="mobile-menu-panel" aria-label="Mobile navigation">
            {navigation.map((item) => (
              <Link key={item.href} href={item.href}>{item.label}</Link>
            ))}
            <CartNavLink />
            <Link className="mobile-cta" href="/customize">{copy.cta}</Link>
            <LocaleToggle className="locale-toggle-mobile" />
          </nav>
        </details>
      </div>
    </header>
  );
}
