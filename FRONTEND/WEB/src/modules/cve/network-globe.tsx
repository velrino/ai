import {
  useState,
  useEffect,
  useId,
  useMemo,
  useRef,
  type RefObject,
  type PointerEvent,
} from "react";
import { useCanvas } from "@/shared/experience/use-canvas";
import { useLanguage } from "@/shared/language/language";
import { createGlobe, type HitTest } from "@/shared/experience/globe";
import styles from "./city.module.css";

const signals: Record<string, string> = {
  critical: "#ff764c",
  high: "#ffcb54",
  medium: "#bf9bff",
  low: "#52f6d2",
};

export function NetworkGlobe({
  rows,
  progress,
  paused,
  enabled,
  select,
}: {
  rows: Record<string, unknown>[];
  progress: RefObject<number>;
  paused: boolean;
  enabled: boolean;
  select: (id: string) => void;
}) {
  const { t } = useLanguage();
  const id = useId();
  const hit = useRef<HitTest>(() => null);
  const paint = useMemo(() => createGlobe(hit), []);
  const [active, setActive] = useState<number | null>(null);
  const tip = useRef<HTMLDivElement>(null);
  const colors = rows.map((row) => signals[String(row.level)]).join(",");
  const canvas = useCanvas(paint, progress, paused, colors + active);
  const entry = rows[active ?? 0];
  const interactive = enabled && !!rows.length;
  useEffect(() => {
    if (!interactive) {
      setActive(null);
      return;
    }
    const clear = () => setActive(null);
    function outside(event: Event) {
      if (event.target !== canvas.current) clear();
    }
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") clear();
    }
    window.addEventListener("keydown", dismiss);
    window.addEventListener("pointerdown", outside);
    window.addEventListener("scroll", clear);
    window.addEventListener("resize", clear);
    return () => {
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("pointerdown", outside);
      window.removeEventListener("scroll", clear);
      window.removeEventListener("resize", clear);
    };
  }, [interactive, canvas]);
  function show(index: number | null, x?: number, y?: number) {
    if (!interactive) return;
    if (index !== null && tip.current && canvas.current) {
      const { clientWidth: w, clientHeight: h } = canvas.current;
      tip.current.style.left =
        Math.min(w - 118, Math.max(118, x ?? w * (w < 790 ? 0.5 : 0.7))) + "px";
      const py = y ?? h * 0.47;
      tip.current.style.top =
        Math.min(h - 114, Math.max(8, py < 135 ? py + 22 : py - 122)) + "px";
    }
    setActive(index);
  }
  function inspect(event: PointerEvent<HTMLCanvasElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left,
      y = event.clientY - bounds.top;
    show(hit.current(x, y, event.pointerType === "touch"), x, y);
  }
  return (
    <>
      <canvas
        ref={canvas}
        className={styles.globe}
        data-colors={colors}
        data-active={active ?? undefined}
        aria-hidden={!interactive}
        tabIndex={interactive ? 0 : -1}
        role="slider"
        aria-label={t("security.queue")}
        aria-valuemin={1}
        aria-valuemax={Math.max(1, rows.length)}
        aria-valuenow={(active ?? 0) + 1}
        aria-valuetext={
          entry
            ? [entry.product, entry.severity, entry.status, entry.id].join(
                " · ",
              )
            : undefined
        }
        aria-describedby={active !== null ? id : undefined}
        onPointerMove={(e) => {
          if (e.pointerType !== "touch") inspect(e);
        }}
        onPointerDown={inspect}
        onPointerLeave={(e) => {
          if (e.pointerType !== "touch") setActive(null);
        }}
        onClick={() => {
          if (active !== null) select(String(entry.id));
        }}
        onBlur={() => setActive(null)}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) show(0);
        }}
        onKeyDown={(e) => {
          const index = active ?? 0;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            select(String(entry.id));
            return;
          }
          const keys: Record<string, number> = {
            Home: 0,
            End: rows.length - 1,
            ArrowRight: index + 1,
            ArrowUp: index + 1,
            ArrowLeft: index - 1,
            ArrowDown: index - 1,
          };
          if (!Object.hasOwn(keys, e.key)) return;
          e.preventDefault();
          show((keys[e.key] + rows.length) % rows.length);
        }}
      />
      <div
        ref={tip}
        id={id}
        role="tooltip"
        hidden={active === null || !interactive}
        className={styles.globeTip}
      >
        {entry && (
          <>
            <div>
              <strong>{String(entry.product)}</strong>
              <b style={{ color: signals[String(entry.level)] }}>
                {String(entry.severity)}
              </b>
            </div>
            <div>
              <code>{String(entry.id)}</code>
              <span>{String(entry.status)}</span>
            </div>
            <div>
              <span>{t("sample")}</span>
              <time>{String(entry.published)}</time>
            </div>
          </>
        )}
      </div>
    </>
  );
}
