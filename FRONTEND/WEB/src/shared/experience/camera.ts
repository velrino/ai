export function transition(start: number, end: number, position: number) {
  const t = Math.max(0, Math.min(1, (position - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

export function loadEarth(ready: (image: HTMLImageElement) => void) {
  const image = new Image();
  image.onload = () => ready(image);
  image.src =
    (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/resources/earth.jpg";
  return () => {
    image.onload = null;
  };
}
