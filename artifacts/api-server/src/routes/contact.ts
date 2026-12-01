import rateLimit from "express-rate-limit";
import { Router, type IRouter } from "express";

import { contactDto, type ContactDto } from "../dto/contact.dto.ts";
import { validateBody } from "../middleware/validate-body.ts";
import * as Errors from "../constants/errors.ts";
import { logger } from "../lib/logger.ts";
import { sendContactEmails } from "../lib/mail.ts";
import type { ContactStore } from "./contact-store.ts";

export function createContactRouter(store: ContactStore): IRouter {
  const contactRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many messages. Try again later." },
  });
  const contactRouter: IRouter = Router();

  // POST /api/contact

  contactRouter.post(
    "/contact",
    contactRateLimit,
    validateBody(contactDto, Errors.BODY_ERROR),
    async (req, res) => {
      const body = req.body as ContactDto;

      let messageId: number;
      try {
        const saved = await store.add(body);
        messageId = saved.id;
        logger.info({ messageId }, "Contact message saved");
      } catch {
        logger.error("Failed to save contact message");
        res.status(500).json({ message: "Could not save the message." });
        return;
      }

      try {
        await sendContactEmails(body, messageId);
      } catch {
        logger.error({ messageId }, "Failed to send contact email");
      }

      res.status(201).json({
        message: "Message received.",
      });
    },
  );

  return contactRouter;
}
