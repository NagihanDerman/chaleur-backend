import { Router, type IRouter } from "express";

import { contactDto, type ContactDto } from "../dto/contact.dto.ts";
import { validateBody } from "../middleware/validate-body.ts";
import * as Errors from "../constants/errors.ts";
import { logger } from "../lib/logger.ts";
import { sendContactEmails } from "../lib/mail.ts";
import type { ContactStore } from "./contact-store.ts";

export function createContactRouter(store: ContactStore): IRouter {
  const contactRouter: IRouter = Router();

  // GET /api/contact

  contactRouter.get("/contact", async (_req, res) => {
    try {
      const messages = await store.list();
      res.status(200).json(messages);
    } catch (err) {
      logger.error({ err }, "Failed to list contact messages");
      res.status(500).json({ message: "Could not load messages." });
    }
  });

  // POST /api/contact

  contactRouter.post(
    "/contact",
    validateBody(contactDto, Errors.BODY_ERROR),
    async (req, res) => {
      const body = req.body as ContactDto;
      console.log("Contact message received:", body);
      logger.info({ contact: body }, "Contact message received");

      try {
        await store.add(body);
      } catch (err) {
        logger.error({ err }, "Failed to save contact message");
        res.status(500).json({ message: "Could not save the message." });
        return;
      }

      try {
        await sendContactEmails(body);
      } catch (err) {
        logger.error({ err }, "Failed to send contact email");
      }

      res.status(201).json({
        message: "Message received.",
      });
    },
  );

  return contactRouter;
}
