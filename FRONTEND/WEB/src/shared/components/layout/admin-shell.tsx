"use client";

import { useEffect, useState } from "react";
import { ThemeProvider } from "@/shared/context/theme-provider";
import { Header } from "@/shared/components/layout/header";
import { LanguageSwitch } from "@/shared/language/language-switch";
import { ThemeSwitch } from "@/shared/components/theme-switch";
import { ContextSwitcherModal } from "@/shared/dashboard/context-switcher-modal";
import { getCookie } from "@/shared/lib/cookies";
import { cn } from "@/shared/lib/utils";
import { SidebarInset, SidebarProvider } from "@/shared/components/ui/sidebar";
import { AppSidebar } from "@/shared/components/layout/app-sidebar";
import { SkipToMain } from "@/shared/components/skip-to-main";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  useEffect(() => setOpen(getCookie("ai_sidebar_state") !== "false"), []);

  return (
    <ThemeProvider>
      <SidebarProvider open={open} onOpenChange={setOpen}>
        <SkipToMain />
        <AppSidebar />
        <div id="agent-dock" className="contents" />
        <SidebarInset
          className={cn(
            // Set content container, so we can use container queries
            "@container/content isolate min-w-0",

            // If layout is fixed, set the height
            // to 100svh to prevent overflow
            "has-data-[layout=fixed]:h-svh",

            // If layout is fixed and sidebar is inset,
            // set the height to 100svh - spacing (total margins) to prevent overflow
            "peer-data-[variant=inset]:has-data-[layout=fixed]:h-[calc(100svh-(var(--spacing)*4))]",
          )}
        >
          <Header fixed>
            <ContextSwitcherModal />
            <LanguageSwitch />
            <ThemeSwitch />
          </Header>
          {children}
        </SidebarInset>
      </SidebarProvider>
    </ThemeProvider>
  );
}
