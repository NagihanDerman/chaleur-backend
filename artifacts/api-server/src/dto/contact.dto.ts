import { z } from "zod";

const requiredText = z.string().trim().min(1);

export const contactDto = z.object({
  nom: requiredText,
  email: requiredText,
  message: requiredText,
});

export type ContactDto = z.infer<typeof contactDto>;
