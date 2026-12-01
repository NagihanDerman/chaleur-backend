import assert from "node:assert/strict";
import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import express from "express";
import { createContactRouter } from "../src/routes/contact.ts";
import type { ContactDto } from "../src/dto/contact.dto.ts";
import type {
  ContactStore,
  StoredContact,
} from "../src/routes/contact-store.ts";

delete process.env.RESEND_API_KEY;
delete process.env.MAIL_FROM;
delete process.env.MAIL_TO;

const validBody = {
  nom: "Marie Dupont",
  email: "marie@example.com",
  message: "Bonjour",
};

function memoryStore(): ContactStore & { saved: StoredContact[] } {
  const saved: StoredContact[] = [];
  return {
    saved,
    async list() {
      return saved;
    },
    async add(body: ContactDto) {
      const row: StoredContact = {
        id: saved.length + 1,
        nom: body.nom,
        email: body.email,
        message: body.message,
        createdAt: new Date().toISOString(),
      };
      saved.push(row);
      return row;
    },
  };
}

function failingStore(): ContactStore {
  return {
    async list() {
      return [];
    },
    async add() {
      throw new Error("database password leaked");
    },
  };
}

async function listen(
  store: ContactStore = memoryStore(),
): Promise<{ server: Server; base: string }> {
  const app = express();
  app.use(express.json());
  app.use("/api", createContactRouter(store));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address() as AddressInfo;
  return { server, base: `http://127.0.0.1:${address.port}` };
}

async function postContact(base: string, body: unknown = validBody) {
  return fetch(`${base}/api/contact`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("POST /api/contact saves a valid message and keeps the list private", async () => {
  const { server, base } = await listen();

  try {
    const hidden = await fetch(`${base}/api/contact`);
    assert.equal(hidden.status, 404);

    const created = await postContact(base);
    assert.equal(created.status, 201);
    assert.deepEqual(await created.json(), { message: "Message received." });

    const rejected = await postContact(base, {
      ...validBody,
      email: "not-an-email",
    });
    assert.equal(rejected.status, 400);
  } finally {
    server.close();
    await once(server, "close");
  }
});

test("POST /api/contact returns a generic 500 when saving fails", async () => {
  const { server, base } = await listen(failingStore());

  try {
    const response = await postContact(base);
    const body = await response.json();
    assert.equal(response.status, 500);
    assert.deepEqual(body, { message: "Could not save the message." });
    assert.equal(JSON.stringify(body).includes("password"), false);
  } finally {
    server.close();
    await once(server, "close");
  }
});

test("POST /api/contact rejects the 11th message within the window", async () => {
  const { server, base } = await listen();

  try {
    for (let i = 0; i < 10; i++) {
      const accepted = await postContact(base);
      assert.equal(accepted.status, 201);
    }

    const limited = await postContact(base);
    assert.equal(limited.status, 429);
    assert.deepEqual(await limited.json(), {
      message: "Too many messages. Try again later.",
    });
  } finally {
    server.close();
    await once(server, "close");
  }
});
