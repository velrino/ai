export type DomainId = "crypto" | "cve" | "universe";
export interface Kpi {
  id: string;
  label: string;
  value: number | string;
  unit?: string;
  trend?: number;
  severity?: "info" | "warn" | "critical";
}
export interface SeriesPoint {
  t: string;
  [series: string]: number | string;
}
export interface SeriesData {
  overview: Overview;
  series: string[];
  points: SeriesPoint[];
}
export interface Column {
  key: string;
  label: string;
  type: "text" | "number" | "badge" | "date" | "link";
  format?: "currency" | "compact" | "change" | "index";
  secondary?: string;
}
export interface TableData {
  columns: Column[];
  rows: Record<string, unknown>[];
  title?: string;
  caption?: string;
  search?: string;
  empty?: string;
  searchKeys?: string[];
}
export interface Insight {
  title: string;
  bullets: string[];
  disclaimer?: string;
}
export interface DomainAdapter {
  id: DomainId;
  label: string;
  description: string;
  chartType: "line" | "bar";
  getKpis(): Promise<Kpi[]>;
  getSeries(): Promise<SeriesData>;
  getTable(): Promise<TableData>;
  getInsight(): Promise<Insight>;
}
type Messages = typeof import("../../../messages/en.json");
export type ContextKey = keyof Messages["contexts"];
type RootLabel = {
  [Key in keyof Messages]: Messages[Key] extends string ? Key : never;
}[keyof Messages];
export type Translate = (key: RootLabel | `contexts.${ContextKey}`) => string;
export interface DataProvider<T> {
  read(signal?: AbortSignal): Promise<T>;
}

export interface Metric {
  title: string;
  format?: Intl.NumberFormatOptions;
  signedPercent?: boolean;
}
export interface CategoryChart extends Metric {
  description: string;
  points: { label: string; value: number }[];
}
export interface HistoryPoint {
  time: number;
  primary: number | null;
  secondary: number | null;
}
export interface History {
  title: string;
  selector: string;
  query?: string;
  items: { id: string; label: string }[];
  periods?: { id: string; label: string }[];
  defaultPeriod?: string;
  range?: { max: number; initial: number; unit: string };
  primary: Metric;
  secondary: Metric;
  note?: string;
  samples: (id: string, period: string, limit: number) => HistoryPoint[];
}
export interface Overview {
  title: string;
  caption: string;
  asOf?: string;
  source?: { label: string; href: string };
  distribution: CategoryChart;
  rankings: [CategoryChart, CategoryChart];
  history: History;
  filter?: { query: string; label: string };
}
