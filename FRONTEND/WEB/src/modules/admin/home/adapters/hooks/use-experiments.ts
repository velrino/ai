import { useEffect, useState } from "react";
import { API } from "@/shared/api/api.request";
import type { IApiExperiment } from "@/shared/api/interfaces/experiment";

type State =
  | { status: "loading" | "error" }
  | { status: "ready"; records: IApiExperiment[] };

export function useExperiments() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    API.experiment.list(signal).then(
      ({ records }) => {
        if (!signal.aborted) setState({ status: "ready", records });
      },
      () => {
        if (!signal.aborted) setState({ status: "error" });
      },
    );
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setState({ status: "loading" });
    setAttempt((previous) => previous + 1);
  }

  return { state, retry };
}
