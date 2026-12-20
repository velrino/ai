"use client";
import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import { useDomain } from "@/shared/dashboard/use-domain-data";
import type { DomainId } from "@/shared/dashboard/types";
import { DashboardStatus } from "@/shared/dashboard/loading";

type Surface = "home" | "dashboard";
const pages = {
  crypto: {
    home: dynamic(() => import("@/modules/crypto/home")),
    dashboard: dynamic(() => import("@/modules/crypto/dashboard")),
  },
  cve: {
    home: dynamic(() => import("@/modules/cve/home")),
    dashboard: dynamic(() => import("@/modules/cve/dashboard")),
  },
  universe: {
    home: dynamic(() => import("@/modules/universe/home")),
    dashboard: dynamic(() => import("@/modules/universe/dashboard")),
  },
} satisfies Record<DomainId, Record<Surface, ComponentType>>;

export function DomainPage({ surface }: { surface: Surface }) {
  const domain = useDomain();
  if (!domain) return <DashboardStatus />;
  const Page = pages[domain][surface];
  return <Page key={domain} />;
}
