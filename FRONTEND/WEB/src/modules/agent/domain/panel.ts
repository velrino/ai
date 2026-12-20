export type Placement = "left" | "right" | "float";
export type Gesture = "move" | "width" | "height" | "both" | "dock";
export type Viewport = { width: number; height: number };
export interface PanelPreferences {
  enterToSend: boolean;
  animateReplies: boolean;
  welcomePrompts: boolean;
  placement: Placement;
  dockWidth: number;
  width: number;
  height: number;
  x: number | null;
  y: number | null;
}

export const defaults: PanelPreferences = {
  enterToSend: true,
  animateReplies: true,
  welcomePrompts: true,
  placement: "right",
  dockWidth: 416,
  width: 416,
  height: 640,
  x: null,
  y: null,
};

export function parsePreferences(raw: string | null): PanelPreferences {
  if (!raw) return defaults;
  const value = JSON.parse(raw);
  if (!value || !["left", "right", "float"].includes(value.placement))
    return defaults;
  const numeric = (key: keyof PanelPreferences) => Number.isFinite(value[key]);
  if (
    !numeric("dockWidth") ||
    !numeric("width") ||
    !numeric("height") ||
    !(value.x === null || numeric("x")) ||
    !(value.y === null || numeric("y"))
  )
    return defaults;
  const { placement, dockWidth, width, height, x, y } = value;
  return {
    placement,
    dockWidth,
    width,
    height,
    x,
    y,
    enterToSend: value.enterToSend !== false,
    animateReplies: value.animateReplies !== false,
    welcomePrompts: value.welcomePrompts !== false,
  };
}

const clamp = (value: number, min: number, max: number) =>
  Math.round(Math.min(max, Math.max(min, value)));

export function fitPanel(prefs: PanelPreferences, view: Viewport) {
  const width = clamp(prefs.width, 320, Math.min(960, view.width - 16));
  const height = clamp(prefs.height, 400, Math.min(1200, view.height - 16));
  const maxDock = Math.min(640, Math.floor(view.width * 0.45));
  return {
    width,
    height,
    maxDock,
    dockWidth: clamp(prefs.dockWidth, 340, maxDock),
    x: clamp(prefs.x ?? view.width - width - 32, 8, view.width - width - 8),
    y: clamp(
      prefs.y ?? (view.height - height) / 2,
      8,
      view.height - height - 8,
    ),
  };
}

export function adjustPanel(
  prefs: PanelPreferences,
  view: Viewport,
  gesture: Gesture,
  dx: number,
  dy: number,
): PanelPreferences {
  const box = fitPanel(prefs, view);
  if (gesture === "dock") {
    const delta = prefs.placement === "left" ? dx : -dx;
    return {
      ...prefs,
      dockWidth: clamp(box.dockWidth + delta, 340, box.maxDock),
    };
  }
  const next = fitPanel(
    {
      ...prefs,
      x: box.x + (gesture === "move" ? dx : 0),
      y: box.y + (gesture === "move" ? dy : 0),
      width: box.width + (gesture === "both" || gesture === "width" ? dx : 0),
      height:
        box.height + (gesture === "both" || gesture === "height" ? dy : 0),
    },
    view,
  );
  return {
    ...prefs,
    width: next.width,
    height: next.height,
    x: next.x,
    y: next.y,
  };
}
