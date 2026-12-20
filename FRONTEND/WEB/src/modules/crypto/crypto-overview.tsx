import { Assistant } from "@/modules/agent";
import { useLanguage } from "@/shared/language/language";
import { HistoryCharts } from "./history-charts";
import { DataTable } from "@/shared/dashboard/data-table";
import { MarketCharts } from "./market-charts";
import type { MarketOverviewDTO } from "./adapter";
import type { TableData } from "@/shared/dashboard/types";

export function CryptoOverview({
  market,
  table,
}: {
  market: MarketOverviewDTO;
  table: TableData;
}) {
  const { t, current } = useLanguage();
  const { data, volumes, movers } = market;
  return (
    <section className="space-y-4 pb-16">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold tracking-tight">
          {t("topCoins")}
        </h2>
        <p className="text-xs text-muted-foreground">
          {t("snapshot")}{" "}
          <time dateTime={data.asOf}>
            {new Date(data.asOf).toLocaleString(current.locale, {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "UTC",
            })}{" "}
            UTC
          </time>
          {" · USD · "}
          <a
            href="https://www.coingecko.com/"
            className="underline underline-offset-2"
          >
            CoinGecko
          </a>
        </p>
      </div>
      <MarketCharts share={data.share} volumes={volumes} movers={movers} />
      <HistoryCharts data={data} />
      <DataTable data={table} />
      <Assistant data={data} />
    </section>
  );
}
