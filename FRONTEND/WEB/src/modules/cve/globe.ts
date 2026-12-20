import { loadEarth, transition } from "@/shared/experience/camera";
import type { Painter } from "@/shared/experience/use-canvas";

const tau = Math.PI * 2;
const { sin, cos } = Math;
export const globe: Painter = (canvas, invalidate) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const land: number[][] = [];
  const stop = loadEarth((image) => {
    const map = document.createElement("canvas");
    map.width = 360;
    map.height = 180;
    const ink = map.getContext("2d")!;
    ink.drawImage(image, 0, 0, 360, 180);
    const pixels = ink.getImageData(0, 0, 360, 180).data;
    for (let j = 0; j < 180; j += 1.5) {
      const lat = ((j - 90) * tau) / 360;
      for (let i = 0; i < 360; i += 1.5 / cos(lat)) {
        const k = (Math.floor(j) * 360 + Math.floor(i)) * 4;
        if (pixels[k + 2] > pixels[k] * 1.26 || pixels[k] < 18) continue;
        land.push([((i - 180) * tau) / 360, cos(lat), sin(lat)]);
      }
    }
    invalidate();
  });
  return {
    dispose: stop,
    draw({ width: w, height: h, progress, time, x, y }) {
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const reveal = transition(2.12, 2.77, progress);
      if (!reveal) return;
      const mobile = w < 790;
      const r =
        Math.min(w * (mobile ? 0.41 : 0.214), h * (mobile ? 0.372 : 0.29)) *
        Math.exp((3 - progress) * 1.61);
      ctx.translate(w * (mobile ? 0.5 : 0.7), h * (mobile ? 0.535 : 0.445));
      ctx.rotate(-0.21 + y * 0.16);
      ctx.globalAlpha = reveal;
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.24);
      ["#051620", "#08343e", "#28ffd080", "#088f9800"].forEach((c, i) =>
        glow.addColorStop([0, 0.75, 0.805, 1][i], c),
      );
      ctx.fillStyle = glow;
      ctx.fillRect(-r * 1.25, -r * 1.25, r * 2.5, r * 2.5);
      ctx.strokeStyle = "#77ffe838";
      for (let i = -5; i <= 5; i++) {
        const a = (i * tau) / 24;
        ctx.beginPath();
        ctx.ellipse(0, r * sin(a), r * cos(a), 0.08 * r * cos(a), 0, 0, tau);
        ctx.stroke();
        if (i >= 0) {
          ctx.beginPath();
          ctx.ellipse(0, 0, r * cos(a), r, 0, 0, tau);
          ctx.stroke();
        }
      }
      const turn = time * 0.08 + x * 0.56 + (progress - 3) * 0.8 + 0.18;
      ctx.fillStyle = "#7bffe6";
      const nodes: number[][] = [];
      for (const [lon, c, s] of land) {
        const z = cos(lon + turn) * c;
        if (z <= 0) continue;
        const u = sin(lon + turn) * c * r,
          v = s * r;
        ctx.globalAlpha = reveal * (0.32 + 0.65 * z);
        ctx.fillRect(u, v, r * 0.013, r * 0.013);
      }
      // Illustrative network hubs are independent of the sample records.
      for (const [lon, c, s] of land.filter((_, i) => i % 113 === 0)) {
        const z = cos(lon + turn) * c;
        nodes.push([
          sin(lon + turn) * c * r,
          s * r,
          Math.max(0, Math.min(1, z * 6)),
        ]);
      }
      nodes.forEach(([a, b, z], i) => {
        const [u, v, depth] = nodes[(i + 5) % nodes.length];
        if (!z || !depth) return;
        const color = ["#ff8055", "#ffd970", "#ae94ff", "#48ffe2"][i % 4];
        const cx = (a + u) * 0.91,
          cy = (b + v) * 0.91;
        ctx.globalAlpha = reveal * z * depth;
        ctx.strokeStyle = color + "88";
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(a, b);
        ctx.quadraticCurveTo(cx, cy, u, v);
        ctx.stroke();
        const t = (time * 0.31 + i * 0.63) % 1,
          k = 1 - t;
        ctx.fillRect(
          a * k * k + 2 * cx * k * t + u * t * t,
          b * k * k + 2 * cy * k * t + v * t * t,
          3,
          3,
        );
        ctx.beginPath();
        ctx.arc(a, b, r * 0.015, 0, tau);
        ctx.fill();
        ctx.globalAlpha *= 0.45;
        ctx.beginPath();
        ctx.arc(a, b, r * (0.023 + 0.033 * t), 0, tau);
        ctx.stroke();
      });
    },
  };
};
