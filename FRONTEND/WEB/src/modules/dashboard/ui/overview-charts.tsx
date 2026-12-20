import {
  Bar,
  BarChart,
  CartesianGrid,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import type { Overview, CategoryChart } from "@/shared/dashboard/types";
import { useLanguage } from "@/shared/language/language";

const palette = ["#f97316", "#6366f1", "#14b8a6", "#38bdf8", "#94a3b8"];
const tooltipStyle = {
  background: "var(--popover)",
  color: "var(--popover-foreground)",
  border: "1px solid var(--border)",
  borderRadius: 8,
  fontSize: 12,
};

export function OverviewCharts({ overview }: { overview: Overview }) {
  const { distribution, rankings } = overview;
  const { current } = useLanguage();
  const percent = new Intl.NumberFormat(current.locale, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const slices = distribution.points.map(({ label, value }, i) => ({
    name: label,
    value,
    fill: palette[i % palette.length],
  }));

  return (
    <div className="grid gap-4 @min-[660px]/content:grid-cols-2 @min-[940px]/content:grid-cols-3">
      <Card className="@min-[660px]/content:col-span-2 @min-[940px]/content:col-span-1">
        <CardHeader>
          <CardTitle>{distribution.title}</CardTitle>
          <CardDescription>{distribution.description}</CardDescription>
        </CardHeader>
        <CardContent className="flex h-52 items-center justify-center gap-3">
          <div className="h-full w-1/2 max-w-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="61%"
                  outerRadius="96%"
                  stroke="var(--card)"
                  strokeWidth={2}
                  startAngle={90}
                  endAngle={-270}
                  isAnimationActive={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: "inherit" }}
                  formatter={(value) => percent.format(Number(value) / 100)}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="grid flex-1 gap-3 text-xs tabular-nums max-w-44">
            {slices.map((slice) => (
              <li className="flex items-center gap-1.5" key={slice.name}>
                <span
                  className="size-2 rounded-full"
                  style={{ background: slice.fill }}
                />
                {slice.name}
                <span className="ms-auto font-medium">
                  {percent.format(slice.value / 100)}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      {rankings.map((chart) => (
        <RankingChart key={chart.title} chart={chart} />
      ))}
    </div>
  );
}
function RankingChart({ chart }: { chart: CategoryChart }) {
  const { current } = useLanguage();
  const { title, points, signedPercent } = chart;
  const formatter = new Intl.NumberFormat(
    current.locale,
    chart.format ?? { notation: "compact", maximumFractionDigits: 1 },
  );
  const format = (value: number) =>
    formatter.format(signedPercent ? value / 100 : value);
  const bars = points.map((point) => ({
    ...point,
    fill: !signedPercent ? "#6366f1" : point.value < 0 ? "#f43f5e" : "#0d9488",
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{chart.description}</CardDescription>
      </CardHeader>
      <CardContent className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={bars}
            margin={{ right: 18, left: 0 }}
          >
            <CartesianGrid
              horizontal={false}
              stroke="var(--border)"
              strokeDasharray="3 3"
            />
            <XAxis
              type="number"
              tickFormatter={format}
              tickCount={4}
              tickLine={false}
              axisLine={false}
              fontSize={11}
              tick={{ fill: "var(--muted-foreground)" }}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={Math.min(
                118,
                Math.max(48, ...points.map((p) => p.label.length * 7)),
              )}
              axisLine={false}
              tickLine={false}
              fontSize={11}
              tick={{ fill: "var(--foreground)" }}
            />
            <ReferenceLine x={0} stroke="var(--muted-foreground)" />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: "var(--muted)" }}
              itemStyle={{ color: "inherit" }}
              formatter={(value) => format(Number(value))}
            />
            <Bar
              dataKey="value"
              name={title}
              barSize={16}
              radius={4}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
        <ul className="sr-only">
          {points.map((point) => (
            <li key={point.label}>
              {point.label} {format(point.value)}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
