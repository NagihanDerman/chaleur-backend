import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import express from "express";
import { errorHandler } from "../src/middleware/error-handler.ts";

async function listen(): Promise<{ server: Server; base: string }> {
  const app = express();
  app.get("/boom", () => {
    throw new Error("internal database detail");
  });
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address() as AddressInfo;
  return { server, base: `http://127.0.0.1:${address.port}` };
}

async function listenWithJson(): Promise<{ server: Server; base: string }> {
  const app = express();
  app.use(express.json({ limit: "20kb" }));
  app.post("/api/contact", (_req, res) => {
    res.status(201).json({ message: "Message received." });
  });
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address() as AddressInfo;
  return { server, base: `http://127.0.0.1:${address.port}` };
}

test("unexpected errors return a generic 500", async () => {
  const { server, base } = await listen();

  try {
    const response = await fetch(`${base}/boom`);
    const body = await response.json();
    assert.equal(response.status, 500);
    assert.deepEqual(body, { message: "Unexpected server error." });
    assert.equal(JSON.stringify(body).includes("database"), false);
  } finally {
    server.close();
    await once(server, "close");
  }
});

test("malformed JSON returns a generic 400", async () => {
  const { server, base } = await listenWithJson();

  try {
    const response = await fetch(`${base}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    });
    const body = await response.json();
    assert.equal(response.status, 400);
    assert.deepEqual(body, { message: "nom, email and message are required." });
    assert.equal(JSON.stringify(body).includes("Unexpected"), false);
  } finally {
    server.close();
    await once(server, "close");
  }
});

test("an oversized body returns a generic 413", async () => {
  const { server, base } = await listenWithJson();

  try {
    const response = await fetch(`${base}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "a".repeat(21 * 1024) }),
    });
    const body = await response.json();
    assert.equal(response.status, 413);
    assert.deepEqual(body, { message: "Message is too large." });
  } finally {
    server.close();
    await once(server, "close");
  }
});
