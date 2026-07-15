import type { Metadata } from "next";

import { AnalyzeForm } from "@/features/store-analysis/components/analyze-form";
import { CREDIT_COSTS } from "@/lib/constants/plans";

export const metadata: Metadata = { title: "Analyse de boutique" };

export default function StoreAnalysisPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analyse de boutique</h1>
        <p className="text-sm text-muted-foreground">
          Collez l&apos;URL d&apos;une boutique Shopify pour analyser son
          catalogue, son thème, ses pixels de tracking et sa stack technique
          — {CREDIT_COSTS.STORE_ANALYSIS} crédits par analyse.
        </p>
      </div>

      <AnalyzeForm />
    </div>
  );
}
