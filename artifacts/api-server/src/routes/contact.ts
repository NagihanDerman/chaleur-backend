import { Router, type IRouter } from "express";

import { contactDto } from "../dto/contact.dto";
import { validateBody } from "../middleware/validate-body";
import * as Errors from "../constants/errors";
import { logger } from "../lib/logger";

const router: IRouter = Router();

// POST /api/contact

router.post(
  "/contact",
  validateBody(contactDto, Errors.BODY_ERROR),
  (req, res) => {
    console.log("Contact message received:", req.body);
    logger.info({ contact: req.body }, "Contact message received");

    res.status(201).json({
      message: "Message received.",
    });
  },
);

export default router;
