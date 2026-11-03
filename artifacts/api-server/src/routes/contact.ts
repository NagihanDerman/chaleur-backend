import { Router, type IRouter } from "express";

import { contactDto } from "../dto/contact.dto";
import { validateBody } from "../middleware/validate-body";
import * as Errors from "../constants/errors";

const router: IRouter = Router();

// POST /api/contact

router.post(
  "/contact",
  validateBody(contactDto, Errors.BODY_ERROR),
  (_req, res) => {
    res.status(201).json({
      message: "Message received.",
    });
  },
);

export default router;
