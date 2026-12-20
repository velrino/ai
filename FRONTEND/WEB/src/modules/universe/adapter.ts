import { ApiResources } from "@/shared/api/api.resources";
import { IApiRequestMethod } from "@/shared/api/api.interface";
import { MockProvider, snapshot } from "@/shared/dashboard/provider";
import type {
  DataProvider,
  Translate,
  DomainAdapter,
  SeriesPoint,
  TableData,
} from "@/shared/dashboard/types";

export const planets = [
  "mercury",
  "venus",
  "earth",
  "mars",
  "jupiter",
  "saturn",
  "uranus",
  "neptune",
] as const;
export type PlanetId = (typeof planets)[number];
export interface Planet {
  id: PlanetId;
  diameter: number;
  distance: number;
  period: number;
  gravity: number;
}
export const universeProvider = new MockProvider<Planet[]>(async (signal) => {
  const rows = await ApiResources.request({
    method: IApiRequestMethod.GET,
    path: "/universe/dashboard/planets.json",
    signal,
  });
  if (
    !Array.isArray(rows) ||
    rows.length !== planets.length ||
    !rows.every(
      (p, i) =>
        p?.id === planets[i] &&
        [p.period, p.distance, p.diameter, p.gravity].every(
          (n) => Number.isFinite(n) && n > 0,
        ),
    )
  )
    throw new Error("Invalid planet catalog");
  return rows;
});

export function UniverseAdapter(
  provider: DataProvider<Planet[]>,
  t: Translate,
  signal?: AbortSignal,
) {
  const read = snapshot(provider, signal);
  return {
    id: "universe",
    label: t("contexts.universe"),
    description: t("contexts.universeHint"),
    chartType: "line",
    async getKpis() {
      return (await read()).map((p) => ({
        id: p.id,
        label: t(`contexts.${p.id}`),
        value: p.diameter,
        unit: "km",
      }));
    },
    async getSeries() {
      const bodies = await read();
      // Idealized revolutions since day zero, independent of actual orbital positions.
      const points: SeriesPoint[] = Array.from({ length: 366 }, (_, day) => ({
        t: new Date(Date.UTC(2026, 0, day + 1)).toISOString(),
        ...Object.fromEntries(bodies.map((p) => [p.id, day / p.period])),
      }));
      return { series: bodies.map((p) => p.id), points, bodies };
    },
    async getTable(): Promise<TableData> {
      return {
        title: t("contexts.universe"),
        columns: [
          { key: "name", type: "text", label: t("contexts.planet") },
          {
            key: "diameter",
            type: "number",
            label: t("contexts.diameter") + " (km)",
          },
          {
            key: "gravity",
            type: "number",
            label: t("contexts.gravity") + " (m/s²)",
          },
          {
            key: "period",
            type: "number",
            label: t("contexts.period") + " (" + t("contexts.days") + ")",
          },
          {
            key: "distance",
            type: "number",
            label: t("contexts.distance") + " (10⁶ km)",
          },
        ],
        rows: (await read()).map((p) => ({
          ...p,
          name: t(`contexts.${p.id}`),
        })),
      };
    },
    async getInsight() {
      return { title: t("contexts.model"), bullets: [t("contexts.modelHint")] };
    },
  } satisfies DomainAdapter;
}
