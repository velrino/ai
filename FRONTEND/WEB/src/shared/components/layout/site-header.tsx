"use client";

import Link from "next/link";
import { Layers, House, type LucideIcon } from "lucide-react";
import { LanguageSwitch } from "@/shared/language/language-switch";
import { ContextSwitcherModal } from "@/shared/dashboard/context-switcher-modal";
import { Button } from "@/shared/components/ui/button";
import { useLanguage } from "@/shared/language/language";
import { ThemeSwitch } from "../theme-switch";

export function SiteHeader({
  showLogin = false,
  dashboard = false,
  theme = true,
  icon: Icon = Layers,
  title,
  accent = "text-orange-600",
}: {
  showLogin?: boolean;
  theme?: boolean;
  dashboard?: boolean;
  icon?: LucideIcon;
  title?: string;
  accent?: string;
}) {
  const { t, href } = useLanguage();
  return (
    <header className="@container/content mx-auto flex min-h-20 max-w-7xl flex-wrap items-center justify-between gap-2 px-3 sm:px-8">
      <Link
        href={href("/")}
        aria-label={t("back")}
        className="flex items-center gap-2 font-semibold tracking-tight"
      >
        <Icon className={`size-6 ${accent}`} />
        <span className="hidden sm:inline">{title ?? t("title")}</span>
      </Link>
      <nav className="flex min-w-0 items-center gap-1 sm:gap-3">
        <ContextSwitcherModal />
        <LanguageSwitch />
        {dashboard && (
          <>
            {theme && <ThemeSwitch />}
            <Button asChild variant="ghost" size="icon">
              <Link aria-label={t("back")} href={href("/")}>
                <House />
              </Link>
            </Button>
          </>
        )}
        {showLogin && (
          <Button asChild variant="outline" className="px-2">
            <Link href={href("/login/")}>{t("login")}</Link>
          </Button>
        )}
      </nav>
    </header>
  );
}
