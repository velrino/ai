import { ApiResources } from "@/shared/api/api.resources";
import { IApiRequestMethod } from "@/shared/api/api.interface";
import { MockProvider, snapshot } from "@/shared/dashboard/provider";
import type {
  DataProvider,
  Translate,
  DomainAdapter,
  SeriesPoint,
  TableData,
  Overview,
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
      const rank = (key: "diameter" | "period") =>
        bodies
          .map((p) => ({ label: t(`contexts.${p.id}`), value: p[key] }))
          .sort((a, b) => b.value - a.value);
      const sizes = rank("diameter");
      const sum = sizes.reduce((n, item) => n + item.value, 0);
      const overview: Overview = {
        title: t("contexts.universe"),
        caption: t("contexts.modelHint"),
        source: {
          label: "NASA · Planetary Fact Sheet",
          href: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
        },
        distribution: {
          title: t("contexts.diameter"),
          description: t("contexts.sizes"),
          points: [
            ...sizes.slice(0, 4),
            {
              label: t("other"),
              value: sizes.slice(4).reduce((n, s) => n + s.value, 0),
            },
          ].map((s) => ({ ...s, value: (s.value / sum) * 100 })),
        },
        rankings: [
          {
            title: t("contexts.largest"),
            description: t("contexts.diameter") + " (km)",
            points: sizes.slice(0, 5),
          },
          {
            title: t("contexts.longest"),
            description: t("contexts.period") + " (" + t("contexts.days") + ")",
            points: rank("period").slice(0, 5),
          },
        ],
        history: {
          title: t("contexts.orbit"),
          selector: t("contexts.planet"),
          query: "planet",
          items: bodies.map((p) => ({
            id: p.id,
            label: t(`contexts.${p.id}`),
          })),
          range: { max: 365, initial: 90, unit: t("contexts.days") },
          primary: {
            title: t("contexts.revolutions"),
            format: { maximumFractionDigits: 5 },
          },
          secondary: {
            title: t("contexts.angle"),
            format: { maximumFractionDigits: 2 },
          },
          samples: (id, _, limit) =>
            points
              .slice(0, limit + 1)
              .map((p, time) => ({
                time,
                primary: Number(p[id]),
                secondary: (Number(p[id]) % 1) * 360,
              })),
        },
      };
      return { series: bodies.map((p) => p.id), points, overview };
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
