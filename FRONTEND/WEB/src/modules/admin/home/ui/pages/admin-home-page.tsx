"use client";

import { Main } from "@/components/layout/main";
import { useLanguage } from "@/shared/language/language";
import { MarketOverview } from "../market-overview";

export function AdminHomePage() {
  const { t } = useLanguage();

  return (
    <Main id="content" className="space-y-5">
      <h1 className="text-2xl font-bold tracking-tight">{t("dashboard")}</h1>
      <MarketOverview />
    </Main>
  );
}
