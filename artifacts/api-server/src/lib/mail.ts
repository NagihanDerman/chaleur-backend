import { Resend } from "resend";

import type { ContactDto } from "../dto/contact.dto.ts";
import { logger } from "./logger.ts";

type MailConfig = {
  apiKey: string;
  from: string;
  to: string;
};

function mailConfig(): MailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.MAIL_FROM?.trim();
  const to = process.env.MAIL_TO?.trim();
  if (!apiKey || !from || !to) {
    return null;
  }
  return { apiKey, from, to };
}

async function sendOne(
  resend: Resend,
  message: {
    to: string;
    from: string;
    subject: string;
    text: string;
    replyTo?: string;
  },
) {
  const result = await resend.emails.send(message);
  if (result.error) {
    throw new Error("Resend rejected the message");
  }
}

export async function sendContactEmails(
  contact: ContactDto,
  messageId: number,
): Promise<void> {
  const config = mailConfig();
  if (!config) {
    logger.warn(
      { messageId },
      "Resend is not configured. Contact email was not sent.",
    );
    return;
  }

  const resend = new Resend(config.apiKey);

  const results = await Promise.allSettled([
    sendOne(resend, {
      to: config.to,
      from: config.from,
      replyTo: contact.email,
      subject: "Nouveau message de contact",
      text: `Nom: ${contact.nom}\nE-mail: ${contact.email}\n\n${contact.message}`,
    }),
    sendOne(resend, {
      to: contact.email,
      from: config.from,
      subject: "Nous avons bien reçu votre message",
      text: `Bonjour ${contact.nom},\n\nNous avons bien reçu votre message et nous vous répondrons bientôt.\n\n— Chaleur`,
    }),
  ]);

  for (const result of results) {
    if (result.status === "rejected") {
      logger.error({ messageId }, "Failed to send contact email");
    }
  }
}
