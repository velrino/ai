import { useCallback } from "react";
import { createRegistry, resolveDomain } from "@/lib/domains/registry";
import type {
  DomainId,
  DomainAdapter,
  Kpi,
  TableData,
  Insight,
} from "@/shared/dashboard/types";
import { useLanguage } from "@/shared/language/language";
import { useDashboardResource } from "./use-dashboard-resource";

export function useDomain() {
  const { search } = useLanguage();
  return search === null
    ? null
    : resolveDomain(new URLSearchParams(search).get("domain"));
}

export type DashboardData<D extends DomainId = DomainId> = {
  kpis: Kpi[];
  table: TableData;
  insight: Insight;
  chartType: DomainAdapter["chartType"];
  series: Awaited<
    ReturnType<ReturnType<typeof createRegistry>[D]["getSeries"]>
  >;
};

export function useDomainData<D extends DomainId>(
  domain: D,
): ReturnType<typeof useDashboardResource<DashboardData<D>>>;
export function useDomainData(domain: DomainId) {
  const { t } = useLanguage();
  const load = useCallback(
    async (signal: AbortSignal) => {
      const adapter = createRegistry(t, signal)[domain];
      const [kpis, series, table, insight] = await Promise.all([
        adapter.getKpis(),
        adapter.getSeries(),
        adapter.getTable(),
        adapter.getInsight(),
      ]);
      return { kpis, series, table, insight, chartType: adapter.chartType };
    },
    [domain, t],
  );
  return useDashboardResource<DashboardData<DomainId>>(load);
}
