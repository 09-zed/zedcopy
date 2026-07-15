import type { Metadata } from "next";

import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Créer un compte" };

export default function SignUpPage() {
  return (
    <>
      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold">Créez votre compte</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Essai gratuit, sans carte bancaire
        </p>
      </div>
      <SignUpForm />
    </>
  );
}
