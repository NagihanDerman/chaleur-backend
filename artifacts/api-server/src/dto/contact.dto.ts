import { z } from "zod";

const requiredText = z.string().trim().min(1);

const requiredEmail = z.string().trim().email();

export const contactDto = z.object({
  nom: requiredText,
  email: requiredEmail,
  message: requiredText,
});

export type ContactDto = z.infer<typeof contactDto>;
