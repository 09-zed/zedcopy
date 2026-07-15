"use server";

import { analyzeStoreSchema } from "@/features/store-analysis/lib/validation";
import { analyzeStore } from "@/features/store-analysis/lib/analyzer";
import { persistAnalysis } from "@/features/store-analysis/lib/persist";
import { StoreAnalysisError } from "@/features/store-analysis/lib/types";
import type { StoreAnalysisResult } from "@/features/store-analysis/lib/types";
import { CREDIT_COSTS } from "@/lib/constants/plans";
import { getWorkspaceContext } from "@/services/workspace";

export interface AnalyzeStoreState {
  status: "idle" | "success" | "error";
  error?: string;
  result?: StoreAnalysisResult;
}

export async function analyzeStoreAction(
  _prevState: AnalyzeStoreState,
  formData: FormData,
): Promise<AnalyzeStoreState> {
  const parsed = analyzeStoreSchema.safeParse({ url: formData.get("url") });
  if (!parsed.success) {
    return { status: "error", error: parsed.error.issues[0]?.message ?? "URL invalide" };
  }

  const workspace = await getWorkspaceContext();

  if (!workspace.isDemo && workspace.creditBalance < CREDIT_COSTS.STORE_ANALYSIS) {
    return {
      status: "error",
      error: `Crédits insuffisants (${CREDIT_COSTS.STORE_ANALYSIS} requis). Passez à un plan supérieur.`,
    };
  }

  try {
    const result = await analyzeStore(parsed.data.url);

    if (!workspace.isDemo) {
      await persistAnalysis(workspace.organizationId, parsed.data.url, result);
    }

    return { status: "success", result };
  } catch (error) {
    if (error instanceof StoreAnalysisError) {
      return { status: "error", error: error.message };
    }
    return { status: "error", error: "Une erreur inattendue est survenue." };
  }
}
