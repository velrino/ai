import { transition } from "@/shared/experience/camera";
import type { Painter } from "@/shared/experience/use-canvas";

type Point = [number, number];
type Block = {
  x: number;
  z: number;
  size: number;
  height: number;
  seed: number;
  pin?: HTMLButtonElement;
};

const yaw = 0.68;
const tau = Math.PI * 2;
const { sin, cos } = Math;
function noise(i: number) {
  const n = sin(i * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function district(pins: HTMLButtonElement[]) {
  // Keep the five demo landmarks separated in screen space at the initial camera angle.
  const sites = [
    [0, 0, 4.5],
    [-3.35, -2, 2.15],
    [3.25, -2.2, 2.5],
    [-2.3, 2.9, 2.2],
    [2.6, 3.1, 2.35],
  ];
  const towers: Block[] = pins.map((pin, i) => {
    const angle = (tau * i) / pins.length;
    const [u, d, height] = sites[i] ?? [5 * cos(angle), 5 * sin(angle), 2];
    return {
      x: u * cos(yaw) + d * sin(yaw),
      z: d * cos(yaw) - u * sin(yaw),
      size: i === 0 ? 1.45 : 1.14,
      height,
      seed: i,
      pin,
    };
  });
  const blocks: Block[] = [];
  for (let i = -13; i <= 13; i++)
    for (let j = -13; j <= 13; j++) {
      const x = i + 0.5,
        z = j + 0.5,
        seed = i * 75 + j;
      if (
        towers.some(
          (b) => Math.max(Math.abs(x - b.x), Math.abs(z - b.z)) < 1.19,
        )
      )
        continue;
      if (noise(seed) < 0.19 || Math.hypot(x, z) > 10.7) continue;
      const edge = Math.hypot(x, z) > 6;
      blocks.push({
        x,
        z,
        seed,
        size: 0.52 + 0.31 * noise(seed + 6),
        height: 0.1 + Math.pow(noise(seed + 14), 2) * (edge ? 2.7 : 1.2),
      });
    }
  // Larger blocks beyond the beltway keep the distant skyline inexpensive.
  for (let i = -27; i <= 27; i += 2)
    for (let j = -27; j <= 27; j += 2) {
      const distance = Math.hypot(i, j);
      if (distance < 13.25 || distance > 28) continue;
      const seed = i * 137 + j;
      if (noise(seed) < 0.17) continue;
      blocks.push({
        x: i,
        z: j,
        size: 1.1 + noise(seed + 6) * 0.6,
        height: 0.22 + noise(seed + 2) ** 3 * 4.6,
        seed,
      });
    }
  return [...blocks, ...towers];
}

export const city: Painter = (canvas) => {
  const context = canvas.getContext("2d");
  if (!context) return;
  // Rebuild the skyline only as the camera or product filter changes.
  const skyline = document.createElement("canvas");
  const ctx = skyline.getContext("2d")!;
  let key = "";
  let animate: (t: number) => void = () => {};
  const pins = Array.from(
    canvas.parentElement!.querySelectorAll<HTMLButtonElement>("[data-tower]"),
  );
  const blocks = district(pins);
  return {
    animate: (p) => p < 2.68,
    draw({ width: w, height: h, time, progress }) {
      const lift = Math.max(0, progress - 2);
      if (lift >= 0.68) {
        canvas.style.opacity = "0";
        return;
      }
      const next = [
        canvas.width,
        canvas.height,
        Math.min(progress, 2),
        ...pins.map((pin) =>
          pin.disabled ? "off" : pin.getAttribute("aria-pressed"),
        ),
      ].join(":");
      canvas.style.opacity = String(1 - transition(0.12, 0.68, lift));
      canvas.style.transformOrigin = w < 790 ? "50% 59%" : "70% 50%";
      canvas.style.transform = lift
        ? "scale(" + Math.exp(-3 * lift) + ")"
        : "none";
      if (next === key) {
        if (lift < 0.68) animate(time);
        return;
      }
      key = next;

      if (skyline.width !== canvas.width || skyline.height !== canvas.height) {
        skyline.width = canvas.width;
        skyline.height = canvas.height;
      }
      const roofs: { distance: number; path: Path2D; light: number }[] = [];
      const beams: ((time: number) => void)[] = [];
      const small = w < 790;
      const unit = small
        ? Math.min(w / 10.8, h / 11.35)
        : Math.min(w / 17.1, h / 11.6);
      // Logarithmic dolly keeps the apparent speed constant as the city recedes.
      const pull = Math.min(progress, 2) / 2;
      const rot = yaw + 0.47 * pull;
      const c = cos(rot),
        s = sin(rot),
        pitch = 0.43 + pull * 0.36;
      const rise = Math.sqrt(1 - pitch * pitch);
      const cx = w * (small ? 0.5 : 0.7),
        cy = h * ((small ? 0.7 : 0.61) - pull * 0.11);
      const scale =
        unit * (small ? 1 : 1.04) * Math.exp(-pull * (small ? 0.96 : 1.19));
      const depth = (x: number, z: number) => x * s + z * c;
      const point = (x: number, z: number, y = 0): Point => [
        cx + (x * c - z * s) * scale,
        cy + (depth(x, z) * pitch - y * rise) * scale,
      ];
      ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
      ctx.clearRect(0, 0, w, h);
      function path(
        points: Point[],
        color: string,
        stroke?: string,
        weight = 0.7,
      ) {
        ctx.beginPath();
        ctx.moveTo(...points[0]);
        for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
        if (color) {
          ctx.closePath();
          ctx.fillStyle = color;
          ctx.fill();
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = weight;
          ctx.stroke();
        }
      }
      function halo([x, y]: Point, r: number, color: string) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, color.slice(0, 7) + "00");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      halo([cx, cy - 2 * scale], unit * 8, "#126b794d");
      // Streets carry moving pulses on both axes.
      for (let i = -28; i <= 28; i++) {
        if (Math.abs(i) > 10 && i % 2 !== 0) continue;
        for (const axis of [true, false]) {
          const road = (u: number) => (axis ? point(i, u) : point(u, i));
          path(
            [road(-28), road(28)],
            "",
            i % 3 === 0 ? "#238584" : "#164047",
            i % 3 === 0 ? 1.35 : 0.75,
          );
          const u = ((time * 1.8 + noise(i) * 56) % 56) - 28;
          path([road(u), road(u + 0.42)], "", "#81ffea", 1.7);
        }
      }
      // A pair of circular elevated roads becomes visible on the way out.
      for (const r of [11.75, 12.15]) {
        const lane = (angle: number) =>
          point(r * cos(angle), r * sin(angle), 0.16);
        ctx.beginPath();
        ctx.ellipse(
          ...point(0, 0, 0.16),
          scale * r,
          scale * r * pitch,
          0,
          0,
          tau,
        );
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#26908f";
        ctx.stroke();
        for (let i = 0; i < 32; i++) {
          const a = noise(i) * tau + time * (r > 12 ? 0.18 : -0.15);
          path(
            [lane(a), lane(a + 0.015)],
            "",
            i % 4 ? "#81fff1" : "#ffac78",
            2,
          );
        }
      }
      // A moving scan radiates from the selected product across the surrounding rooftops.
      const focus = blocks.find(
        (b) => b.pin?.getAttribute("aria-pressed") === "true",
      );

      const order = blocks
        .map((b) => ({ b, d: depth(b.x, b.z) }))
        .sort((a, b) => a.d - b.d);
      for (const { b, d } of order) {
        const { x, z, size, height, seed, pin } = b;
        const [px, py] = point(x, z);
        if (
          px < (small ? 0 : w * 0.12) - scale ||
          px > w + scale ||
          py < -scale ||
          py > h + scale * 5
        )
          continue;
        const hot = pin?.dataset.hot === "true",
          enabled = pin && !pin.disabled;
        const selected = pin?.getAttribute("aria-pressed") === "true";
        const color = hot
          ? "#ff7045"
          : pin?.dataset.level === "high"
            ? "#ffcb48"
            : pin?.dataset.level === "medium"
              ? "#bb94ff"
              : "#38fbd7";
        const faded = !enabled;
        const brightness = Math.max(
          0.08,
          1 - Math.max(0, Math.abs(d) - 3) / (10 + pull * 16),
        );
        ctx.globalAlpha = pin ? 1 : brightness * (0.86 - pull * 0.08);
        function box(base: number, top: number, width: number, lit: boolean) {
          const r = width / 2;
          const face = (y: number) => [
            point(x - r, z - r, y),
            point(x + r, z - r, y),
            point(x + r, z + r, y),
            point(x - r, z + r, y),
          ];
          const a = face(base),
            f = face(top);
          const stroke = lit ? color + "a6" : "#21616c";
          path(
            [a[1], a[2], f[2], f[1]],
            lit ? "color-mix(in srgb, " + color + " 32%, #041523)" : "#0a242e",
            stroke,
          );
          path(
            [a[2], a[3], f[3], f[2]],
            lit ? "color-mix(in srgb, " + color + " 17%, #041523)" : "#061620",
            stroke,
          );
          path(f, lit ? color + "a0" : "#103541", stroke);
          if (lit) path([f[3], f[2], f[1]], "", color, 1.7);
        }
        if (pin) {
          const top = faded ? 0.54 : height;
          const roof = point(x, z, top);
          const labelX =
            cx +
            (roof[0] - cx) *
              Math.max(1, ((small ? 0.86 : 0.73) * unit) / scale);
          const labelY =
            roof[1] -
            scale * 0.63 -
            (seed === 0
              ? pull * unit * 0.94 + (small ? Math.min(20, pull * 50) : 0)
              : 0);
          pin.style.setProperty(
            "--tower-width",
            Math.max(22, scale * size) + "px",
          );
          pin.style.setProperty("--offset", roof[0] - labelX + "px");
          pin.style.setProperty("--tower-height", py - labelY + "px");
          pin.style.zIndex = String(Math.round(20 + d));
          pin.style.transform = `translate3d(${labelX}px,${labelY}px,0) translate(-50%,-100%)`;
          if (!faded) halo([px, py], scale * 1.7, color + "65");
          box(0, 0.18, size * 1.24, !faded);
          box(0.18, top, size, !faded);
          if (!faded) {
            const r = size / 2;
            for (let j = 0; j < 10; j++) {
              const off = r * (j / 5 - 1);
              path(
                [point(x + off, z + r, 0.2), point(x + off, z + r, top)],
                "",
                color + (j % 3 ? "42" : "96"),
                1.2,
              );
              path(
                [point(x + r, z + off, 0.2), point(x + r, z + off, top)],
                "",
                color + "77",
                1,
              );
            }
            for (let k = 0.32; k < top; k += 0.17) {
              path(
                [
                  point(x - r, z + r, k),
                  point(x + r, z + r, k),
                  point(x + r, z - r, k),
                ],
                "",
                color + "63",
              );
            }
            beams.push((t) => {
              const pulse = 0.2 + ((t * 0.43 + seed * 0.15) % 1) * (top - 0.2);
              context.beginPath();
              context.moveTo(...point(x - r, z + r, pulse));
              context.lineTo(...point(x + r, z + r, pulse));
              context.lineTo(...point(x + r, z - r, pulse));
              context.strokeStyle = color;
              context.lineWidth = 1.8;
              context.stroke();
            });
            box(top, top + 0.15, size * 0.69, true);
            box(top + 0.15, top + 0.26, size * 0.39, true);
            const beacon = point(x, z, top + 0.3);
            halo(
              beacon,
              scale * (selected ? 1.5 : 0.8),
              color + (selected ? "9a" : "65"),
            );
            path(
              [beacon, [roof[0], labelY], [labelX, labelY - 1]],
              "",
              color,
              1.2,
            );
            ctx.fillStyle = "#fff";
            ctx.fillRect(beacon[0] - 2, beacon[1] - 2, 4, 4);
            if (selected) {
              ctx.beginPath();
              ctx.ellipse(
                ...beacon,
                scale * 0.74,
                scale * 0.74 * pitch,
                0,
                0,
                tau,
              );
              ctx.strokeStyle = color;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        } else {
          box(0, height, size, false);
          if (focus) {
            const distance = Math.hypot(x - focus.x, z - focus.z);
            if (distance < 23) {
              const r = size / 2,
                roof = new Path2D();
              roof.moveTo(...point(x - r, z - r, height));
              roof.lineTo(...point(x + r, z - r, height));
              roof.lineTo(...point(x + r, z + r, height));
              roof.lineTo(...point(x - r, z + r, height));
              roofs.push({ distance, path: roof, light: brightness * 0.65 });
            }
          }
          if (scale * size < 13 || brightness < 0.3) continue;
          if (height > 0.48 && scale > 29)
            box(height, height + 0.095, size * 0.64, false);
          const r = size / 2;
          for (let k = 0.1; k < height - 0.06; k += Math.max(0.15, 4 / scale)) {
            const a = noise(seed + k);
            if (a < 0.3) continue;
            path(
              [point(x - r * 0.83, z + r, k), point(x + r * 0.65, z + r, k)],
              "",
              a > 0.89 ? "#51d4c5" : "#185365",
              1,
            );
            if (a > 0.68)
              path(
                [point(x + r, z - r * 0.75, k), point(x + r, z + r * 0.5, k)],
                "",
                "#29848a",
                1,
              );
          }
        }
      }
      ctx.globalAlpha = 1;
      const signal = focus?.pin?.dataset.hot === "true" ? "#ff9053" : "#52f6d2";
      animate = (t) => {
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.globalCompositeOperation = "copy";
        context.drawImage(skyline, 0, 0);
        context.globalCompositeOperation = "source-over";
        context.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
        const wave = (t * 3.5) % 22;
        context.fillStyle = signal;
        for (const roof of roofs) {
          const gap = Math.abs(roof.distance - wave);
          if (gap >= 1.1) continue;
          context.globalAlpha = roof.light * (1 - gap / 1.1);
          context.fill(roof.path);
        }
        context.globalAlpha = 1;
        for (const beam of beams) beam(t);
      };
      animate(time);
    },
  };
};
