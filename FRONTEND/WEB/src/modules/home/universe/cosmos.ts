import { transition } from "@/shared/experience/camera";
import { deepField } from "./field";
import type { Painter } from "@/shared/experience/use-canvas";

export const galaxy: Painter = (canvas) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let field: ReturnType<typeof deepField> | undefined;
  const system =
    canvas.parentElement!.querySelector<HTMLElement>("[data-system]")!;
  const traveler =
    canvas.parentElement!.querySelector<HTMLElement>("[data-traveler]")!;
  const stars = Array.from({ length: 9600 }, (_, i) => {
    const radius = ((i * 0.618033989) % 1) ** 1.52;
    const angle =
      radius * 4.6 + ((i % 3) * Math.PI * 2) / 3 + Math.sin(i * 44) * 0.09;
    const width = i % 7 === 0 ? 0.16 : 0.012 + 0.04 * radius;
    return {
      x: radius * Math.cos(angle) + Math.sin(i * 131) * width,
      y: radius * Math.sin(angle) + Math.sin(i * 33) * width,
      z: Math.sin(i * 16) * 0.023,
      light: i % 17 === 0,
    };
  });
  let distant: HTMLCanvasElement | undefined;
  function starMap() {
    if (distant) return distant;
    distant = document.createElement("canvas");
    distant.width = distant.height = 512;
    const ink = distant.getContext("2d")!;
    ink.globalCompositeOperation = "lighter";
    for (const star of stars) {
      ink.fillStyle = star.light ? "#fff6e4" : "#aaaaffac";
      const size = star.light ? 3.4 : 1.85;
      ink.fillRect(
        256 + 230 * star.x,
        256 + 230 * (star.y + star.z),
        size,
        size,
      );
    }
    return distant;
  }
  let previous = -1;
  return {
    animate: (p) => p > 1.1,
    draw({ width: w, height: h, time, progress, x, y }) {
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (progress !== previous || progress <= 1.7) {
        previous = progress;
        // Track the selected orbit in the same coordinate space as the Sun.
        const selected = system.querySelector<HTMLElement>(
          "[aria-pressed=true]",
        )!;
        const dx = selected.offsetLeft - system.clientWidth / 2,
          dy = selected.offsetTop - system.clientHeight / 2;
        const pull = transition(0.18, 1, progress);
        const scale = Math.exp((1 - progress) * (progress < 1 ? 1.58 : 3.7));
        const fade = 1 - transition(1.22, 1.7, progress);
        const xShift = dx * scale * (pull - 1),
          yShift = dy * scale * (pull - 1);
        system.style.transform = `translate(${xShift}px,${yShift}px) scale(${scale})`;
        system.style.opacity = String(transition(0.32, 0.84, progress) * fade);
        system.style.setProperty(
          "--labels",
          String(transition(0.76, 0.97, progress)),
        );
        const target =
          (selected.querySelector("span")!.offsetWidth *
            (traveler.querySelector("canvas")!.dataset.body === "0"
              ? 1
              : 0.525)) /
          system.clientWidth;
        const zoom = progress < 1 ? Math.pow(target, progress) : target * scale;
        traveler.style.transform = `translate(${dx * scale * pull}px,${dy * scale * pull}px) scale(${zoom})`;
        traveler.style.opacity = String(fade);
      }
      if (progress <= 1.1) return;
      const mobile = w / h < 1.02;
      ctx.translate(w * (mobile ? 0.5 : 0.74), h * (mobile ? 0.31 : 0.49));
      ctx.rotate(-0.5);
      const travel =
        Math.min(w * (mobile ? 0.46 : 0.24), h * (mobile ? 0.2 : 0.44)) *
        Math.exp((2 - progress) * 2.4);
      const beyond = transition(2, 3, progress);
      if (beyond)
        (field ??= deepField())(
          ctx,
          travel * 13,
          time,
          transition(2.02, 2.66, progress),
        );
      const radius = travel * (1 + 0.66 * beyond);
      const far = transition(2.22, 2.58, progress);
      const turn = time * 0.065 + x * 0.34 + progress * 2;
      const cs = Math.cos(turn),
        sn = Math.sin(turn);
      const opacity = Math.min(1, (progress - 1.1) * 2);
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      glow.addColorStop(0, "#ffddb9");
      glow.addColorStop(0.14, "#b788d15c");
      glow.addColorStop(1, "#584cfa00");
      ctx.globalAlpha = opacity;
      ctx.scale(1, 0.58);
      ctx.fillStyle = glow;
      ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
      ctx.scale(1, 1 / 0.58);
      if (far) {
        ctx.save();
        ctx.globalAlpha = far;
        ctx.scale(1, 0.63 + y * 0.2);
        ctx.rotate(turn);
        const size = (radius * 256) / 230;
        ctx.drawImage(starMap(), -size, -size, size * 2, size * 2);
        ctx.restore();
      }
      if (far < 1)
        for (const star of stars) {
          const px = star.x * cs - star.y * sn,
            py = star.y * cs + star.x * sn;
          const size = (star.light ? 2.1 : 1.22) * (1 - 0.84 * beyond);
          ctx.globalAlpha = opacity * (1 - far) * (star.light ? 0.94 : 0.55);
          ctx.fillStyle = star.light ? "#fff5df" : "#979bf9";
          ctx.fillRect(
            px * radius,
            (py * (0.63 + y * 0.2) + star.z) * radius,
            size,
            size,
          );
        }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
};
