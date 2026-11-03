import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export function validateBody<T>(
  schema: ZodType<T>,
  errorMessage: string,
): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({ message: errorMessage });
      return;
    }

    req.body = result.data;
    next();
    return;
  };
}
