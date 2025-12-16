"use client";

import { ReactNode } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { useAuth } from "@/hooks/useAuth";
import { AtSign, Loader2 } from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import { useRouter } from "next/navigation";


export function AppLayout({ children }: { children: ReactNode }) {
  const { loading } = useAuth();
  useNotifications();
  const router = useRouter();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <div className="flex-1 flex flex-col">
          <header className="h-16 border-b border-border/50 glass-card flex items-center px-6">
            <SidebarTrigger className="mr-4" />
            <img src="/saachi.png" alt="Sachi Logo" className="h-8 w-8 mr-2"/>
            <button
              type="button"
              className="ml-auto cursor-pointer bg-gradient-to-r from-slate-500 to-blue-500 p-1 rounded-full"
              onClick={() => router.push("/portfolio")}
            >
              <AtSign />
            </button>
            {/* <h1 className=" font-semibold text-xl gradient-text ">Saachi</h1> */}
          </header>
          <main className="flex-1 p-6 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}