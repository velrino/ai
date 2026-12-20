import type { IApiMarketHistory } from "@/shared/api/interfaces/dashboard";

export const periods = [
  "week",
  "month",
  "quarter",
  "halfYear",
  "year",
] as const;
export type HistoryPeriod = (typeof periods)[number];
const day = 86_400_000;

// Include the final UTC sample and clamp month-end dates to the target month.
function firstIndex(start: number, length: number, period: HistoryPeriod) {
  if (period === "week") return Math.max(0, length - 7);
  if (period === "year") return 0;
  const months = { month: 1, quarter: 3, halfYear: 6 };
  const end = new Date(start + (length - 1) * day);
  const year = end.getUTCFullYear();
  const month = end.getUTCMonth() - months[period];
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const boundary = Date.UTC(year, month, Math.min(lastDay, end.getUTCDate()));
  return Math.max(0, (boundary - start) / day + 1);
}

export function getHistory(
  history: IApiMarketHistory,
  id: string,
  period: HistoryPeriod,
) {
  const prices = history.movers.find((series) => series.id === id)!.values;
  const volumes = history.volume.find((series) => series.id === id)!.values;
  const start = Date.parse(history.startDate);
  const offset = firstIndex(start, prices.length, period);
  const selected = prices.slice(offset);
  const first = selected.find((price) => price !== null && price > 0);

  return selected.map((price, i) => ({
    time: start + (offset + i) * day,
    volume: volumes[offset + i],
    change: first && price !== null ? (price / first - 1) * 100 : null,
  }));
}
