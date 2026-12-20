import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Pause, Play } from "lucide-react";
import { useLanguage } from "@/shared/language/language";
import styles from "./journey.module.css";

export function useJourney(count: number) {
  const track = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [chapter, setChapter] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, reduce] = useState(false);
  useEffect(() => {
    const el = track.current!;
    el.style.setProperty("--length", count * 100 + "svh");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function sync() {
      const length = el.offsetHeight - el.firstElementChild!.clientHeight;
      const value = Math.min(
        count - 1,
        Math.max(
          0,
          (-el.getBoundingClientRect().top / Math.max(length, 1)) * (count - 1),
        ),
      );
      progress.current = motion.matches ? Math.round(value) : value;
      setChapter(Math.round(value));
    }
    function update() {
      reduce(motion.matches);
      sync();
    }
    update();
    const observer = new ResizeObserver(sync);
    observer.observe(el);
    window.addEventListener("scroll", sync, { passive: true });
    motion.addEventListener("change", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", sync);
      motion.removeEventListener("change", update);
    };
  }, [count]);
  function visit(i: number) {
    const el = track.current!;
    const length = el.offsetHeight - el.firstElementChild!.clientHeight;
    window.scrollTo({
      top:
        scrollY + el.getBoundingClientRect().top + (length * i) / (count - 1),
      behavior: reduced ? "instant" : "smooth",
    });
  }
  return {
    track,
    chapter,
    progress,
    visit,
    paused: paused || reduced,
    reduced,
    toggle: () => setPaused((v) => !v),
  };
}

export function JourneyNav({
  journey,
  labels,
}: {
  journey: ReturnType<typeof useJourney>;
  labels: string[];
}) {
  const { t } = useLanguage();
  const { chapter, visit, toggle, paused, reduced } = journey;
  const end = chapter === labels.length - 1;
  return (
    <div className={styles.controls}>
      <nav aria-label={t("journey.chapters")}>
        {labels.map((label, i) => (
          <button
            key={i}
            aria-current={i === chapter ? "step" : undefined}
            onClick={() => visit(i)}
          >
            <span>0{i + 1}</span>
            {label}
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        {!reduced && (
          <button
            aria-label={t(paused ? "journey.play" : "journey.pause")}
            onClick={toggle}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        )}
        <button
          onClick={() => visit(end ? 0 : chapter + 1)}
          aria-label={t(end ? "journey.restart" : "journey.next")}
        >
          <span className="hidden md:inline">
            {t(end ? "journey.restart" : "journey.next")}
          </span>
          {end ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
        </button>
      </div>
    </div>
  );
}
