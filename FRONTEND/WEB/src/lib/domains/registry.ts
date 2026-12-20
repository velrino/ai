import { createTranslator } from "next-intl";
import messages from "../../../messages/en.json";
import { CryptoAdapter } from "@/modules/home/crypto/adapter";
import { CveAdapter } from "@/modules/home/cve/adapter";
import { cveProvider } from "@/modules/home/cve/provider";
import { API } from "@/shared/api/api.request";
import { UniverseAdapter, universeProvider } from "@/modules/home/universe/adapter";
import { MockProvider } from "@/shared/dashboard/provider";
const cryptoProvider = new MockProvider(API.dashboard.read);
import type {
  DomainId,
  DomainAdapter,
  Translate,
} from "@/shared/dashboard/types";

export function createRegistry(t: Translate, signal?: AbortSignal) {
  return {
    crypto: CryptoAdapter(cryptoProvider, t, signal),
    universe: UniverseAdapter(universeProvider, t, signal),
    cve: CveAdapter(cveProvider, t, signal),
  } satisfies Record<DomainId, DomainAdapter>;
}
export const registry: Record<DomainId, DomainAdapter> = createRegistry(
  createTranslator({ locale: "en-US", messages }),
);
export function resolveDomain(value: string | null): DomainId {
  return value && Object.hasOwn(registry, value)
    ? registry[value as DomainId].id
    : "crypto";
}
