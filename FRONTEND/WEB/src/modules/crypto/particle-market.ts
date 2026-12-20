import { transition } from "@/shared/experience/camera";
import type { Painter } from "@/shared/experience/use-canvas";

const tau = Math.PI * 2;
const { sin, cos } = Math;

function coin() {
  // Sample the two counters and double stems of the Bitcoin mark.
  const stencil = document.createElement("canvas");
  stencil.width = stencil.height = 200;
  const ink = stencil.getContext("2d")!;
  ink.translate(100, 100);
  ink.rotate(0.22);
  ink.fill(
    new Path2D(
      "M-45 -55H-21V-73H-11V-55H2V-73H12V-54C50 -52 54 -18 31 -6C66 3 53 53 12 54V73H2V55H-11V73H-21V55H-45V40H-33V-40H-45Z M-10 -39V-9C28 -7 28 -40 -10 -39Z M-10 6V39C34 41 34 3 -10 6Z",
    ),
    "evenodd",
  );
  const mask = ink.getImageData(0, 0, 200, 200).data;
  const points = [];
  for (let i = 0; i < 40000; i += 2) {
    const u = ((i % 200) - 100) / 100,
      v = (Math.floor(i / 200) - 100) / 100;
    if (mask[i * 4 + 3] > 110) points.push([u, v, 0.11]);
  }
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 300; i++) {
      const a = (tau * i) / 300 + j * 0.001;
      const r = j === 0 ? 0.83 : j === 1 ? 0.86 : j === 2 ? 0.94 : 1;
      points.push([cos(a) * r, sin(a) * r, 0.1 - Math.max(j - 3, 0) * 0.023]);
    }
  return points;
}

