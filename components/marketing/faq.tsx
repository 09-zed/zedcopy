import { FadeIn } from "@/components/marketing/fade-in";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const FAQ_ITEMS = [
  {
    question: "Zedcopy fonctionne-t-il avec n'importe quelle boutique Shopify ?",
    answer:
      "Oui. L'analyse de boutique s'appuie sur les données publiques exposées par toute boutique Shopify (catalogue, thème, scripts de tracking). Aucune installation n'est requise côté boutique analysée.",
  },
  {
    question: "Dois-je connecter ma propre boutique ?",
    answer:
      "Non, sauf si vous souhaitez importer votre catalogue via OAuth Shopify (Fonctionnalité Import). L'analyse et la surveillance de concurrents fonctionnent sur des boutiques tierces sans connexion.",
  },
  {
    question: "Comment fonctionnent les crédits IA ?",
    answer:
      "Chaque génération IA (fiche produit, landing page, copywriting, audit...) consomme un nombre de crédits fixe et affiché à l'avance. Les crédits se renouvellent chaque mois selon votre plan.",
  },
  {
    question: "Puis-je annuler à tout moment ?",
    answer:
      "Oui, l'abonnement est mensuel sans engagement et se gère directement depuis votre espace de facturation.",
  },
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto max-w-3xl px-6 py-24">
      <FadeIn className="text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Questions fréquentes
        </h2>
      </FadeIn>

      <FadeIn delay={0.1} className="mt-12">
        <Accordion type="single" collapsible className="w-full">
          {FAQ_ITEMS.map((item, i) => (
            <AccordionItem key={item.question} value={`item-${i}`}>
              <AccordionTrigger>{item.question}</AccordionTrigger>
              <AccordionContent>{item.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </FadeIn>
    </section>
  );
}
