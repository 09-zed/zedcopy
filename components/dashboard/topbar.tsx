"use client";

import * as React from "react";
import { SearchIcon, ZapIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { UserMenu } from "@/components/dashboard/user-menu";
import { Badge } from "@/components/ui/badge";

export function Topbar({
  fullName,
  email,
  creditBalance,
  onOpenCommandPalette,
}: {
  fullName: string;
  email: string;
  creditBalance: number;
  onOpenCommandPalette: () => void;
}) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-border px-4 sm:px-6">
      <Button
        variant="outline"
        onClick={onOpenCommandPalette}
        className="w-full max-w-sm justify-start gap-2 text-muted-foreground sm:w-64"
      >
        <SearchIcon className="size-4" />
        <span className="flex-1 text-left">Rechercher...</span>
        <kbd className="rounded border border-border bg-secondary px-1.5 py-0.5 font-mono text-[10px]">
          ⌘K
        </kbd>
      </Button>

      <div className="ml-auto flex items-center gap-2">
        <Badge variant="brand" className="hidden gap-1.5 sm:inline-flex">
          <ZapIcon className="size-3" />
          {creditBalance.toLocaleString("fr-FR")} crédits
        </Badge>
        <ThemeToggle />
        <UserMenu fullName={fullName} email={email} />
      </div>
    </header>
  );
}
