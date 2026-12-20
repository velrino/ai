import { planets } from "./adapter";
import { useState } from "react";
import { Orbit } from "lucide-react";
import { SiteHeader } from "@/shared/components/layout/site-header";
import { useDomainData } from "@/shared/dashboard/use-domain-data";
import { DashboardStatus } from "@/shared/dashboard/loading";
import { DataTable } from "@/shared/dashboard/data-table";
import { useLanguage } from "@/shared/language/language";
import { PlanetArt, colors } from "./planet";
import styles from "./sky.module.css";

export default function UniverseDashboard() {
  const { t, current, search } = useLanguage();
  const { state, retry } = useDomainData("universe");
  const [index, select] = useState(() => {
    const id = new URLSearchParams(search ?? "").get("planet");
    const i = planets.findIndex((p) => p === id);
    return i < 0 ? 5 : i;
  });
  const [day, setDay] = useState(90);
  const format = (n: number) =>
    n.toLocaleString(current.locale, { maximumFractionDigits: 2 });
  const data = state.status === "ready" ? state.data : null;
  const bodies = data?.series.bodies;
  const planet = bodies?.[index];
  const turns = planet && data ? Number(data.series.points[day][planet.id]) : 0;
  return (
    <div className={`dark ${styles.sky}`}>
      <SiteHeader
        dashboard
        theme={false}
        icon={Orbit}
        title={t("space.atlas")}
        accent="text-violet-300"
      />
      <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-8">
        {planet && bodies && data ? (
          <>
            <h1 className="sr-only">{t("contexts.universe")}</h1>
            <nav
              aria-label={t("contexts.planet")}
              className="grid grid-cols-4 border-y border-white/15 md:grid-cols-8"
            >
              {bodies.map((p, i) => (
                <button
                  key={p.id}
                  aria-pressed={i === index}
                  onClick={() => select(i)}
                  className="flex flex-col items-center justify-center gap-2 border-b-2 border-transparent py-4 text-xs text-slate-300 hover:text-white aria-pressed:border-violet-300 aria-pressed:bg-violet-300/10 aria-pressed:text-white sm:text-sm"
                >
                  <span
                    className="size-3 rounded-full"
                    style={{
                      background: `radial-gradient(circle at 25% 20%,${colors[p.id][0]},${colors[p.id][1]} 55%,#121324)`,
                    }}
                  />
                  {t(`contexts.${p.id}`)}
                </button>
              ))}
            </nav>
            <section className="grid items-center gap-2 py-6 md:grid-cols-[1.15fr_1fr] md:gap-10">
              <div className="mx-auto w-full max-w-72 md:max-w-xl">
                <PlanetArt id={planet.id} />
              </div>
              <div aria-live="polite">
                <p className="font-mono text-xs tracking-[.22em] text-violet-200 uppercase">
                  {t("contexts.planet")} / 0{index + 1}
                </p>
                <h2 className="mt-2 font-serif text-6xl tracking-tight lg:text-8xl">
                  {t(`contexts.${planet.id}`)}
                </h2>
                <dl className="my-7 grid grid-cols-2 gap-x-3 gap-y-5">
                  {(
                    [
                      ["diameter", "km"],
                      ["gravity", "m/s²"],
                      ["distance", "× 10⁶ km"],
                      ["period", t("contexts.days")],
                    ] as const
                  ).map(([key, unit]) => (
                    <div key={key} className="border-t border-white/15 pt-3">
                      <dt className="text-xs text-slate-300">
                        {t(`contexts.${key}`)}
                      </dt>
                      <dd className="mt-1 text-xl tabular-nums">
                        {format(planet[key])}{" "}
                        <span className="text-xs text-violet-200">{unit}</span>
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="rounded-2xl border border-violet-300/20 bg-violet-200/5 p-4">
                  <label
                    className="flex justify-between gap-3 text-sm"
                    htmlFor="elapsed"
                  >
                    {data.insight.title}
                    <span>
                      {day} {t("contexts.days")}
                    </span>
                  </label>
                  <input
                    type="range"
                    id="elapsed"
                    min={0}
                    max={365}
                    value={day}
                    onChange={(e) => setDay(Number(e.target.value))}
                    className="my-3 w-full cursor-pointer accent-violet-300"
                  />
                  <div className="mb-2 text-xl text-violet-200">
                    {format(turns * 100)}%{" "}
                    <span className="text-sm">{t("space.orbit")}</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    {data.insight.bullets[0]}
                  </p>
                </div>
              </div>
            </section>
            <details className="border-t border-white/20 py-4">
              <summary className="mb-4 cursor-pointer text-lg">
                {t("space.compare")}
              </summary>
              <DataTable data={data.table} />
            </details>
            <a
              className="text-xs text-slate-400 underline"
              href="https://nssdc.gsfc.nasa.gov/planetary/factsheet/"
            >
              NASA · Planetary Fact Sheet
            </a>
          </>
        ) : (
          <DashboardStatus error={state.status === "error"} retry={retry} />
        )}
      </main>
    </div>
  );
}
