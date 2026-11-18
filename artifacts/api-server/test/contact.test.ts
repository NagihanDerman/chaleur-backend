import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import express from "express";
import contactRouter from "../src/routes/contact.ts";

const app = express();
app.use(express.json());
app.use("/api", contactRouter);

const validBody = {
  nom: "Marie Dupont",
  email: "marie@example.com",
  message: "Bonjour",
};

async function listen(): Promise<{ server: Server; base: string }> {
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address() as AddressInfo;
  return { server, base: `http://127.0.0.1:${address.port}` };
}

test("GET /api/contact returns messages saved by POST", async () => {
  const { server, base } = await listen();

  try {
    const emptyResponse = await fetch(`${base}/api/contact`);
    assert.equal(emptyResponse.status, 200);
    assert.deepEqual(await emptyResponse.json(), []);

    const created = await fetch(`${base}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(validBody),
    });
    assert.equal(created.status, 201);

    const rejected = await fetch(`${base}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...validBody, email: "not-an-email" }),
    });
    assert.equal(rejected.status, 400);

    const listResponse = await fetch(`${base}/api/contact`);
    const list = (await listResponse.json()) as Array<{
      id: number;
      nom: string;
      email: string;
      message: string;
      createdAt: string;
    }>;

    assert.equal(listResponse.status, 200);
    assert.equal(list.length, 1);
    assert.equal(list[0]?.nom, validBody.nom);
    assert.equal(list[0]?.email, validBody.email);
    assert.equal(list[0]?.message, validBody.message);
    assert.equal(typeof list[0]?.id, "number");
    assert.equal(typeof list[0]?.createdAt, "string");
  } finally {
    server.close();
    await once(server, "close");
  }
});
