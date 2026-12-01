import type { ErrorRequestHandler } from "express";
import { logger } from "../lib/logger.ts";

type HttpError = {
  type?: string;
  status?: number;
  statusCode?: number;
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const error = err as HttpError;
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ message: "nom, email and message are required." });
    return;
  }

  const status = error.status ?? error.statusCode;
  if (status === 413) {
    res.status(413).json({ message: "Message is too large." });
    return;
  }

  logger.error("Unexpected server error");
  res.status(500).json({ message: "Unexpected server error." });
};
