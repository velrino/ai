"use client";

import Link from "next/link";
import { Globe, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/shared/language/language";

export function Brand() {
  const { t, href } = useLanguage();
  return (
    <Link
      href={href("/")}
      className="flex items-center gap-2 text-sm font-semibold tracking-tight sm:text-base"
    >
      <Layers className="size-7 text-orange-600" strokeWidth={2.5} />
      {t("title")}
    </Link>
  );
}

export function LanguageSwitch() {
  const { otherLocale, switchUrl } = useLanguage();
  return (
    <Button asChild variant="ghost" size="sm">
      <a
        href={switchUrl}
        lang={otherLocale}
        aria-label={otherLocale === "en" ? "English" : "Português (Brasil)"}
      >
        <Globe />
        {otherLocale === "en" ? "EN" : "PT"}
      </a>
    </Button>
  );
}

export function SiteHeader({ showLogin = false }) {
  const { t, href } = useLanguage();
  return (
    <header className="mx-auto flex h-20 w-full max-w-6xl items-center justify-between px-4 sm:px-8">
      <Brand />
      <nav className="flex items-center gap-1 sm:gap-4">
        <LanguageSwitch />
        {showLogin && (
          <Button asChild variant="outline">
            <Link href={href("/login/")}>{t("login")}</Link>
          </Button>
        )}
      </nav>
    </header>
  );
}
