"use client";
import { AdminShell } from "@/shared/components/layout/admin-shell";
import { Main } from "@/shared/components/layout/main";
import { Dashboard } from "@/shared/dashboard/dashboard";
import { DashboardStatus } from "@/shared/dashboard/loading";
import { useDomain } from "@/shared/dashboard/use-domain-data";
import { useLanguage } from "@/shared/language/language";

export default function AdminPage() {
  const domain = useDomain();
  const { t, current } = useLanguage();
  return (
    <AdminShell>
      <Main id="content" className="space-y-5">
        <h1 className="text-2xl font-bold tracking-tight">{t("dashboard")}</h1>
        {domain ? (
          <Dashboard key={domain + current.locale} domain={domain} />
        ) : (
          <DashboardStatus />
        )}
      </Main>
    </AdminShell>
  );
}
