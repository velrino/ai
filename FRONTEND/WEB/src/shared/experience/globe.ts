import { loadEarth, transition } from "@/shared/experience/camera";
import type { Painter } from "@/shared/experience/use-canvas";

const { sin, cos, PI } = Math;
const radians = PI / 180;
type Vector = [number, number, number];
type Hit = { x: number; y: number; index: number };
export type HitTest = (x: number, y: number, touch: boolean) => number | null;
// Locations are illustrative anchors, independent of the underlying dataset.
const locations: [number, number][] = [
  [-23.55, -46.63],
  [40.71, -74],
  [51.51, -0.13],
  [6.52, 3.38],
  [-33.92, 18.42],
  [25.2, 55.27],
  [1.35, 103.82],
  [35.68, 139.69],
  [-33.87, 151.21],
  [19.08, 72.88],
  [37.77, -122.42],
  [19.43, -99.13],
  [-12.05, -77.04],
  [59.33, 18.07],
];
function sphere(lat: number, lon: number): Vector {
  return [cos(lat) * sin(lon), -sin(lat), cos(lat) * cos(lon)];
}
const hubs = locations.map(([lat, lon]) =>
  sphere(lat * radians, lon * radians),
);

function curve(a: Vector, b: Vector) {
  const angle = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  return Array.from({ length: 81 }, (_, i): Vector => {
    const t = i / 80;
    const height = 1.01 + sin(PI * t) * (0.06 + 0.085 * angle);
    const u = (sin((1 - t) * angle) * height) / sin(angle),
      v = (sin(t * angle) * height) / sin(angle);
    return [a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v];
  });
}
const routes = hubs.flatMap((a, index) =>
  [1, 3].map((step) => ({
    index,
    line: curve(a, hubs[(index + step) % hubs.length]),
  })),
);
const rings = Array.from({ length: 4 }, (_, i) =>
  Array.from({ length: 241 }, (_, j): Vector => {
    const a = (j * PI) / 120,
      r = 1.11 + i * 0.041,
      tilt = 0.76 + i * 0.75;
    const x = r * cos(a),
      y = r * sin(a) * 0.38;
    return [
      x * cos(tilt) - y * sin(tilt),
      x * sin(tilt) + y * cos(tilt),
      r * sin(a) * 0.925,
    ];
  }),
);
const grid = Array.from({ length: 17 }, (_, i) =>
  Array.from({ length: 121 }, (_, j) =>
    i < 12
      ? sphere((j * 1.5 - 90) * radians, i * 30 * radians)
      : sphere((i - 14) * 30 * radians, (j * PI) / 60),
  ),
);

