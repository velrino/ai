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
  function token(symbol: string, i: number, change: number) {
    const cached = sprites.get(symbol);
    if (cached) return cached;
    const face = document.createElement("canvas");
    face.width = face.height = 144;
    const c = face.getContext("2d")!;
    c.translate(72, 72);
    const tint =
      [
        "#ffb158",
        "#a3aeff",
        "#65eabb",
        "#7bbcff",
        "#ffcf43",
        "#e8edff",
        "#a48dff",
      ][i] ?? (change < 0 ? "#ff946c" : "#ffcb7e");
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
    c.fillText(symbol, 0, -11, 96);
    c.fillStyle = change < 0 ? "#ff9986" : "#66f1c6";
    c.font = "bold 21px ui-monospace, monospace";
    c.fillText((change > 0 ? "+" : "") + change.toFixed(1) + "%", 0, 23, 85);
    sprites.set(symbol, face);
    return face;
  }
  const cells = [5, 8, 8, 9, 8, 7, 5]
    .flatMap((n, row) =>
      Array.from({ length: n }, (_, i) => ({ x: i - (n - 1) / 2, y: row - 3 })),
    )
    .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  const palette = ["#f66a18", "#ff8f35", "#ffba64", "#ffe6a3", "#fff8e0"];
  return {
    animate: (p) => p < 2.72,
    draw({ width: w, height: h, time, progress: p, x: mx, y: my }) {
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (p >= 2.72) return;
      const world = transition(2.12, 2.72, p);
      const network = transition(1, 1.97, p);
      const reveal = transition(0.1, 0.78, p);
      const zoom = Math.exp(1.52 * (1 - p));
      const dx = Math.min(w * 0.102, h * 0.231) * zoom;
      const dy = Math.min(h * 0.119, w * 0.119) * zoom;
      const radius = Math.min(w * 0.38, h * 0.335) * Math.exp(-1.75 * p);
      ctx.translate(w / 2, h * 0.5);
      const symbols = canvas.dataset.symbols?.split(",") ?? [];
      const changes = canvas.dataset.changes?.split(",").map(Number) ?? [];
      const turn = 0.4 + 0.24 * sin(time * 0.7) + mx * 0.75 + p * tau;
      const tilt = -0.15 + my * 0.65 + 0.1 * sin(time * 0.45);
      const nodes = cells.map(({ x, y }, i) => {
        const z = sin(i * 73 + time * 0.55);
        const a = i * 2.39996 + time * 0.025;
        const d = Math.sqrt(i / 50) * network;
        const xx = (x + mx * z * 0.32) * dx + cos(a) * d * w * 0.43;
        const yy = (y + my * z * 0.24) * dy + sin(a) * d * h * 0.38;
        return {
          x: xx,
          y: yy + z * dy * 0.07,
          r:
            Math.min(dx, dy) *
            (0.5 - 0.23 * Math.sqrt(i / 50)) *
            (1 + 0.055 * z),
        };
      });
      const fade = (1 - world) * reveal;
      if (fade > 0) {
        ctx.lineWidth = 0.9;
        ctx.globalCompositeOperation = "lighter";
        for (let i = 1; i < nodes.length; i++) {
          const node = nodes[i];
          for (const target of [
            Math.floor((i - 1) / 2),
            (i * 7 + 3) % nodes.length,
          ]) {
            const other = nodes[target];
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            const bend = (node.x + other.x) / 2;
            ctx.bezierCurveTo(bend, node.y, bend, other.y, other.x, other.y);
            ctx.strokeStyle = i % 3 ? "#ff9e45" : "#76b9ff";
            ctx.globalAlpha = fade * (0.14 + 0.36 * network);
            ctx.stroke();
            const pulses =
              1 +
              Math.round(
                (network * Number(canvas.dataset.count ?? 2200000)) / 98000,
              );
            for (let j = 0; j < Math.min(pulses, 60); j++) {
              const t =
                  (time * (0.1 + 0.03 * (i % 5)) + i * 0.318 + j * 0.618) % 1,
                k = 1 - t;
              const px = k ** 3 * node.x + 3 * k * t * bend + t ** 3 * other.x;
              const py = node.y + (other.y - node.y) * t * t * (3 - 2 * t);
              ctx.fillStyle = ctx.strokeStyle;
              ctx.globalAlpha = fade * 0.88;
              ctx.fillRect(px, py, 2.4, 1.8);
              ctx.globalAlpha = fade * 0.13;
              ctx.fillRect(px - 3, py - 2, 9, 6);
            }
          }
        }
        ctx.globalCompositeOperation = "source-over";
        nodes.forEach(({ x, y, r }, i) => {
          if (i === 0 || !symbols[i]) return;
          ctx.save();
          ctx.translate(x, y);
          ctx.transform(1, sin(time * 0.5 + i) * 0.08, 0, 0.95, 0, 0);
          ctx.globalAlpha = fade;
          ctx.shadowColor = changes[i] < 0 ? "#ff433c99" : "#ff983c99";
          ctx.shadowBlur = r * 0.68;
          ctx.fillStyle = "#612d10";
          ctx.beginPath();
          ctx.arc(0, r * 0.12, r, 0, tau);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.drawImage(token(symbols[i], i, changes[i]), -r, -r, r * 2, r * 2);
          ctx.restore();
        });
      }
      const cs = cos(turn),
        sn = sin(turn),
        ct = cos(tilt),
        st = sin(tilt);
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < dots.length; i += p > 0.67 ? 4 : 1) {
        const [vx, vy, vz] = dots[i];
        const z = vz * cs - vx * sn,
          scale = radius / (1.06 - z * 0.14);
        const x = (vx * cs + vz * sn) * scale,
          y = (vy * ct - z * st) * scale;
        const light = 0.5 + 0.5 * sin(i * 2.39996 + time + vy * 2);
        const size = (0.0038 + 0.008 * light) * radius + 0.3;
        ctx.fillStyle = palette[Math.floor(light * 4.99)];
        ctx.globalAlpha = (1 - world) * (0.4 + 0.34 * light);
        ctx.fillRect(x, y, size, size);
        if (i % 9 === 0) {
          ctx.globalAlpha = 0.055 * (1 - world);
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
