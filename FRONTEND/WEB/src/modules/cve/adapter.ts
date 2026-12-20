import type {
  ContextKey,
  DataProvider,
  DomainAdapter,
  Translate,
  TableData,
  Overview,
} from "@/shared/dashboard/types";
import { snapshot } from "@/shared/dashboard/provider";

export interface Finding {
  id: string;
  product: string;
  severity: "critical" | "high" | "medium" | "low";
  published: string;
  status: "open" | "resolved";
}

export function CveAdapter(
  provider: DataProvider<Finding[]>,
  t: Translate,
  signal?: AbortSignal,
) {
  const read = snapshot(provider, signal);
  const label = (key: ContextKey) => t(`contexts.${key}`);
  return {
    id: "cve",
    label: label("cve"),
    description: label("cveHint"),
    chartType: "bar",
    async getKpis() {
      const rows = await read();
      const open = rows.filter((r) => r.status === "open");
      return [
        { id: "total", label: label("total"), value: rows.length },
        {
          id: "open",
          label: label("open"),
          value: open.length,
          severity: "warn" as const,
        },
        {
          id: "critical",
          label: label("criticalOpen"),
          value: open.filter((r) => r.severity === "critical").length,
          severity: "critical" as const,
        },
        {
          id: "resolved",
          label: label("resolved"),
          value: rows.length - open.length,
        },
      ];
    },
    async getSeries() {
      const rows = await read();
      const counts = new Map<string, number>();
      for (const { published } of rows)
        counts.set(published, (counts.get(published) ?? 0) + 1);
      const name = label("published");
      const dates = [...counts.keys()].sort();
      const products = [...new Set(rows.map((r) => r.product))];
      const levels = ["critical", "high", "medium", "low"] as const;
      const overview: Overview = {
        title: label("total"),
        caption: t("sample"),
        filter: { query: "queue", label: label("filter") },
        distribution: {
          title: label("bySeverity"),
          description: label("total"),
          points: levels.map((level) => ({
            label: label(level),
            value: rows.length
              ? (100 * rows.filter((r) => r.severity === level).length) /
                rows.length
              : 0,
          })),
        },
        rankings: [
          {
            title: label("products"),
            description: label("total"),
            points: products
              .map((product) => ({
                label: product,
                value: rows.filter((r) => r.product === product).length,
              }))
              .sort((a, b) => b.value - a.value)
              .slice(0, 5),
          },
          {
            title: label("byStatus"),
            description: t("sample"),
            points: (["open", "resolved"] as const).map((status) => ({
              label: label(status),
              value: rows.filter((r) => r.status === status).length,
            })),
          },
        ],
        history: {
          title: label("timeline"),
          selector: label("product"),
          items: [
            { id: "", label: label("allProducts") },
            ...products.map((id) => ({ id, label: id })),
          ],
          primary: { title: name },
          secondary: { title: label("runningTotal") },
          samples(id) {
            let total = 0;
            return dates.map((date) => {
              const count = rows.filter(
                (r) => (!id || r.product === id) && r.published === date,
              ).length;
              total += count;
              return {
                time: Date.parse(date),
                primary: count,
                secondary: total,
              };
            });
          },
        },
      };
      return {
        overview,
        series: [name],
        points: dates.map((t) => ({ t, [name]: counts.get(t)! })),
      };
    },
    async getTable(): Promise<TableData> {
      return {
        title: label("total"),
        caption: t("sample"),
        columns: [
          { key: "id", label: "ID", type: "text" },
          { key: "product", label: label("product"), type: "text" },
          { key: "severity", label: label("severity"), type: "badge" },
          { key: "published", label: label("date"), type: "date" },
          { key: "status", label: t("status"), type: "badge" },
        ],
        rows: (await read()).map((r) => ({
          ...r,
          groups: [
            "total",
            r.status,
            ...(r.status === "open" && r.severity === "critical"
              ? ["critical"]
              : []),
          ],
          state: r.status,
          isCritical: r.status === "open" && r.severity === "critical",
          status: label(r.status === "resolved" ? "resolvedItem" : r.status),
          level: r.severity,
          severity: label(r.severity),
        })),
      };
    },
    async getInsight() {
      const rows = await read();
      const critical = rows.filter(
        (r) => r.status === "open" && r.severity === "critical",
      );
      return {
        title: label("summary"),
        bullets: [
          label("criticalProducts") +
            ": " +
            ([...new Set(critical.map((r) => r.product))].join(", ") || "0"),
          label("affected") +
            ": " +
            new Set(
              rows.filter((r) => r.status === "open").map((r) => r.product),
            ).size,
        ],
        disclaimer: label("demo"),
      };
    },
  } satisfies DomainAdapter;
}
