import { FadeIn } from "@/components/marketing/fade-in";

const STEPS = [
  {
    step: "01",
    title: "Connectez ou analysez une boutique",
    description:
      "Collez une URL Shopify ou connectez la vôtre en OAuth pour importer votre catalogue.",
  },
  {
    step: "02",
    title: "Laissez l'IA faire le travail",
    description:
      "Fiches produit, landing pages, publicités et audits générés automatiquement à partir de vos données.",
  },
  {
    step: "03",
    title: "Surveillez et optimisez",
    description:
      "Suivez vos concurrents, vos scores IA et vos performances depuis un dashboard unique.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-t border-border/60 bg-secondary/30">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <FadeIn className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Opérationnel en moins de 5 minutes
          </h2>
        </FadeIn>

        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <FadeIn key={s.step} delay={i * 0.1}>
              <div className="relative">
                <span className="font-mono text-sm text-brand">{s.step}</span>
                <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {s.description}
                </p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  );
}
