import Link from "next/link";
import { usePathname } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import { useLanguage } from "@/shared/language/language";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/components/ui/sidebar";

type NavLink = { title: string; url: string; icon: LucideIcon };

export function NavGroup({
  title,
  items,
}: {
  title: string;
  items: NavLink[];
}) {
  const pathname = usePathname();
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{title}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuLink key={item.url} item={item} href={pathname} />
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

function SidebarMenuLink({ item, href }: { item: NavLink; href: string }) {
  const { href: localized } = useLanguage();
  const active = href.replace(/\/$/, "") === item.url.replace(/\/$/, "");
  const { setOpenMobile } = useSidebar();
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
        <Link
          href={localized(item.url)}
          aria-current={active ? "page" : undefined}
          onClick={() => setOpenMobile(false)}
        >
          {item.icon && <item.icon />}
          <span>{item.title}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
