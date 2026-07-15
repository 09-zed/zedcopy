export interface AnalyzedProduct {
  title: string;
  vendor: string | null;
  productType: string | null;
  tags: string[];
  priceMin: number;
  priceMax: number;
  imageUrl: string | null;
}

export interface AnalyzedCollection {
  title: string;
  handle: string | null;
  imageUrl: string | null;
}

export interface StoreAnalysisResult {
  domain: string;
  storeName: string | null;
  faviconUrl: string | null;
  currency: string | null;
  theme: string | null;
  productCount: number;
  collectionCount: number;
  detectedApps: string[];
  technologies: string[];
  metaPixelIds: string[];
  tiktokPixelIds: string[];
  googleAnalyticsIds: string[];
  primaryColors: string[];
  fonts: string[];
  sampleProducts: AnalyzedProduct[];
  sampleCollections: AnalyzedCollection[];
}

export class StoreAnalysisError extends Error {}
