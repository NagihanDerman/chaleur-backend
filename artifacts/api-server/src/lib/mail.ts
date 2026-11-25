import sgMail from "@sendgrid/mail";

import type { ContactDto } from "../dto/contact.dto.ts";
import { logger } from "./logger.ts";

type MailConfig = {
  apiKey: string;
  from: string;
  to: string;
};

function mailConfig(): MailConfig | null {
  const apiKey = process.env.SENDGRID_API_KEY?.trim();
  const from = process.env.MAIL_FROM?.trim();
  const to = process.env.MAIL_TO?.trim();
  if (!apiKey || !from || !to) {
    return null;
  }
  return { apiKey, from, to };
}

export async function sendContactEmails(contact: ContactDto): Promise<void> {
  const config = mailConfig();
  if (!config) {
    logger.warn("SendGrid is not configured. Contact email was not sent.");
    return;
  }

  sgMail.setApiKey(config.apiKey);

  const results = await Promise.allSettled([
    sgMail.send({
      to: config.to,
      from: config.from,
      replyTo: contact.email,
      subject: "Nouveau message de contact",
      text: `Nom: ${contact.nom}\nE-mail: ${contact.email}\n\n${contact.message}`,
    }),
    sgMail.send({
      to: contact.email,
      from: config.from,
      subject: "Nous avons bien reçu votre message",
      text: `Bonjour ${contact.nom},\n\nNous avons bien reçu votre message et nous vous répondrons bientôt.\n\n— Chaleur`,
    }),
  ]);

  for (const result of results) {
    if (result.status === "rejected") {
      logger.error({ err: result.reason }, "Failed to send contact email");
    }
  }
}
