import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  adjustPanel,
  defaults,
  fitPanel,
  parsePreferences,
  type Gesture,
  type PanelPreferences,
} from "../../domain/panel";

const storageKey = "ai.agent.panel.v1";

export function usePanel() {
  const [prefs, setPrefs] = useState(defaults);
  const [view, setView] = useState({ width: 1280, height: 800 });
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const origin = useRef<{
    x: number;
    y: number;
    initial: PanelPreferences;
  } | null>(null);
  const [preview, setPreview] = useState<PanelPreferences | null>(null);
  useEffect(() => {
    setContainer(document.getElementById("agent-dock"));
    const measure = () =>
      setView({
        width: document.documentElement.clientWidth,
        height: window.innerHeight,
      });
    measure();
    window.addEventListener("resize", measure);
    try {
      setPrefs(parsePreferences(localStorage.getItem(storageKey)));
    } catch {
      /* Use defaults if storage is unavailable or invalid. */
    }
    return () => window.removeEventListener("resize", measure);
  }, []);

  function save(next: PanelPreferences) {
    setPrefs(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Preferences remain available for this session. */
    }
  }

  function handlers(gesture: Gesture) {
    function update(event: PointerEvent<HTMLElement>) {
      const from = origin.current;
      if (!from || !event.currentTarget.hasPointerCapture(event.pointerId))
        return;
      return adjustPanel(
        from.initial,
        view,
        gesture,
        event.clientX - from.x,
        event.clientY - from.y,
      );
    }
    return {
      onPointerDown(event: PointerEvent<HTMLElement>) {
        if (!event.isPrimary || event.button !== 0) return;
        if (
          gesture === "move" &&
          event.target instanceof Element &&
          event.target.closest("button,a,input,textarea")
        )
          return;
        event.currentTarget.setPointerCapture(event.pointerId);
        origin.current = { x: event.clientX, y: event.clientY, initial: prefs };
      },
      onPointerMove(event: PointerEvent<HTMLElement>) {
        const next = update(event);
        if (next) setPreview(next);
      },
      onPointerUp(event: PointerEvent<HTMLElement>) {
        const next = update(event);
        if (next) save(next);
      },
      onLostPointerCapture() {
        origin.current = null;
        setPreview(null);
      },
      onKeyDown(event: KeyboardEvent<HTMLElement>) {
        if (event.target !== event.currentTarget) return;
        const step = event.shiftKey ? 64 : 16;
        const dx =
          event.key === "ArrowLeft"
            ? -step
            : event.key === "ArrowRight"
              ? step
              : 0;
        const dy =
          event.key === "ArrowUp"
            ? -step
            : event.key === "ArrowDown"
              ? step
              : 0;
        if (
          gesture === "dock" &&
          (event.key === "Home" || event.key === "End")
        ) {
          event.preventDefault();
          save({
            ...prefs,
            dockWidth:
              event.key === "Home" ? 340 : fitPanel(prefs, view).maxDock,
          });
        } else if (dx || (dy && gesture !== "dock")) {
          event.preventDefault();
          save(adjustPanel(prefs, view, gesture, dx, dy));
        }
      },
    };
  }

  return {
    container,
    prefs,
    save,
    handlers,
    box: fitPanel(preview ?? prefs, view),
  };
}

export type Panel = ReturnType<typeof usePanel>;
