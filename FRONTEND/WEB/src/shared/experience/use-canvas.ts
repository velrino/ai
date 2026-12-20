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
) => { draw: (frame: Frame) => void; dispose?: () => void } | undefined;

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
      const scale = Math.min(devicePixelRatio, 1.65);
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
        schedule();
        if (now - last < 32) return;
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
    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(tick);
    }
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
