import { CircleUserRound, House, Layers, LayoutDashboard } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/shared/components/ui/sidebar";
import { useLanguage } from "@/shared/language/language";
import { NavGroup } from "./nav-group";

export function AppSidebar() {
  const { t } = useLanguage();
  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="flex-row items-center gap-2 py-4">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
          <Layers className="size-5" />
        </span>
        <span className="truncate text-sm font-semibold group-data-[collapsible=icon]:hidden">
          {t("title")}
        </span>
      </SidebarHeader>
      <SidebarContent>
        <NavGroup
          title={t("general")}
          items={[
            { title: t("dashboard"), url: "/admin/", icon: LayoutDashboard },
            { title: t("back"), url: "/", icon: House },
          ]}
        />
      </SidebarContent>
      <SidebarFooter className="flex-row items-center gap-2">
        <CircleUserRound className="size-8 shrink-0 p-1" />
        <div className="truncate text-sm group-data-[collapsible=icon]:hidden">
          {t("guest")}
          <p className="truncate text-xs text-muted-foreground">
            guest@example.com
          </p>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