export function createGlobe(
  hit?: { current: HitTest },
  style: "aqua" | "amber" = "aqua",
): Painter {
  const amber = style === "amber";
  return (canvas, invalidate) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const land: Vector[] = [];
    const stop = loadEarth((image) => {
      const map = document.createElement("canvas");
      map.width = 720;
      map.height = 360;
      const ink = map.getContext("2d")!;
      ink.drawImage(image, 0, 0, 720, 360);
      const pixels = ink.getImageData(0, 0, 720, 360).data;
      const stride = canvas.clientWidth < 790 ? 3.2 : 2.4;
      for (let j = 1; j < 360; j += stride) {
        const lat = ((180 - j) * PI) / 360;
        for (let i = 0; i < 720; i += stride / cos(lat)) {
          const k = (Math.floor(j) * 720 + Math.floor(i)) * 4;
          if (pixels[k + 2] > pixels[k] * 1.26 || pixels[k] < 18) continue;
          land.push(sphere(lat, ((i - 360) * PI) / 360));
        }
      }
      invalidate();
    });
    let angle = 0.39,
      last = 0;
    return {
      animate: (p) => p > 2.12,
      dispose: stop,
      draw({ width: w, height: h, time, progress }) {
        ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
        if (progress <= 2.12) {
          canvas.style.visibility = "hidden";
          return;
        }
        canvas.style.visibility = "visible";
        ctx.clearRect(0, 0, w, h);
        const reveal = transition(2.12, 2.77, progress);
        const dt = Math.min(0.06, time - last);
        last = time;
        if (!reveal) return;
        const colors = canvas.dataset.colors?.split(",") ?? [];
        if (!colors.length) return;
        const active = Number(canvas.dataset.active ?? -1);
        if (active < 0) angle += dt * 0.083;
        const mobile = w < 790;
        const r =
          (amber
            ? Math.min(w * 0.35, h * 0.356)
            : Math.min(
                w * (mobile ? 0.385 : 0.211),
                h * (mobile ? 0.353 : 0.285),
              )) * Math.exp((3 - progress) * 1.61);
        const cx = w * (amber || mobile ? 0.5 : 0.7),
          cy = h * (amber ? 0.5 : mobile ? 0.54 : 0.447);
        const yaw = angle + (progress - 3) * 0.8,
          cs = cos(yaw),
          sn = sin(yaw);
        const targets: Hit[] = [],
          visible: Hit[] = [];
        if (hit)
          hit.current = (x, y, touch) => {
            let nearest: number | null = null,
              dist = (touch ? 20 : 10) ** 2;
            function consider(point: Hit) {
              const d = (point.x - x) ** 2 + (point.y - y) ** 2;
              if (d < dist) {
                nearest = point.index;
                dist = d;
              }
            }
            targets.forEach(consider);
            if (nearest === null && (x - cx) ** 2 + (y - cy) ** 2 < r * r) {
              dist = Infinity;
              visible.forEach(consider);
            }
            return nearest;
          };
        ctx.translate(cx, cy);
        ctx.globalAlpha = reveal;
        const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.46);
        aura.addColorStop(0, amber ? "#ff923a" : "#0e8484");
        aura.addColorStop(0.66, amber ? "#693410" : "#0a4756");
        aura.addColorStop(0.685, amber ? "#ffc46aea" : "#46ffecae");
        aura.addColorStop(0.71, amber ? "#ff8e224a" : "#1bf2e24a");
        aura.addColorStop(1, amber ? "#ffb63800" : "#079fcd00");
        ctx.fillStyle = aura;
        ctx.fillRect(-r * 1.46, -r * 1.46, r * 2.92, r * 2.92);
        const sea = ctx.createRadialGradient(-r * 0.32, -r * 0.42, 0, 0, 0, r);
        sea.addColorStop(0, amber ? "#713723" : "#116373");
        sea.addColorStop(0.74, amber ? "#241529" : "#062333");
        sea.addColorStop(0.96, amber ? "#6e371a" : "#083c47");
        sea.addColorStop(1, amber ? "#ffefbe" : "#7ffff3");
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, PI * 2);
        ctx.fillStyle = sea;
        ctx.fill();
        function rotate([x, y, z]: Vector): Vector {
          const u = x * cs + z * sn,
            v = z * cs - x * sn;
          return [u * 0.98 + y * 0.199, y * 0.98 - u * 0.199, v];
        }
        function path(
          line: Vector[],
          color: string,
          width: number,
          index = -1,
          satellite = false,
        ) {
          ctx!.beginPath();
          let start = true;
          line.forEach((point) => {
            const [x, y, z] = satellite ? point : rotate(point);
            if (z < 0 && x * x + y * y < 1.001) {
              start = true;
              return;
            }
            if (start) ctx!.moveTo(x * r, y * r);
            else ctx!.lineTo(x * r, y * r);
            start = false;
            if (hit && index >= 0)
              targets.push({ x: cx + x * r, y: cy + y * r, index });
          });
          ctx!.lineWidth = width;
          ctx!.strokeStyle = color;
          ctx!.stroke();
        }
        for (const line of grid)
          path(line, amber ? "#ffbc692b" : "#71efef32", 0.8);
        const size = Math.max(1, r * (mobile ? 0.021 : 0.015));
        ctx.fillStyle = amber ? "#ffc377" : "#74ffe2";
        for (const [x, y, z] of land) {
          const depth = z * cs - x * sn;
          if (depth <= 0) continue;
          const u = x * cs + z * sn;
          ctx.globalAlpha = reveal * (0.4 + 0.43 * depth - 0.15 * y - 0.14 * u);
          ctx.fillRect(
            (u * 0.98 + y * 0.199) * r,
            (y * 0.98 - u * 0.199) * r,
            size,
            size,
          );
        }
        ctx.globalAlpha = reveal;
        function spark([x, y, z]: Vector, color: string, scale: number) {
          if (z < 0 && x * x + y * y < 1) return;
          const radius = Math.max(1.5, r * 0.009) * scale;
          ctx!.shadowColor = color;
          ctx!.shadowBlur = radius * 3;
          ctx!.beginPath();
          ctx!.arc(x * r, y * r, radius, 0, PI * 2);
          ctx!.fillStyle = color;
          ctx!.fill();
          ctx!.shadowBlur = 0;
          ctx!.fillStyle = "#fff";
          ctx!.fillRect(x * r - 1, y * r - 1, 2, 2);
        }
        rings.forEach((line, i) => {
          const id = i % colors.length;
          path(
            line,
            id === active ? "#cefff8" : amber ? "#ffb86456" : "#6affdf65",
            id === active ? 1.8 : 1,
            id,
            true,
          );
          spark(
            line[Math.floor((time * 17 + i * 59) % 240)],
            amber ? "#fff2ae" : "#b4fff7",
            1.18,
          );
        });
        for (const { index, line } of routes) {
          const id = index % colors.length;
          const color = colors[id];
          if (amber) {
            const count = Number(canvas.dataset.count ?? 2200000);
            const n = Math.min(160, Math.round(count / 1000 / routes.length));
            ctx!.fillStyle = color;
            for (let j = 0; j < n; j++) {
              const [x, y, z] = rotate(
                line[
                  Math.floor(
                    80 * ((time * (0.095 + 0.032 * (j % 4)) + j * 0.61803) % 1),
                  )
                ],
              );
              if (z < 0 && x * x + y * y < 1) continue;
              ctx!.globalAlpha = reveal * (0.28 + 0.48 * sin(j * 37) ** 2);
              ctx!.fillRect(
                x * r + sin(j * 83) * 3,
                y * r + cos(j * 65) * 3,
                1.6,
                1.6,
              );
            }
            ctx!.globalAlpha = reveal;
          }
          path(
            line,
            color + (active === id ? "ff" : "a8"),
            active === id ? 2.4 : 1.15,
            id,
          );
          spark(
            rotate(line[Math.floor((time * 18 + index * 31) % 80)]),
            color,
            1.1,
          );
        }
        hubs.forEach((hub, i) => {
          const [x, y, z] = rotate(hub);
          if (z <= 0) return;
          const index = i % colors.length,
            color = colors[index];
          const node = { x: cx + x * r, y: cy + y * r, index };
          targets.push(node);
          visible.push(node);
          spark([x, y, z], color, index === active ? 3.3 : 2.1);
          ctx!.beginPath();
          ctx!.arc(
            x * r,
            y * r,
            (index === active ? 12 : 7) + 3 * sin(time * 2 + i),
            0,
            2 * PI,
          );
          ctx!.strokeStyle = color;
          ctx!.lineWidth = 1;
          ctx!.stroke();
        });
      },
    };
  };
}
