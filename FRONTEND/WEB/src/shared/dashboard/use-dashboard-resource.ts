import { useEffect, useState } from "react";
type State<T> = { status: "loading" | "error" } | { status: "ready"; data: T };

export function useDashboardResource<T>(
  load: (signal: AbortSignal) => Promise<T>,
) {
  const [state, setState] = useState<State<T>>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    queueMicrotask(() => {
      if (signal.aborted) return;
      load(signal).then(
        (data) => {
          if (!signal.aborted) setState({ status: "ready", data });
        },
        () => {
          if (!signal.aborted) setState({ status: "error" });
        },
      );
    });
    return () => controller.abort();
  }, [attempt, load]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  return { state, retry };
}
