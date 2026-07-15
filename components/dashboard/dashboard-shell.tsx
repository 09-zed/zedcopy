"use client";

import * as React from "react";

import { Sidebar } from "@/components/dashboard/sidebar";
import { Topbar } from "@/components/dashboard/topbar";
import { CommandPalette } from "@/components/dashboard/command-palette";

export function DashboardShell({
  fullName,
  email,
  creditBalance,
  isDemo,
  children,
}: {
  fullName: string;
  email: string;
  creditBalance: number;
  isDemo: boolean;
  children: React.ReactNode;
}) {
  const [commandOpen, setCommandOpen] = React.useState(false);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          fullName={fullName}
          email={email}
          creditBalance={creditBalance}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />
        {isDemo && (
          <div className="border-b border-border bg-warning/10 px-6 py-2 text-center text-xs text-warning">
            Mode démonstration — connectez Supabase pour activer votre propre
            espace de travail.
          </div>
        )}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
