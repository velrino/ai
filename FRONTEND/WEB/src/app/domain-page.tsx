"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { useDomain } from "@/shared/dashboard/use-domain-data";
import type { DomainId } from "@/shared/dashboard/types";
import { DashboardStatus } from "@/shared/dashboard/loading";
const homes = {
  crypto: dynamic(() => import("@/modules/crypto/home")),
  cve: dynamic(() => import("@/modules/cve/home")),
  universe: dynamic(() => import("@/modules/universe/home")),
} satisfies Record<DomainId, ComponentType>;
export function DomainPage() {
  const domain = useDomain();
  if (!domain) return <DashboardStatus />;
  const Home = homes[domain];
  return <Home key={domain} />;
}
