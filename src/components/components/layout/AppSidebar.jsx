import {
  LayoutDashboard,
  FolderOpen,
  HardDrive,
  Ticket,
  Clock,
  Calendar,
  Cpu,
  Wrench,
  Users,
  FileStack,
  Server,
  Settings,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { NavLink } from "@/components/NavLink";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const userNavItems = [
  { title: "Dashboard", url: "/user/dashboard", icon: LayoutDashboard },
  { title: "Fichiers", url: "/user/files", icon: FolderOpen },
  { title: "Stockage", url: "/user/storage", icon: HardDrive },
  { title: "Tickets", url: "/user/tickets", icon: Ticket },
  { title: "Présence", url: "/user/presence", icon: Clock },
  { title: "Réservations", url: "/user/reservations", icon: Calendar },
  { title: "Machines", url: "/user/machines", icon: Cpu },
  { title: "Service", url: "/user/service", icon: Server },
  { title: "Atelier", url: "/user/workshop", icon: Wrench },
];

const adminNavItems = [
  { title: "Dashboard", url: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Utilisateurs", url: "/admin/users", icon: Users },
  { title: "Fichiers", url: "/admin/files", icon: FileStack },
  { title: "Tickets", url: "/admin/tickets", icon: Ticket },
  { title: "Réservations", url: "/admin/reservations", icon: Calendar },
  { title: "Présences", url: "/admin/presence", icon: Clock },
  { title: "Machines", url: "/admin/machines", icon: Cpu },
  { title: "Service", url: "/admin/service", icon: Server },
  { title: "Atelier", url: "/admin/workshop", icon: Wrench },
  { title: "Stockage", url: "/admin/storage", icon: HardDrive },
  { title: "Services", url: "/admin/service", icon: Server },


];

export function AppSidebar() {
  const { user } = useAuth();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const navItems =
    user?.role === "admin" ? adminNavItems : userNavItems;

  const groupLabel =
    user?.role === "admin" ? "Administration" : "Mon Espace";

  return (
    <Sidebar collapsible="icon" className="border-r-0">

      {/* HEADER */}
      <SidebarHeader className="border-b border-sidebar-border px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Cpu className="h-4 w-4 text-primary-foreground" />
          </div>

          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-sidebar-foreground">
                FabLab
              </span>
              <span className="text-xs text-sidebar-muted">
                Gestion
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      {/* CONTENT */}
      <SidebarContent className="scrollbar-thin">
        <SidebarGroup>
          <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>

          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <NavLink
                      to={item.url}
                      className="flex items-center gap-2 text-sidebar-foreground hover:bg-sidebar-accent"
                      activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    >
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="border-t border-sidebar-border p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Paramètres">
              <button className="flex w-full items-center gap-2 text-sidebar-muted hover:text-sidebar-foreground">
                <Settings className="h-4 w-4" />
                {!isCollapsed && <span>Paramètres</span>}
              </button>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

    </Sidebar>
  );
}
