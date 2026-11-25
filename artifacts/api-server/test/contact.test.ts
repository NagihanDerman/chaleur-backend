import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import express from "express";
import { createContactRouter } from "../src/routes/contact.ts";
import type { ContactStore, StoredContact } from "../src/routes/contact-store.ts";

function createMemoryStore(): ContactStore {
  const messages: StoredContact[] = [];

  return {
    async list() {
      return [...messages];
    },
    async add(body) {
      const contact: StoredContact = {
        id: messages.length + 1,
        nom: body.nom,
        email: body.email,
        message: body.message,
        createdAt: new Date().toISOString(),
      };
      messages.push(contact);
      return contact;
    },
  };
}

async function listen(
  store: ContactStore,
): Promise<{ server: Server; base: string }> {
  const app = express();
  app.use(express.json());
  app.use("/api", createContactRouter(store));

  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address() as AddressInfo;
  return { server, base: `http://127.0.0.1:${address.port}` };
}

test("POST /api/contact saves valid messages through its store", async () => {
  const { server, base } = await listen(createMemoryStore());
  const body = {
    nom: "Contact de test",
    email: "contact-test@example.com",
    message: "Message de test",
  };

  try {
    const emptyResponse = await fetch(`${base}/api/contact`);
    assert.equal(emptyResponse.status, 200);
    assert.deepEqual(await emptyResponse.json(), []);

    const created = await fetch(`${base}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal(created.status, 201);

    const rejected = await fetch(`${base}/api/contact`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...body, email: "not-an-email" }),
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
    assert.equal(list[0]?.nom, body.nom);
    assert.equal(list[0]?.email, body.email);
    assert.equal(list[0]?.message, body.message);
    assert.equal(typeof list[0]?.id, "number");
    assert.equal(typeof list[0]?.createdAt, "string");
  } finally {
    server.close();
    await once(server, "close");
  }
});
