import assert from "node:assert/strict";
import { test } from "node:test";
import type { NextFunction, Request, Response } from "express";
import { contactDto } from "../src/dto/contact.dto.ts";
import { validateBody } from "../src/middleware/validate-body.ts";
import * as Errors from "../src/constants/errors.ts";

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
  console.log("first test ok");
});

test("fails if email is not valid string", () => {
  const bodyWithWrongEmail = {
    nom: "Marie Dupont",
    email: "marieexamplecom",
    message: "Bonjour",
  };
  let nextCalled = false;
  let statusCode = 0;
  let payload: unknown;
  const request = { body: bodyWithWrongEmail } as Request;
  const response = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(body: unknown) {
      payload = body;
    },
  } as Response;
  const next: NextFunction = () => {
    nextCalled = true;
  };

  validateBody(contactDto, Errors.BODY_ERROR)(request, response, next);

  assert.equal(nextCalled, false);
  assert.equal(statusCode, 400);
  assert.deepEqual(payload, { message: Errors.BODY_ERROR });
  assert.deepEqual(request.body, bodyWithWrongEmail);
});

function rejectBody(body: unknown) {
  let nextCalled = false;
  let statusCode = 0;
  let payload: unknown;
  const request = { body } as Request;
  const response = {
    status(code: number) {
      statusCode = code;
      return this;
    },
    json(data: unknown) {
      payload = data;
    },
  } as Response;
  const next: NextFunction = () => {
    nextCalled = true;
  };

  validateBody(contactDto, Errors.BODY_ERROR)(request, response, next);

  assert.equal(nextCalled, false);
  assert.equal(statusCode, 400);
  assert.deepEqual(payload, { message: Errors.BODY_ERROR });
  assert.deepEqual(request.body, body);
}

test("fails when nom is missing", () => {
  rejectBody({
    email: validBody.email,
    message: validBody.message,
  });
});

test("fails when email is missing", () => {
  rejectBody({
    nom: validBody.nom,
    message: validBody.message,
  });
});

test("fails when message is missing", () => {
  rejectBody({
    nom: validBody.nom,
    email: validBody.email,
  });
});

test("fails when a field is an empty string", () => {
  rejectBody({
    ...validBody,
    nom: "",
  });
});

test("fails when a field is only whitespace", () => {
  rejectBody({
    ...validBody,
    message: "   ",
  });
});

test("trims email before accepting it", () => {
  let nextCalled = false;
  const request = {
    body: {
      ...validBody,
      email: "  marie@example.com  ",
    },
  } as Request;
  const response = {} as Response;
  const next: NextFunction = () => {
    nextCalled = true;
  };

  validateBody(contactDto, Errors.BODY_ERROR)(request, response, next);

  assert.equal(nextCalled, true);
  assert.deepEqual(request.body, validBody);
});

test("drops unknown fields", () => {
  let nextCalled = false;
  const request = {
    body: {
      ...validBody,
      extra: "ignore-me",
    },
  } as Request;
  const response = {} as Response;
  const next: NextFunction = () => {
    nextCalled = true;
  };

  validateBody(contactDto, Errors.BODY_ERROR)(request, response, next);

  assert.equal(nextCalled, true);
  assert.deepEqual(request.body, validBody);
});
