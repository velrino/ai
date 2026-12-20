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
import type { History, Metric } from "@/shared/dashboard/types";
import { useLanguage } from "@/shared/language/language";

export function HistoryCharts({ data }: { data: History }) {
  const { t, current, search, replaceQuery } = useLanguage();
  const [selection, setSelection] = useState(data.items[0].id);
  const requested = data.query
    ? new URLSearchParams(search ?? "").get(data.query)
    : selection;
  const id = data.items.find((i) => i.id === requested)?.id ?? data.items[0].id;
  const [period, setPeriod] = useState(data.defaultPeriod ?? "");
  const [limit, setLimit] = useState(data.range?.initial ?? 0);
  const series = data.samples(id, period, limit);
  const last = series.at(-1);
  if (!last) return null;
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
  const axisLabel = (value: number) =>
    data.range ? String(value) : shortDate.format(value);
  const label = (value: number) =>
    data.range ? value + " " + data.range.unit : date.format(value);
  const partial = series.some(
    (row) => row.primary === null || row.secondary === null,
  );
  function panel(metric: Metric, key: "primary" | "secondary") {
    const formatter = new Intl.NumberFormat(current.locale, metric.format);
    const format = (n: number) =>
      formatter.format(metric.signedPercent ? n / 100 : n);
    const value = last![key];
    const Chart = key === "primary" ? AreaChart : LineChart;
    return (
      <Card>
        <CardHeader>
          <CardTitle>{metric.title}</CardTitle>
          <p className="text-xl font-semibold tabular-nums">
            {value === null ? "—" : format(value)}
          </p>
        </CardHeader>
        <CardContent className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <Chart data={series} margin={{ right: 12 }}>
              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="time"
                tickFormatter={(v) => axisLabel(v)}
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
                labelFormatter={(v) => label(Number(v))}
                formatter={(v) => format(Number(v))}
                contentStyle={{
                  background: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: 8,
                }}
                itemStyle={{ color: "var(--popover-foreground)" }}
              />
              {key === "primary" ? (
                <Area
                  dataKey={key}
                  name={metric.title}
                  stroke="#6366f1"
                  fill="#6366f1"
                  strokeWidth={2}
                  fillOpacity={0.16}
                  isAnimationActive={false}
                />
              ) : (
                <>
                  <ReferenceLine
                    y={0}
                    stroke="var(--muted-foreground)"
                    strokeDasharray="4 4"
                  />
                  <Line
                    dataKey={key}
                    name={metric.title}
                    stroke={(value ?? 0) < 0 ? "#f43f5e" : "#0d9488"}
                    strokeWidth={2}
                    dot={series.length <= 8}
                    isAnimationActive={false}
                  />
                </>
              )}
            </Chart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    );
  }
  return (
    <section className="space-y-3" aria-label={data.title}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-semibold">{data.title}</h3>
          <select
            aria-label={data.selector}
            value={id}
            onChange={(e) =>
              data.query
                ? replaceQuery(data.query, e.target.value)
                : setSelection(e.target.value)
            }
            className="h-9 max-w-56 cursor-pointer truncate rounded-lg border bg-background px-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
          >
            {data.items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        {data.periods && (
          <div
            role="group"
            aria-label={t("period")}
            className="flex flex-wrap gap-1 rounded-lg bg-muted p-1"
          >
            {data.periods.map((option) => (
              <Button
                key={option.id}
                size="sm"
                aria-pressed={period === option.id}
                variant={period === option.id ? "default" : "ghost"}
                onClick={() => setPeriod(option.id)}
              >
                {option.label}
              </Button>
            ))}
          </div>
        )}
        {data.range && (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="range"
              min={0}
              max={data.range.max}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
            />
            {label(limit)}
          </label>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {label(series[0].time)} – {label(last.time)}
        {data.note && " · " + data.note}
        {partial && " · " + t("partialHistory")}
      </p>
      <div className="grid gap-4 @min-[720px]/content:grid-cols-2">
        {panel(data.primary, "primary")}
        {panel(data.secondary, "secondary")}
      </div>
    </section>
  );
}
