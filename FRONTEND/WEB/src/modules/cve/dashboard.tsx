import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { SiteHeader } from "@/shared/components/layout/site-header";
import { ThemeProvider } from "@/shared/context/theme-provider";
import { useLanguage } from "@/shared/language/language";
import { useDomainData } from "@/shared/dashboard/use-domain-data";
import { DashboardStatus } from "@/shared/dashboard/loading";
import {
  TimeSeriesChart,
  InsightPanel,
} from "@/shared/dashboard/dashboard-widgets";
import { DataTable } from "@/shared/dashboard/data-table";

export default function SecurityDashboard() {
  const { state, retry } = useDomainData("cve");
  const { t, search } = useLanguage();
  const [filter, setFilter] = useState(() => {
    const q = new URLSearchParams(search ?? "").get("queue");
    return q === "critical" || q === "open" ? q : "total";
  });
  const data = state.status === "ready" ? state.data : null;
  return (
    <ThemeProvider>
      <div className="min-h-svh bg-muted/40 [--chart-accent:#0d9488]">
        <div className="border-b bg-background">
          <SiteHeader
            dashboard
            icon={ShieldCheck}
            title={t("security.title")}
            accent="text-teal-600"
          />
        </div>
        <main className="@container/content mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">
              {t("security.queue")}
            </h1>
            <span className="rounded border border-teal-600/40 px-2 py-1 font-mono text-xs text-teal-800 uppercase dark:text-teal-300">
              {t("sample")}
            </span>
          </div>
          {data ? (
            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
              <section className="min-w-0 space-y-4">
                <div
                  role="group"
                  aria-label={t("security.filter")}
                  className="grid grid-cols-2 overflow-hidden rounded-xl border bg-card sm:grid-cols-4"
                >
                  {data.kpis.map((k) => (
                    <button
                      key={k.id}
                      aria-pressed={filter === k.id}
                      onClick={() => setFilter(k.id)}
                      className="border-b-2 border-transparent p-4 text-left transition-colors hover:bg-muted aria-pressed:border-teal-500 aria-pressed:bg-teal-500/10 focus-visible:-outline-offset-2"
                    >
                      <span className="block text-xs font-medium">
                        {k.label}
                      </span>
                      <span
                        className={`mt-1 block font-mono text-3xl ${k.severity === "critical" ? "text-rose-600 dark:text-rose-400" : ""}`}
                      >
                        {k.value}
                      </span>
                    </button>
                  ))}
                </div>
                <DataTable
                  key={filter}
                  data={{
                    ...data.table,
                    rows: data.table.rows.filter(
                      (row) =>
                        filter === "total" ||
                        (filter === "critical"
                          ? row.isCritical
                          : row.state === filter),
                    ),
                  }}
                />
              </section>
              <aside className="grid min-w-0 gap-4 md:grid-cols-2 lg:grid-cols-1">
                <InsightPanel insight={data.insight} />
                <TimeSeriesChart data={data.series} type={data.chartType} />
              </aside>
            </div>
          ) : (
            <DashboardStatus error={state.status === "error"} retry={retry} />
          )}
        </main>
      </div>
    </ThemeProvider>
  );
}
