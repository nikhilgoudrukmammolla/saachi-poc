"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Home,
  Calendar,
  CheckSquare,
  Newspaper,
  TrendingUp,
  Map,
  Heart,
  Wallet,
  BookOpen,
  LogOut,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

const navItems = [
  { title: "Dashboard", url: "/dashboard", icon: Home },
  { title: "Notes", url: "/notes", icon: BookOpen },
  { title: "Calendar", url: "/calendar", icon: Calendar },
  { title: "To-Dos", url: "/todos", icon: CheckSquare },
  { title: "News", url: "/news", icon: Newspaper },
  { title: "Stock Predictions", url: "/stocks", icon: TrendingUp },
  // { title: "Portfolio", url: "/portfolio", icon: User },
  { title: "Trip Planner", url: "/trips", icon: Map },
  { title: "Health & Fitness", url: "/health", icon: Heart },
  { title: "Expenses", url: "/expenses", icon: Wallet },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { state } = useSidebar();
  const { user, signOut } = useAuth();
  const isCollapsed = state === "collapsed";

  const getNavClass = (url: string) => {
    const isActive = pathname === url;
    return isActive
      ? "bg-primary/20 text-primary font-medium"
      : "hover:bg-muted/50 text-muted-foreground hover:text-foreground";
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-primary font-display">
            {!isCollapsed && "Life Management"}
          </SidebarGroupLabel>
          {user && !isCollapsed && (
            <p className="text-xs text-muted-foreground px-3 pb-2">
              {user.email}
            </p>
          )}
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url} className={getNavClass(item.url)}>
                      <item.icon className="h-4 w-4" />
                      {!isCollapsed && <span>{item.title}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-white/10 p-4">
        <Button 
          onClick={signOut}
          variant="ghost" 
          className="w-full justify-start"
          size={isCollapsed ? "icon" : "default"}
        >
          <LogOut className="h-4 w-4" />
          {!isCollapsed && <span className="ml-2">Sign Out</span>}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}