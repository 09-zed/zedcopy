"use client";

import { useActionState } from "react";
import { Loader2Icon, SearchIcon } from "lucide-react";

import {
  analyzeStoreAction,
  type AnalyzeStoreState,
} from "@/actions/store-analysis";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { AnalysisResults } from "@/features/store-analysis/components/analysis-results";

const initialState: AnalyzeStoreState = { status: "idle" };

export function AnalyzeForm() {
  const [state, formAction, isPending] = useActionState(
    analyzeStoreAction,
    initialState,
  );

  return (
    <div className="space-y-8">
      <form action={formAction} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="url"
            placeholder="ex : allbirds.com ou https://boutique.myshopify.com"
            className="pl-9"
            required
          />
        </div>
        <Button type="submit" variant="brand" disabled={isPending}>
          {isPending && <Loader2Icon className="animate-spin" />}
          Analyser
        </Button>
      </form>

      {state.status === "error" && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {state.error}
        </p>
      )}

      {state.status === "success" && state.result && (
        <AnalysisResults result={state.result} />
      )}
    </div>
  );
}
