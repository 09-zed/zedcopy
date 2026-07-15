import type { Metadata } from "next";

import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Connexion" };

export default function SignInPage() {
  return (
    <>
      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold">Bon retour</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Connectez-vous pour accéder à votre dashboard
        </p>
      </div>
      <SignInForm />
    </>
  );
}
