import { Button } from "@/components/ui/button";
import { Assistant } from "@/modules/agent";
import { API } from "@/shared/api/api.request";
import { useLanguage } from "@/shared/language/language";
import { useDashboardResource } from "../adapters/hooks/use-dashboard-resource";
import { HistoryCharts } from "./history-charts";
import { CoinTable } from "./coin-table";
import { MarketCharts } from "./market-charts";

export function MarketOverview() {
  const { t, current } = useLanguage();
  const { state, retry } = useDashboardResource(API.dashboard.read);

  if (state.status !== "ready") {
    return state.status === "loading" ? (
      <p role="status">{t("loadingMarket")}</p>
    ) : (
      <div role="alert" className="space-y-3">
        <p>{t("marketError")}</p>
        <Button onClick={retry}>{t("retry")}</Button>
      </div>
    );
  }

  const { data } = state;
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
      <MarketCharts data={data} />
      <HistoryCharts data={data} />
      <CoinTable coins={data.coins} />
      <Assistant data={data} />
    </section>
  );
}
