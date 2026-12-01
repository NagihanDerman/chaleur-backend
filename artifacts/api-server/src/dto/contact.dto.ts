import { z } from "zod";

const requiredName = z.string().trim().min(1).max(120);

const requiredEmail = z.string().trim().email().max(254);

const requiredMessage = z.string().trim().min(1).max(2000);

export const contactDto = z.object({
  nom: requiredName,
  email: requiredEmail,
  message: requiredMessage,
});

export type ContactDto = z.infer<typeof contactDto>;
