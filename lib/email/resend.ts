import "server-only";
import { Resend } from "resend";

import { serverEnv, assertConfigured } from "@/lib/env";

let _resend: Resend | null = null;

function getClient(): Resend {
  if (_resend) return _resend;
  assertConfigured({ apiKey: serverEnv.RESEND_API_KEY }, "Resend");
  _resend = new Resend(serverEnv.RESEND_API_KEY);
  return _resend;
}

interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
}

export async function sendEmail({
  to,
  subject,
  html,
  from = "Zedcopy <notifications@zedcopy.app>",
}: SendEmailParams) {
  return getClient().emails.send({ from, to, subject, html });
}
