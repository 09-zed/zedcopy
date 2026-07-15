import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/marketing/fade-in";

export function FinalCta() {
  return (
    <section className="border-t border-border/60">
      <div className="mx-auto max-w-4xl px-6 py-24 text-center">
        <FadeIn>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Prêt à scaler votre e-commerce ?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Rejoignez Zedcopy et transformez chaque analyse en décision, chaque
            décision en croissance.
          </p>
          <div className="mt-8">
            <Button size="lg" variant="brand" asChild>
              <Link href="/sign-up">
                Créer mon compte gratuit
                <ArrowRightIcon />
              </Link>
            </Button>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
