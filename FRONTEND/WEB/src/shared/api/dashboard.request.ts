import { IApiRequestMethod } from "./api.interface";
import { ApiResources } from "./api.resources";
import type {
  IApiChartPoint,
  IApiCoin,
  IApiDashboard,
  IApiDailySeries,
} from "./interfaces/dashboard";

function isCoin(value: unknown): value is IApiCoin {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<IApiCoin>;
  return (
    [row.name, row.id, row.symbol, row.updatedAt].every(
      (v) => typeof v === "string",
    ) &&
    [row.rank, row.price, row.marketCap, row.change24h, row.volume24h].every(
      Number.isFinite,
    )
  );
}

function isPoint(value: unknown): value is IApiChartPoint {
  return (
    !!value &&
    typeof value === "object" &&
    "symbol" in value &&
    typeof value.symbol === "string" &&
    "value" in value &&
    Number.isFinite(value.value)
  );
}

function isDailySeries(value: unknown): value is IApiDailySeries {
  return (
    !!value &&
    typeof value === "object" &&
    "id" in value &&
    typeof value.id === "string" &&
    "values" in value &&
    Array.isArray(value.values) &&
    value.values.length === 365 &&
    value.values.every((sample) => sample === null || Number.isFinite(sample))
  );
}

async function read<T>(
  name: string,
  valid: (row: unknown) => row is T,
  signal?: AbortSignal,
) {
  const data = await ApiResources.request({
    method: IApiRequestMethod.GET,
    path: `/crypto/dashboard/${name}.json`,
    signal,
  });
  if (
    !data ||
    typeof data !== "object" ||
    !("asOf" in data) ||
    typeof data.asOf !== "string" ||
    !Number.isFinite(Date.parse(data.asOf)) ||
    !("currency" in data) ||
    data.currency !== "USD" ||
    !("records" in data) ||
    !Array.isArray(data.records) ||
    !data.records.length ||
    !data.records.every(valid)
  ) {
    throw new Error(`Invalid dashboard data: ${name}`);
  }
  return {
    asOf: data.asOf,
    records: data.records,
    startDate: "startDate" in data ? data.startDate : undefined,
    metric: "metric" in data ? data.metric : undefined,
    interval: "interval" in data ? data.interval : undefined,
  };
}

export const dashboard = {
  async read(signal?: AbortSignal): Promise<IApiDashboard> {
    const [coins, share, volumes, movers] = await Promise.all([
      read("top", isCoin, signal),
      read("market-share", isPoint, signal),
      read("volume", isDailySeries, signal),
      read("movers", isDailySeries, signal),
    ]);
    if (
      coins.records.length !== 50 ||
      typeof volumes.startDate !== "string" ||
      !Number.isFinite(Date.parse(volumes.startDate)) ||
      volumes.startDate !== movers.startDate ||
      volumes.metric !== "volume24h" ||
      movers.metric !== "price" ||
      Date.parse(volumes.startDate) + 364 * 86_400_000 !==
        Date.parse(coins.asOf.slice(0, 10)) ||
      [volumes, movers].some(
        (file) =>
          file.interval !== "1d" ||
          file.records.length !== coins.records.length ||
          coins.records.some(
            (coin) => !file.records.some((series) => series.id === coin.id),
          ),
      ) ||
      [share, volumes, movers].some((file) => file.asOf !== coins.asOf)
    ) {
      throw new Error("Incomplete dashboard snapshot");
    }
    return {
      asOf: coins.asOf,
      coins: coins.records,
      share: share.records,
      history: {
        startDate: volumes.startDate,
        volume: volumes.records,
        movers: movers.records,
      },
    };
  },
};
