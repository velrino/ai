"use client";
import { Main } from "@/shared/components/layout/main";
import { Dashboard } from "../dashboard";
import { DashboardStatus } from "@/shared/dashboard/loading";
import { useDomain } from "@/shared/dashboard/use-domain-data";
import { useLanguage } from "@/shared/language/language";

export function DashboardPage() {
  const domain = useDomain();
  const { t, current } = useLanguage();
  return (
    <Main id="content" className="space-y-5">
      <h1 className="text-2xl font-bold tracking-tight">{t("dashboard")}</h1>
      {domain ? (
        <Dashboard key={domain + current.locale} domain={domain} />
      ) : (
        <DashboardStatus />
      )}
    </Main>
  );
}
