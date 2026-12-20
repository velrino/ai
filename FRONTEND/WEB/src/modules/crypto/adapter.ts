import type { IApiDashboard } from "@/shared/api/interfaces/dashboard";
import type {
  DataProvider,
  DomainAdapter,
  Translate,
  TableData,
  Overview,
} from "@/shared/dashboard/types";
import { snapshot } from "@/shared/dashboard/provider";
import { getHistory, periods } from "./market-history";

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
        market: data,
        overview: {
          title: t("topCoins"),
          caption: t("snapshot"),
          asOf: data.asOf,
          source: {
            label: "USD · CoinGecko",
            href: "https://www.coingecko.com/",
          },
          distribution: {
            title: t("marketShare"),
            description: t("withinTop"),
            points: data.share.map(({ symbol, value }) => ({
              label: symbol === "other" ? t("other") : symbol,
              value,
            })),
          },
          rankings: [
            {
              title: t("tradingVolume"),
              description: t("volumeHint"),
              points: volumes.map((c) => ({
                label: c.symbol,
                value: c.volume24h,
              })),
            },
            {
              title: t("movers"),
              description: t("moversHint"),
              points: movers.map((c) => ({
                label: c.symbol,
                value: c.change24h,
              })),
              signedPercent: true,
              format: {
                style: "percent",
                signDisplay: "exceptZero",
                maximumFractionDigits: 2,
              },
            },
          ],
          history: {
            title: t("history"),
            selector: t("asset"),
            items: data.coins.map((c) => ({
              id: c.id,
              label: c.symbol + " · " + c.name,
            })),
            note: "00:00 UTC",
            defaultPeriod: "month",
            periods: periods.map((id) => ({ id, label: t(id) })),
            primary: {
              title: t("dailyVolume"),
              format: {
                style: "currency",
                currency: "USD",
                currencyDisplay: "narrowSymbol",
                notation: "compact",
                maximumFractionDigits: 2,
              },
            },
            secondary: {
              title: t("relativePrice"),
              signedPercent: true,
              format: {
                style: "percent",
                signDisplay: "exceptZero",
                maximumFractionDigits: 2,
              },
            },
            samples: (id, period) =>
              getHistory(
                data.history,
                id,
                periods.find((p) => p === period) ?? "month",
              ).map((row) => ({
                time: row.time,
                primary: row.volume,
                secondary: row.change,
              })),
          },
        } satisfies Overview,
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
