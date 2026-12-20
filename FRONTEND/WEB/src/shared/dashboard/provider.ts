import type { DataProvider } from "./types";

// A single load supplies every section of one dashboard, even for concurrent calls.
export function snapshot<T>(provider: DataProvider<T>, signal?: AbortSignal) {
  let pending: Promise<T> | undefined;
  return () => (pending ??= provider.read(signal));
}

export class MockProvider<T> implements DataProvider<T> {
  constructor(readonly read: DataProvider<T>["read"]) {}
}
