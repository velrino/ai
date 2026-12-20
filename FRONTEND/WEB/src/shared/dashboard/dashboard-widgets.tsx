import {
  Bar,
  BarChart,
  Line,
  LineChart,
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import {
  Card,
  CardHeader,
  CardContent,
  CardTitle,
} from "@/shared/components/ui/card";
import type {
  Kpi,
  SeriesData,
  Insight,
  DomainAdapter,
} from "@/shared/dashboard/types";
import { useLanguage } from "@/shared/language/language";

export function KpiRow({ items }: { items: Kpi[] }) {
  const { current } = useLanguage();
  return (
    <div className="grid grid-cols-2 gap-3 @min-[700px]/content:grid-cols-4">
      {items.map((item) => (
        <Card key={item.id} className="gap-2 px-4">
          <span className="text-sm text-muted-foreground">{item.label}</span>
          <span
            className={`text-2xl font-semibold tabular-nums ${item.severity === "critical" ? "text-destructive" : item.severity === "warn" ? "text-amber-700 dark:text-amber-400" : ""}`}
          >
            {item.value.toLocaleString(current.locale)} {item.unit}
          </span>
          {item.trend != null && <span className="text-xs">{item.trend}%</span>}
        </Card>
      ))}
    </div>
  );
}

export function TimeSeriesChart({
  data,
  type,
}: {
  data: SeriesData;
  type: DomainAdapter["chartType"];
}) {
  const { current } = useLanguage();
  const date = new Intl.DateTimeFormat(current.locale, {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const format = (v: string) => date.format(new Date(v));
  const Chart = type === "bar" ? BarChart : LineChart;
  const colors = ["var(--chart-accent, #6366f1)", "#0d9488", "#f97316"];
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>{data.series.join(" · ")}</CardTitle>
      </CardHeader>
      <CardContent className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <Chart data={data.points}>
            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeDasharray="3 3"
            />
            <XAxis
              dataKey="t"
              tickFormatter={format}
              minTickGap={16}
              fontSize={11}
              axisLine={false}
              tickLine={false}
            />
            <YAxis width={30} fontSize={11} axisLine={false} tickLine={false} />
            <Tooltip
              labelFormatter={(v) => format(String(v))}
              contentStyle={{
                background: "var(--popover)",
                border: "1px solid var(--border)",
                borderRadius: 8,
              }}
              cursor={{ fill: "var(--muted)" }}
            />
            {data.series.map((key, i) =>
              type === "bar" ? (
                <Bar
                  key={key}
                  dataKey={key}
                  radius={[4, 4, 0, 0]}
                  fill={colors[i % colors.length]}
                  maxBarSize={36}
                  isAnimationActive={false}
                />
              ) : (
                <Line
                  key={key}
                  dataKey={key}
                  stroke={colors[i % colors.length]}
                  isAnimationActive={false}
                />
              ),
            )}
          </Chart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function InsightPanel({ insight }: { insight: Insight }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{insight.title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <ul className="list-disc space-y-3 ps-4">
          {insight.bullets.map((text) => (
            <li key={text}>{text}</li>
          ))}
        </ul>
        {insight.disclaimer && (
          <p className="border-t pt-3 text-xs leading-relaxed text-muted-foreground">
            {insight.disclaimer}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
