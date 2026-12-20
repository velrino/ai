import type {
  IApiDashboard,
  IApiChartPoint,
} from "@/shared/api/interfaces/dashboard";
import type {
  DataProvider,
  DomainAdapter,
  Translate,
  TableData,
} from "@/shared/dashboard/types";
import { snapshot } from "@/shared/dashboard/provider";
import { getHistory } from "./market-history";

export interface MarketOverviewDTO {
  data: IApiDashboard;
  volumes: IApiChartPoint[];
  movers: IApiChartPoint[];
}

export function CryptoAdapter(
  provider: DataProvider<IApiDashboard>,
  t: Translate,
  signal?: AbortSignal,
) {
  const read = snapshot(provider, signal);
  return {
    id: "crypto",
    label: t("contexts.crypto"),
    description: t("contexts.cryptoHint"),
    chartType: "line",
    async getKpis() {
      const { coins } = await read();
      return coins.slice(0, 3).map((c) => ({
        id: c.id,
        label: c.symbol,
        value: c.price,
        unit: "USD",
        trend: c.change24h,
      }));
    },
    async getSeries() {
      const data = await read();
      const changes = [...data.coins].sort((a, b) => b.change24h - a.change24h);
      const volumes = [...data.coins]
        .sort((a, b) => b.volume24h - a.volume24h)
        .slice(0, 5);
      const movers = [...changes.slice(0, 3), ...changes.slice(-3)];
      const points = getHistory(data.history, data.coins[0].id, "year").map(
        (row) => ({
          t: new Date(row.time).toISOString(),
          volume: row.volume ?? "",
          change: row.change ?? "",
        }),
      );
      return {
        series: ["volume", "change"],
        points,
        market: {
          data,
          volumes: volumes.map((c) => ({
            symbol: c.symbol,
            value: c.volume24h,
          })),
          movers: movers.map((c) => ({ symbol: c.symbol, value: c.change24h })),
        } satisfies MarketOverviewDTO,
      };
    },
    async getTable(): Promise<TableData> {
      const { coins } = await read();
      return {
        title: t("topCoins"),
        search: t("searchCoin"),
        empty: t("noCoins"),
        searchKeys: ["name", "symbol"],
        columns: [
          { key: "rank", label: "#", type: "number", format: "index" },
          { key: "name", label: t("asset"), type: "text", secondary: "symbol" },
          {
            key: "price",
            label: t("coinPrice"),
            type: "number",
            format: "currency",
          },
          { key: "change24h", label: "24h", type: "number", format: "change" },
          {
            key: "marketCap",
            label: t("marketCap"),
            type: "number",
            format: "compact",
          },
          {
            key: "volume24h",
            label: t("volume24h"),
            type: "number",
            format: "compact",
          },
        ],
        rows: coins.map((c) => ({ ...c })),
      };
    },
    async getInsight() {
      const { coins } = await read();
      return {
        title: t("topCoins"),
        bullets: [
          t("contexts.leaders") +
            " " +
            coins
              .slice(0, 3)
              .map((c) => c.name)
              .join(", "),
        ],
        disclaimer: t("contexts.snapshot"),
      };
    },
  } satisfies DomainAdapter;
}
