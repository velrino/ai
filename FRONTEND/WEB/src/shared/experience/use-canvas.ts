import { useEffect, useRef, type RefObject } from "react";

export interface Frame {
  time: number;
  progress: number;
  x: number;
  y: number;
  width: number;
  height: number;
}
export type Painter = (
  canvas: HTMLCanvasElement,
  invalidate: () => void,
) =>
  | {
      draw: (frame: Frame) => void;
      animate?: (progress: number) => boolean;
      dispose?: () => void;
    }
  | undefined;

export function useCanvas(
  paint: Painter,
  progress: RefObject<number>,
  paused: boolean,
  revision?: unknown,
) {
  const ref = useRef<HTMLCanvasElement>(null);
  const invalidate = useRef(() => {});
  const stopped = useRef(paused);
  useEffect(() => {
    stopped.current = paused;
    invalidate.current();
  }, [paused, revision]);
  useEffect(() => {
    const canvas = ref.current!;
    const painter = paint(canvas, schedule);
    if (!painter) return;
    let frame = 0,
      last = 0,
      time = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      width = 0,
      height = 0,
      visible = false;
    function resize() {
      const scale = Math.min(
        devicePixelRatio,
        1.5,
        Math.sqrt(
          2200000 / Math.max(1, canvas.clientWidth * canvas.clientHeight),
        ),
      );
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      schedule();
    }
    function pointer(e: PointerEvent) {
      tx = e.clientX / innerWidth - 0.5;
      ty = e.clientY / innerHeight - 0.5;
    }
    function tick(now: number) {
      frame = 0;
      if (!stopped.current) {
        if (painter!.animate?.(progress.current) ?? true) {
          schedule();
          if (now - last < 31) return;
        }
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!stopped.current) {
        time += dt;
        x += (tx - x) * dt * 5;
        y += (ty - y) * dt * 5;
      }
      if (!width || !height) return;
      painter!.draw({ time, progress: progress.current, x, y, width, height });
    }
    function onModalChange() {
      if (document.body.hasAttribute("data-choosing-experience")) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else schedule();
    }
    function schedule() {
      if (
        visible &&
        !frame &&
        !document.body.hasAttribute("data-choosing-experience")
      )
        frame = requestAnimationFrame(tick);
    }
    document.addEventListener("experiencechange", onModalChange);
    invalidate.current = schedule;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    const size = new ResizeObserver(resize);
    resize();
    size.observe(canvas);
    observer.observe(canvas);
    window.addEventListener("pointermove", pointer);
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      document.removeEventListener("experiencechange", onModalChange);
      invalidate.current = () => {};
      observer.disconnect();
      size.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("scroll", schedule);
      painter.dispose?.();
    };
  }, [paint, progress]);
  return ref;
}
