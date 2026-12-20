import { useState } from "react";
import Link from "next/link";
import { Orbit, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/shared/components/layout/site-header";
import { useLanguage } from "@/shared/language/language";
import { JourneyNav, useJourney } from "@/shared/experience/journey";
import { useCanvas } from "@/shared/experience/use-canvas";
import scene from "@/shared/experience/journey.module.css";
import { PlanetArt } from "./planet";
import { planets, type PlanetId } from "./adapter";
import { flyby } from "./flyby";
import { galaxy } from "./cosmos";
import styles from "./sky.module.css";

const stages = ["world", "system", "galaxy", "field"] as const;
const bodyId = {
  saturn: 0,
  mars: 1,
  neptune: 2,
  earth: 3,
  mercury: 4,
  venus: 5,
  jupiter: 6,
  uranus: 7,
};
export default function UniverseHome() {
  const { t, search } = useLanguage();
  const journey = useJourney(stages.length);

  const stars = useCanvas(galaxy, journey.progress, journey.paused);
  const [planet, select] = useState<PlanetId>("earth");
  const canvas = useCanvas(flyby, journey.progress, journey.paused, planet);
  const stage = stages[journey.chapter];
  const params = new URLSearchParams(search ?? "");
  params.set("planet", planet);
  return (
    <main ref={journey.track} className={`dark ${styles.sky} ${scene.track}`}>
      <div className={`${scene.stage} [--accent:#c4b5fd]`}>
        <SiteHeader
          showLogin
          icon={Orbit}
          title={t("space.atlas")}
          accent="text-violet-300"
        />
        <canvas
          data-body={bodyId[planet]}
          aria-hidden
          ref={canvas}
          className="peer pointer-events-none absolute inset-0 h-full w-full"
        />
        {stage === "world" && (
          <div
            className={`${styles.object} pointer-events-none peer-data-[ready=true]:hidden`}
          >
            <PlanetArt id={planet} />
          </div>
        )}
        <canvas aria-hidden ref={stars} className={styles.stars} />
        {
          <div className={styles.object}>
            <div
              data-system
              inert={stage !== "system"}
              className={styles.system}
              role="group"
              aria-label={t("contexts.universe")}
            >
              <span className={styles.sun} />
              {planets.map((id, i) => {
                const angle = i * 2.4 - 0.7,
                  r = 13 + i * 4.7;
                return (
                  <div key={id}>
                    <div
                      className={styles.orbit}
                      style={{ width: r * 2 + "%" }}
                    />
                    <button
                      aria-label={t(`contexts.${id}`)}
                      title={t(`contexts.${id}`)}
                      aria-pressed={id === planet}
                      onClick={() => {
                        select(id);
                        journey.visit(0);
                      }}
                      className={styles.body}
                      style={{
                        left: 50 + Math.cos(angle) * r + "%",
                        top: 50 + Math.sin(angle) * r + "%",
                      }}
                    >
                      <span
                        style={{
                          width: i === 4 ? 44 : i === 5 ? 41 : i < 2 ? 21 : 30,
                        }}
                      >
                        <PlanetArt id={id} />
                      </span>
                      <small>{t(`contexts.${id}`)}</small>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        }
        <section className={styles.caption}>
          <div className={scene.reveal} key={stage + planet}>
            <p className="mb-3 font-mono text-xs tracking-[.22em] text-violet-200 uppercase">
              {t("space.atlas")} / 0{journey.chapter + 1}
            </p>
            <h1 className="font-serif text-[clamp(2.8rem,7vw,7.6rem)] leading-none tracking-[-.06em]">
              {stage === "world"
                ? t(`contexts.${planet}`)
                : t(`journey.${stage}Title`)}
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300 sm:text-base">
              {t(`journey.${stage}Body`)}
            </p>
          </div>
          <Link
            className="mt-6 inline-flex items-center gap-4 rounded-full border border-violet-200/50 bg-violet-200/10 px-6 py-3 text-sm font-medium text-white hover:bg-violet-200/20"
            href={"/admin/?" + params}
          >
            {t("space.enter")}
            <ArrowUpRight size={18} />
          </Link>
        </section>
        <JourneyNav
          labels={stages.map((id) => t(`journey.${id}`))}
          journey={journey}
        />
      </div>
    </main>
  );
}
