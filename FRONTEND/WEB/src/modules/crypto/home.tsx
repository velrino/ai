import { useDomainData } from "@/shared/dashboard/use-domain-data";
import { useTransactions } from "./use-transactions";
import Link from "next/link";
import { Bitcoin, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/shared/components/layout/site-header";
import { useLanguage } from "@/shared/language/language";
import { JourneyNav, useJourney } from "@/shared/experience/journey";
import { useCanvas } from "@/shared/experience/use-canvas";
import scene from "@/shared/experience/journey.module.css";
import { particleMarket } from "./particle-market";
import { createGlobe } from "@/shared/experience/globe";
const earth = createGlobe(undefined, "amber");

export default function CryptoHome() {
  const { t, href, current } = useLanguage();
  const steps = ["coin", "coins", "signal", "planet"] as const;
  const journey = useJourney(steps.length);
  const key = steps[journey.chapter];
  const { state } = useDomainData("crypto");
  const symbols =
    state.status === "ready"
      ? state.data.table.rows.map((r) => r.symbol).join(",")
      : "";
  const changes =
    state.status === "ready"
      ? state.data.table.rows.map((row) => row.change24h).join(",")
      : "";
  const showTotals = journey.chapter >= 2;
  const stats = useTransactions(showTotals);
  const count = stats === null ? null : stats?.total;
  const globe = useCanvas(earth, journey.progress, journey.paused, count);
  const canvas = useCanvas(
    particleMarket,
    journey.progress,
    journey.paused,
    symbols + changes + count,
  );
  return (
    <main ref={journey.track} className={scene.track}>
      <div
        className={`dark ${scene.stage} [--journey-color:#ffab55] bg-[radial-gradient(ellipse_at_50%_33%,#422010,#140e0a_43%,#090807_74%)]`}
      >
        <SiteHeader
          icon={Bitcoin}
          title={t("title")}
          accent="text-orange-400"
          showLogin
        />
        <canvas
          aria-hidden
          ref={canvas}
          data-changes={changes}
          data-symbols={symbols}
          data-count={count ?? undefined}
          className="pointer-events-none absolute inset-x-0 top-[6%] h-[55%] [mask-image:linear-gradient(transparent,black_14%,black_83%,transparent)] w-full"
        />
        <canvas
          ref={globe}
          aria-hidden
          data-colors="#ffa338,#88baff"
          data-count={count ?? undefined}
          className="absolute inset-x-0 top-[6%] h-[55%] w-full pointer-events-none [mask-image:linear-gradient(transparent,black_9%,black_91%,transparent)]"
        />
        {key === "planet" && stats && (
          <div className="pointer-events-none absolute top-[33%] left-1/2 flex w-[min(92vw,100svh)] -translate-x-1/2 -translate-y-1/2 justify-between font-mono max-md:top-[55%] max-md:w-[82vw]">
            {(["bitcoin", "ethereum"] as const).map((name, i) => (
              <div
                key={name}
                className={i ? "text-right text-blue-300" : "text-orange-300"}
              >
                <div className="text-[10px] md:text-xs tracking-widest uppercase">
                  {name} · 24h
                </div>
                <div className="mt-1 text-sm md:text-xl text-white">
                  {stats[name].toLocaleString(current.locale)}
                </div>
                <div className="mt-2 h-px bg-current opacity-60" />
              </div>
            ))}
          </div>
        )}
        <div className="relative mx-auto mt-auto mb-[clamp(16px,5svh,70px)] w-full px-4 text-center">
          <div key={key} className={scene.reveal}>
            <h1 className="text-[clamp(2.3rem,min(7vw,9svh),6.5rem)] leading-none font-semibold tracking-[-.065em]">
              {t(`journey.${key}Title`)}{" "}
              <span className="text-orange-300">
                {key === "signal" && count != null
                  ? count.toLocaleString(current.locale)
                  : t(`journey.${key}Accent`)}
              </span>
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-orange-50/75 sm:text-base">
              {showTotals && count == null
                ? t(count === null ? "journey.offline" : "journey.connecting")
                : t(`journey.${key}Body`)}
            </p>
          </div>
          <Link
            href={href("/admin/")}
            className="mt-5 inline-flex items-center gap-3 rounded-full bg-orange-400 px-6 py-3 text-sm font-semibold text-black hover:bg-orange-300"
          >
            {t("preview")}
            <ArrowUpRight size={17} />
          </Link>
        </div>
        <JourneyNav
          journey={journey}
          labels={steps.map((k) => t(`journey.${k}`))}
        />
      </div>
    </main>
  );
}
