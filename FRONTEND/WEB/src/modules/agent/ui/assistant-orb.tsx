import { useEffect, useId, useRef } from "react";
import { renderOrb } from "./orb-renderer";
import styles from "./assistant-orb.module.css";

export function AssistantOrb({
  size = 56,
  active = false,
}: {
  size?: number;
  active?: boolean;
}) {
  const id = useId();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;
    function start() {
      stop?.();
      stop = motion.matches ? undefined : renderOrb(canvas!);
    }
    function lost(e: Event) {
      e.preventDefault();
      stop?.();
    }
    start();
    motion.addEventListener("change", start);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", start);
    return () => {
      stop?.();
      motion.removeEventListener("change", start);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", start);
    };
  }, []);
  useEffect(() => {
    if (!active || !ref.current) return;
    const canvas = ref.current;
    canvas.dataset.phase = "thinking";
    const timer = setTimeout(() => (canvas.dataset.phase = "reply"), 280);
    return () => {
      clearTimeout(timer);
      delete canvas.dataset.phase;
    };
  }, [active]);
  return (
    <span
      aria-hidden="true"
      className={styles.orb}
      style={{ width: size, height: size }}
      data-active={active || undefined}
      data-large={size >= 56 || undefined}
    >
      <svg viewBox="0 0 100 100" focusable="false">
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="white" />
            <stop offset=".36" stopColor="#75efff" />
            <stop offset="1" stopColor="#1264ff" stopOpacity="0" />
          </linearGradient>
          <radialGradient id={id + "-light"}>
            <stop stopColor="#dbffff" />
            <stop offset="1" stopColor="#36caff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g fill={`url(#${id})`}>
          <path d="M-5 67Q14 0 51 46T105 21Q90 108 50 55T-5 86" />
          <path d="M-6 34Q23 82 52 45T106 51Q84 24 55 61T-6 34" />
          <path d="M25 -5Q23 33 55 49T71 105Q99 68 58 42T25 -5" opacity=".68" />
        </g>
        <circle cx="50" cy="50" r="29" fill={`url(#${id}-light)`} />
      </svg>
      {size > 24 && <canvas ref={ref} width={size * 2} height={size * 2} />}
    </span>
  );
}
