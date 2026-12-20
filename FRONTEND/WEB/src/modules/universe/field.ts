const tau = Math.PI * 2;
function spiral(i: number) {
  const image = document.createElement("canvas");
  image.width = image.height = 144;
  const c = image.getContext("2d")!;
  c.translate(72, 72);
  c.scale(1, 0.22 + (i % 5) * 0.17);
  const glow = c.createRadialGradient(0, 0, 1, 0, 0, 70);
  const tint = ["#8eabff", "#ffac73", "#bf92ff", "#fae7bd"][i % 4];
  glow.addColorStop(0, "#fffcea");
  glow.addColorStop(0.22, tint + "77");
  glow.addColorStop(1, tint + "00");
  c.fillStyle = glow;
  c.fillRect(-72, -72, 144, 144);
  c.fillStyle = tint;
  for (let j = 0; j < 1500; j++) {
    const r = ((j * 0.618034) % 1) ** 2;
    const a =
      r * (3 + (i % 4)) +
      (tau * (j % (2 + (i % 3)))) / (2 + (i % 3)) +
      0.26 * Math.sin(j * 95);
    c.globalAlpha = (1 - r) * 0.85;
    c.fillRect(
      66 * r * Math.cos(a) + Math.sin(j) * 3,
      66 * r * Math.sin(a) + Math.cos(57 * j) * 4,
      2,
      2,
    );
  }
  return image;
}
export function deepField() {
  const sprites = Array.from({ length: 12 }, (_, i) => spiral(i));
  return (
    ctx: CanvasRenderingContext2D,
    scale: number,
    time: number,
    opacity: number,
  ) => {
    for (let i = 1; i <= 620; i++) {
      const d = Math.sqrt(i / 620) * scale * 1.7;
      const a = i * 2.39996 + time * 0.004;
      const size = scale * (0.009 + 0.152 * ((i * 0.754878) % 1) ** 5);
      ctx.save();
      ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
      ctx.rotate(i * 51.1 + time * 0.024);
      ctx.globalAlpha = opacity * (0.5 + 0.5 * Math.cos(i) ** 2);
      ctx.drawImage(sprites[i % 12], -size / 2, -size / 2, size, size);
      ctx.restore();
    }
  };
}
