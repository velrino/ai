import { Assistant } from "@/modules/agent";
import { useLanguage } from "@/shared/language/language";
import { useDomainData } from "@/shared/dashboard/use-domain-data";
import { DashboardStatus } from "@/shared/dashboard/loading";
import { OverviewCharts } from "./overview-charts";
import { HistoryCharts } from "./history-charts";
import { DataTable } from "./data-table";
import { Button } from "@/shared/components/ui/button";
import type { DomainId, Overview } from "@/shared/dashboard/types";

export function Dashboard({ domain }: { domain: DomainId }) {
  const { state, retry } = useDomainData(domain);
  const { current, search, replaceQuery } = useLanguage();

  if (state.status !== "ready")
    return <DashboardStatus error={state.status === "error"} retry={retry} />;
  const { series, table, kpis } = state.data;
  const { title, caption, source, asOf, filter, history }: Overview =
    series.overview;
  const query = new URLSearchParams(search ?? "");
  const active = filter
    ? (kpis.find((k) => k.id === query.get(filter.query)) ?? kpis[0])
    : undefined;
  const rows = active
    ? table.rows.filter(
        (row) => Array.isArray(row.groups) && row.groups.includes(active.id),
      )
    : table.rows;
  return (
    <section className="space-y-4 pb-16">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        <p className="text-xs text-muted-foreground">
          {caption}{" "}
          {asOf && (
            <time dateTime={asOf}>
              {new Date(asOf).toLocaleString(current.locale, {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "UTC",
              })}{" "}
              UTC
            </time>
          )}
          {source && (
            <>
              {" "}
              ·{" "}
              <a href={source.href} className="underline underline-offset-2">
                {source.label}
              </a>
            </>
          )}
        </p>
      </div>
      <OverviewCharts overview={series.overview} />
      <HistoryCharts data={history} />
      {filter && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={filter.label}
        >
          {kpis.map((k) => (
            <Button
              key={k.id}
              size="sm"
              variant={k === active ? "default" : "outline"}
              aria-pressed={k === active}
              onClick={() => replaceQuery(filter.query, k.id)}
            >
              {k.label} · {k.value}
            </Button>
          ))}
        </div>
      )}
      <DataTable key={active?.id} data={{ ...table, rows }} />
      <Assistant dashboard={state.data} />
    </section>
  );
}
