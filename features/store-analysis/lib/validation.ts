import { z } from "zod";

export const analyzeStoreSchema = z.object({
  url: z
    .string()
    .min(4, "Entrez une URL de boutique")
    .max(200)
    .transform((v) => v.trim()),
});
