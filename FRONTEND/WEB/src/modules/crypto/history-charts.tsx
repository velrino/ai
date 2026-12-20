import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import type { IApiDashboard } from "@/shared/api/interfaces/dashboard";
import { useLanguage } from "@/shared/language/language";
import { getHistory, periods, type HistoryPeriod } from "./market-history";

export function HistoryCharts({ data }: { data: IApiDashboard }) {
  const { t, current } = useLanguage();
  const [id, setId] = useState(data.coins[0].id);
  const [period, setPeriod] = useState<HistoryPeriod>("month");
  const series = getHistory(data.history, id, period);
  const date = new Intl.DateTimeFormat(current.locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const shortDate = new Intl.DateTimeFormat(current.locale, {
    month: "short",
    day: series.length <= 92 ? "numeric" : undefined,
    timeZone: "UTC",
  });
  const usd = new Intl.NumberFormat(current.locale, {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    notation: "compact",
    maximumFractionDigits: 2,
  });
  const percent = new Intl.NumberFormat(current.locale, {
    style: "percent",
    signDisplay: "exceptZero",
    maximumFractionDigits: 2,
  });
  const change = (value: number) => percent.format(value / 100);
  const partial = series.some(
    (row) => row.change === null || row.volume === null,
  );
  const last = series[series.length - 1];

  function axes(format: (value: number) => string) {
    return (
      <>
        <CartesianGrid
          vertical={false}
          stroke="var(--border)"
          strokeDasharray="3 3"
        />
        <XAxis
          dataKey="time"
          tickFormatter={(v) => shortDate.format(v)}
          minTickGap={30}
          tickLine={false}
          axisLine={false}
          fontSize={11}
          tick={{ fill: "var(--muted-foreground)" }}
        />
        <YAxis
          width={64}
          tickFormatter={format}
          tickLine={false}
          axisLine={false}
          fontSize={11}
          tick={{ fill: "var(--muted-foreground)" }}
        />
        <Tooltip
          labelFormatter={(v) => date.format(Number(v))}
          formatter={(v) => format(Number(v))}
          contentStyle={{
            background: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: 8,
          }}
          itemStyle={{ color: "var(--popover-foreground)" }}
        />
      </>
    );
  }

  return (
    <section className="space-y-3" aria-label={t("history")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-semibold">{t("history")}</h3>
          <select
            aria-label={t("asset")}
            value={id}
            onChange={(e) => setId(e.target.value)}
            className="h-9 max-w-56 cursor-pointer truncate rounded-lg border bg-background px-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
          >
            {data.coins.map((coin) => (
              <option key={coin.id} value={coin.id}>
                {coin.symbol} · {coin.name}
              </option>
            ))}
          </select>
        </div>
        <div
          role="group"
          aria-label={t("period")}
          className="flex flex-wrap gap-1 rounded-lg bg-muted p-1"
        >
          {periods.map((option) => (
            <Button
              key={option}
              size="sm"
              aria-pressed={period === option}
              variant={period === option ? "default" : "ghost"}
              onClick={() => setPeriod(option)}
            >
              {t(option)}
            </Button>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        {date.format(series[0].time)} – {date.format(last.time)} · 00:00 UTC
        {partial && <> · {t("partialHistory")}</>}
      </p>
      <div className="grid gap-4 @min-[720px]/content:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("dailyVolume")}</CardTitle>
            <p className="text-xl font-semibold tabular-nums">
              {last.volume === null ? "—" : usd.format(last.volume)}
            </p>
          </CardHeader>
          <CardContent className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ right: 12 }}>
                {axes(usd.format)}
                <Area
                  dataKey="volume"
                  name={t("volume24h")}
                  stroke="#6366f1"
                  fill="#6366f1"
                  strokeWidth={2}
                  fillOpacity={0.16}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{t("relativePrice")}</CardTitle>
            <p className="text-xl font-semibold tabular-nums">
              {last.change === null ? "—" : change(last.change)}
            </p>
          </CardHeader>
          <CardContent className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={series} margin={{ right: 12 }}>
                {axes(change)}
                <ReferenceLine
                  y={0}
                  stroke="var(--muted-foreground)"
                  strokeDasharray="4 4"
                />
                <Line
                  dataKey="change"
                  name={t("movers")}
                  stroke={(last.change ?? 0) < 0 ? "#f43f5e" : "#0d9488"}
                  strokeWidth={2}
                  dot={period === "week"}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