export const particleMarket: Painter = (canvas) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dots = coin();
  const sprites = new Map<string, HTMLCanvasElement>();
  function token(symbol: string, i: number) {
    const cached = sprites.get(symbol);
    if (cached) return cached;
    const face = document.createElement("canvas");
    face.width = face.height = 144;
    const c = face.getContext("2d")!;
    c.translate(72, 72);
    const tint = ["#ffae48", "#93b7ff", "#62ecd1", "#ffce75", "#d699fc"][i % 5];
    const metal = c.createLinearGradient(-48, -52, 44, 60);
    ["#fff8d8", tint, "#45291e", tint, "#fff9dc"].forEach((color, j) =>
      metal.addColorStop(j / 4, color),
    );
    c.beginPath();
    c.arc(0, 0, 65, 0, tau);
    c.strokeStyle = metal;
    c.lineWidth = 10;
    c.stroke();
    c.fillStyle = "#170e0c";
    c.fill();
    c.beginPath();
    c.arc(0, 0, 53, 0, tau);
    c.lineWidth = 4;
    c.setLineDash([2, 4]);
    c.stroke();
    const satin = c.createLinearGradient(-40, -50, 35, 60);
    satin.addColorStop(0, tint + "aa");
    satin.addColorStop(0.6, tint + "09");
    satin.addColorStop(1, tint + "73");
    c.fillStyle = satin;
    c.fill();
    c.fillStyle = "#fff4dc";
    c.font = "bold 38px system-ui";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(symbol, 0, 0, 94);
    sprites.set(symbol, face);
    return face;
  }
  const palette = ["#f66a18", "#ff8f35", "#ffba64", "#ffe6a3", "#fff8e0"];
  return {
    draw({ width: w, height: h, time, progress: p, x: mx, y: my }) {
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const zoom = Math.exp(-1.68 * p);
      const radius = Math.min(w * 0.39, h * 0.342) * zoom;
      ctx.translate(w / 2, h * 0.5);
      const network = transition(1, 1.87, p);
      const reveal = transition(0.09, 0.72, p);
      const symbols = canvas.dataset.symbols?.split(",").slice(1) ?? [];
      const spread = Math.min(w * 0.47, h * 0.84) * zoom * Math.exp(1.68);
      const flat = Math.min(0.92, (h * 0.41) / Math.min(w * 0.47, h * 0.84));
      const turn = 0.4 + 0.24 * sin(time * 0.7) + mx * 0.9 + p * tau;
      const tilt = -0.15 + my * 0.65 + 0.1 * sin(time * 0.45);
      if (network) {
        // Bundle transactions into luminous paths. One pulse represents ~1,000 transfers.
        const total = Math.min(
          6000,
          Math.round(Number(canvas.dataset.count ?? 2200000) / 1000),
        );
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 64; i++) {
          const angle = i * 2.39996 + time * 0.022;
          const length = spread * (2 + (i % 13) * 0.38);
          const bend = 0.36 * sin(i * 51 + time * 0.16);
          ctx.save();
          ctx.scale(1, flat);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(length * 0.5, length * bend, length, 0);
          ctx.strokeStyle = i % 4 ? "#ff802e" : "#7abaff";
          ctx.globalAlpha = 0.16 * network;
          ctx.stroke();
          for (let j = i; j < total; j += 64) {
            const t = (j * 0.618034 + time * (0.06 + 0.01 * (i % 9))) % 1;
            const u = length * t,
              v = length * (2 * bend * t * (1 - t) + 0.016 * sin(j * 321));
            ctx.fillStyle = j % 5 ? ctx.strokeStyle : "#fffac2";
            ctx.globalAlpha = network * (0.25 + 0.75 * sin(t * Math.PI));
            ctx.fillRect(u, v, 1 + (j % 5), 2.6);
            if (j % 6 === 0) {
              ctx.globalAlpha *= 0.18;
              ctx.fillRect(u - 10, v - 2, 22, 6);
            }
          }
          ctx.restore();
        }
        ctx.globalCompositeOperation = "source-over";
      }
      let offset = 0;
      for (const [ring, n] of [7, 11, 14, 17].entries()) {
        const r = spread * (0.33 + 0.214 * ring);
        ctx.globalAlpha = 0.23 * reveal;
        ctx.strokeStyle = "#ffb466";
        ctx.beginPath();
        ctx.ellipse(0, 0, r, r * flat, 0, 0, tau);
        ctx.stroke();
        for (let i = 0; i < n; i++) {
          const symbol = symbols[offset++];
          if (!symbol || !reveal) continue;
          const a =
            (i * tau) / n +
            ring * 1.75 +
            (time * 0.046 + p * 0.42) * (ring % 2 ? -1 : 1);
          const size =
            spread * (0.105 + 0.043 * (1 - ring / 3)) * (0.9 + 0.1 * sin(a));
          ctx.globalAlpha = reveal;
          ctx.drawImage(
            token(symbol, offset),
            r * cos(a) - size / 2,
            r * flat * sin(a) - size / 2,
            size,
            size,
          );
        }
      }
      const cs = cos(turn),
        sn = sin(turn),
        ct = cos(tilt),
        st = sin(tilt);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < dots.length; i++) {
        const [vx, vy, vz] = dots[i];
        const z = vz * cs - vx * sn,
          scale = radius / (1.06 - z * 0.14);
        const x = (vx * cs + vz * sn) * scale,
          y = (vy * ct - z * st) * scale;
        const light = 0.5 + 0.5 * sin(i * 2.39996 + time + vy * 2);
        const size = (0.0038 + 0.008 * light) * radius + 0.3;
        ctx.fillStyle = palette[Math.floor(light * 4.99)];
        ctx.globalAlpha = 0.4 + 0.34 * light;
        ctx.fillRect(x, y, size, size);
        if (i % 9 === 0) {
          ctx.globalAlpha = 0.055;
          ctx.fillRect(x - size * 2, y - size * 2, size * 5, size * 5);
        }
      }
      for (let j = 0; j < 1000; j++) {
        const a = j * 2.39996 + time * 0.038;
        const r = radius * (1.28 + (j % 100) * 0.027);
        ctx.fillStyle = "#ffb760";
        ctx.globalAlpha = (1 - network) * (0.24 + 0.21 * sin(j + time));
        ctx.fillRect(
          r * cos(a) * 1.75,
          r * sin(a) * 0.72 + mx * r * 0.16,
          1.4,
          1.4,
        );
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  };
};
