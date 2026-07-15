import Image from "next/image";
import {
  PackageIcon,
  LayersIcon,
  PaletteIcon,
  PuzzleIcon,
  CoinsIcon,
} from "lucide-react";

import type { StoreAnalysisResult } from "@/features/store-analysis/lib/types";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function TrackingBadges({ result }: { result: StoreAnalysisResult }) {
  const trackers = [
    ...result.metaPixelIds.map((id) => ({ label: `Meta Pixel · ${id}`, variant: "brand" as const })),
    ...result.tiktokPixelIds.map((id) => ({ label: `TikTok Pixel · ${id}`, variant: "brand" as const })),
    ...result.googleAnalyticsIds.map((id) => ({ label: id, variant: "secondary" as const })),
  ];

  if (trackers.length === 0) {
    return <p className="text-sm text-muted-foreground">Aucun pixel de tracking détecté.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {trackers.map((t) => (
        <Badge key={t.label} variant={t.variant}>
          {t.label}
        </Badge>
      ))}
    </div>
  );
}

export function AnalysisResults({ result }: { result: StoreAnalysisResult }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {result.faviconUrl && (
          // Favicons proviennent de domaines arbitraires : <img> plutôt que
          // next/image pour éviter de whitelister un remotePatterns illimité.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={result.faviconUrl}
            alt=""
            width={32}
            height={32}
            className="rounded-md"
          />
        )}
        <div>
          <p className="font-medium">{result.storeName ?? result.domain}</p>
          <p className="text-sm text-muted-foreground">{result.domain}</p>
        </div>
        {result.theme && <Badge variant="outline">Thème : {result.theme}</Badge>}
        {result.currency && <Badge variant="outline">{result.currency}</Badge>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Produits" value={String(result.productCount)} icon={PackageIcon} />
        <StatCard label="Collections" value={String(result.collectionCount)} icon={LayersIcon} />
        <StatCard label="Apps détectées" value={String(result.detectedApps.length)} icon={PuzzleIcon} />
        <StatCard
          label="Prix moyen (échantillon)"
          value={
            result.sampleProducts.length
              ? `${(
                  result.sampleProducts.reduce((sum, p) => sum + p.priceMin, 0) /
                  result.sampleProducts.length
                ).toFixed(0)} ${result.currency ?? ""}`
              : "—"
          }
          icon={CoinsIcon}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tracking &amp; pixels</CardTitle>
            <CardDescription>Meta, TikTok, Google Analytics / GTM</CardDescription>
          </CardHeader>
          <CardContent>
            <TrackingBadges result={result} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stack technique</CardTitle>
            <CardDescription>Applications et technologies détectées</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {[...result.technologies, ...result.detectedApps].map((tech) => (
              <Badge key={tech} variant="secondary">
                {tech}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PaletteIcon className="size-4" />
              Couleurs dominantes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {result.primaryColors.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune couleur détectée.</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {result.primaryColors.map((color) => (
                  <div key={color} className="flex flex-col items-center gap-1.5">
                    <div
                      className="size-8 rounded-full border border-border"
                      style={{ backgroundColor: color }}
                    />
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {color}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Typographies</CardTitle>
          </CardHeader>
          <CardContent>
            {result.fonts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aucune police détectée.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {result.fonts.map((font) => (
                  <Badge key={font} variant="outline">
                    {font}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {result.sampleProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Échantillon de produits</CardTitle>
            <CardDescription>
              {result.productCount} produits au total — {result.sampleProducts.length} affichés
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.sampleProducts.map((product) => (
                <div
                  key={product.title}
                  className="flex gap-3 rounded-xl border border-border p-3"
                >
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-secondary">
                    {product.imageUrl && (
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        sizes="56px"
                        className="object-cover"
                        unoptimized
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{product.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.priceMin === product.priceMax
                        ? `${product.priceMin} ${result.currency ?? ""}`
                        : `${product.priceMin}–${product.priceMax} ${result.currency ?? ""}`}
                    </p>
                    {product.vendor && (
                      <p className="truncate text-xs text-muted-foreground">
                        {product.vendor}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
