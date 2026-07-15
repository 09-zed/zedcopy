"use client";

import { useTransition } from "react";
import { Loader2Icon } from "lucide-react";

import { signInWithGoogleAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";

export function GoogleOAuthButton() {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={isPending}
      onClick={() => startTransition(() => signInWithGoogleAction())}
    >
      {isPending ? (
        <Loader2Icon className="animate-spin" />
      ) : (
        <svg viewBox="0 0 24 24" className="size-4">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.42 3.58v2.98h3.91c2.29-2.11 3.53-5.22 3.53-8.8z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.91-2.98c-1.08.72-2.47 1.16-4.02 1.16-3.09 0-5.71-2.09-6.64-4.89H1.32v3.07C3.29 21.3 7.31 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5.36 14.38A7.19 7.19 0 0 1 5 12c0-.83.14-1.63.36-2.38V6.55H1.32A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.32 5.45l4.04-3.07z"
          />
          <path
            fill="#EA4335"
            d="M12 4.77c1.76 0 3.34.6 4.59 1.79l3.44-3.44C17.94 1.19 15.24 0 12 0 7.31 0 3.29 2.7 1.32 6.55l4.04 3.07C6.29 6.82 8.91 4.77 12 4.77z"
          />
        </svg>
      )}
      Continuer avec Google
    </Button>
  );
}
