import assert from "node:assert/strict";
import { test } from "node:test";
import type { NextFunction, Request, Response } from "express";
import { contactDto } from "../src/dto/contact.dto.ts";
import * as Errors from "../src/constants/errors.ts";
import { validateBody } from "../src/middleware/validate-body.ts";

const validBody = {
  nom: "Marie Dupont",
  email: "marie@example.com",
  message: "Bonjour",
};

// üç alan da doluysa başarılı olur
test("réussit lorsque les trois champs sont remplis", () => {
  let nextCalled = false;
  const request = { body: validBody } as Request;
  const response = {} as Response;
  const next: NextFunction = () => {
    nextCalled = true;
  };

  validateBody(contactDto, Errors.BODY_ERROR)(request, response, next);

  assert.equal(nextCalled, true);
  assert.deepEqual(request.body, validBody);
});

// nom yoksa başarısız olur
test("échoue lorsque le nom est absent", () => {
  const result = contactDto.safeParse({
    email: validBody.email,
    message: validBody.message,
  });

  assert.equal(result.success, false);
});

// message boşsa başarısız olur
test("échoue lorsque le message est vide", () => {
  const result = contactDto.safeParse({
    ...validBody,
    message: "",
  });

  assert.equal(result.success, false);
});

// alan yalnızca boşluksa başarısız olur
test("échoue lorsqu'un champ ne contient que des espaces", () => {
  const result = contactDto.safeParse({
    ...validBody,
    nom: "   ",
  });

  assert.equal(result.success, false);
});
