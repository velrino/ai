import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  ScanLine,
} from "lucide-react";
import { SiteHeader } from "@/shared/components/layout/site-header";
import { useLanguage } from "@/shared/language/language";
import { useDomainData } from "@/shared/dashboard/use-domain-data";
import { DashboardStatus } from "@/shared/dashboard/loading";
import { JourneyNav, useJourney } from "@/shared/experience/journey";
import { useCanvas } from "@/shared/experience/use-canvas";
import scene from "@/shared/experience/journey.module.css";
import { NetworkGlobe } from "./network-globe";
import { city } from "./city";
import styles from "./city.module.css";

const modes = ["total", "open", "critical", "global"] as const;
type Row = Record<string, unknown>;
type Journey = ReturnType<typeof useJourney>;

function District({
  rows,
  active,
  selected,
  select,
  journey,
}: {
  rows: Row[];
  active: Row[];
  selected: Row | undefined;
  select: (id: string) => void;
  journey: Journey;
}) {
  const { t } = useLanguage();
  const products = [...new Set(rows.map((row) => String(row.product)))];
  const canvas = useCanvas(
    city,
    journey.progress,
    journey.paused,
    selected?.id,
  );
  return (
    <section className={styles.district} aria-label={t("security.queue")}>
      <NetworkGlobe
        rows={rows}
        progress={journey.progress}
        paused={journey.paused}
        enabled={journey.chapter === 3}
        select={select}
      />
      <canvas aria-hidden ref={canvas} />
      {products.map((product, i) => {
        const findings = active.filter((row) => row.product === product);
        const chosen = selected?.product === product;
        const current = selected ? findings.indexOf(selected) : -1;
        return (
          <button
            key={product}
            className={styles.pin}
            data-tower={i}
            disabled={!findings.length || journey.chapter === 3}
            data-level={["critical", "high", "medium", "low"].find((level) =>
              findings.some(
                (row) => row.state === "open" && row.level === level,
              ),
            )}
            data-hot={findings.some((row) => row.isCritical)}
            aria-pressed={chosen}
            onClick={() =>
              select(String(findings[(current + 1) % findings.length].id))
            }
          >
            <span>{product}</span>
            <b>{findings.length}</b>
          </button>
        );
      })}
    </section>
  );
}

export default function SecurityHome() {
  const { state, retry } = useDomainData("cve");
  const { t, search } = useLanguage();
  const journey = useJourney(modes.length);
  const mode = modes[journey.chapter];
  const [target, setTarget] = useState("");
  const params = new URLSearchParams(search ?? "");
  params.set("queue", mode === "global" ? "total" : mode);
  const rows = state.status === "ready" ? state.data.table.rows : [];
  const active = rows.filter(
    (row) =>
      mode === "total" ||
      mode === "global" ||
      (mode === "open" ? row.state === "open" : row.isCritical),
  );
  const selected = active.find((row) => row.id === target) ?? active[0];
  const index = active.indexOf(selected);
  function step(delta: number) {
    setTarget(
      String(active[(index + delta + active.length) % active.length].id),
    );
  }
  return (
    <main ref={journey.track} className={scene.track}>
      <div className={`dark ${scene.stage} ${styles.console}`}>
        <SiteHeader
          showLogin
          icon={ShieldCheck}
          title={t("security.title")}
          accent="text-teal-300"
        />
        {state.status === "ready" && (
          <District
            rows={rows}
            active={active}
            selected={selected}
            select={setTarget}
            journey={journey}
          />
        )}
        <div className={styles.layout}>
          <div className={styles.intro}>
            <div key={mode} className={scene.reveal}>
              <p className={styles.label}>
                <ScanLine size={16} /> CVE / {t("sample")}
              </p>
              <h1>
                {t(`journey.${mode}Title`)}{" "}
                <em>{t(`journey.${mode}Emphasis`)}</em>
              </h1>
              <p className={styles.copy}>{t(`journey.${mode}Body`)}</p>
            </div>
            <Link href={"/admin/?" + params} className={styles.action}>
              {t("security.enter")}
              <ArrowUpRight size={17} />
            </Link>
          </div>
          {state.status !== "ready" ? (
            <DashboardStatus error={state.status === "error"} retry={retry} />
          ) : (
            selected && (
              <div className={styles.inspect}>
                <div className={styles.summary}>
                  <span>
                    {t("security.record")} {String(index + 1).padStart(2, "0")}{" "}
                    / {String(active.length).padStart(2, "0")}
                  </span>
                  <button aria-label={t("previous")} onClick={() => step(-1)}>
                    <ChevronLeft size={16} />
                  </button>
                  <button aria-label={t("next")} onClick={() => step(1)}>
                    <ChevronRight size={16} />
                  </button>
                </div>
                <div aria-live="polite" className={styles.readout}>
                  <strong>{String(selected.product)}</strong>
                  <span data-critical={Boolean(selected.isCritical)}>
                    {String(selected.severity)}
                  </span>
                  <span>
                    {String(selected.id)} · {String(selected.status)}
                  </span>
                  <time>{String(selected.published)}</time>
                </div>
              </div>
            )
          )}
        </div>
        <JourneyNav
          journey={journey}
          labels={modes.map((m) => t(`journey.${m}`))}
        />
      </div>
    </main>
  );
}
