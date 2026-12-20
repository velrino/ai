import { useEffect, useState } from "react";

export function useTransactions(active: boolean) {
  const [count, setCount] = useState<{
    bitcoin: number;
    ethereum: number;
    total: number;
  } | null>();
  useEffect(() => {
    if (!active) return;
    let timer: number, request: AbortController | undefined;
    async function refresh() {
      window.clearTimeout(timer);
      request?.abort();
      if (document.hidden) return;
      const current = (request = new AbortController());
      try {
        const response = await fetch("https://api.blockchair.com/stats", {
          signal: AbortSignal.any([current.signal, AbortSignal.timeout(9000)]),
          cache: "no-store",
        });
        if (!response.ok) throw new Error();
        const { data } = await response.json();
        const counts = [
          data.bitcoin.data.transactions_24h,
          data.ethereum.data.transactions_24h,
        ];
        if (!counts.every((n) => Number.isSafeInteger(n) && n >= 0))
          throw new Error();
        if (!current.signal.aborted)
          setCount({
            bitcoin: counts[0],
            ethereum: counts[1],
            total: counts[0] + counts[1],
          });
      } catch {
        if (!current.signal.aborted) setCount(null);
      } finally {
        if (!current.signal.aborted) timer = window.setTimeout(refresh, 60000);
      }
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      request?.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [active]);
  return count;
}
