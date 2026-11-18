import { asc } from "drizzle-orm";
import { getDb, messagesTable } from "@workspace/db";
import type { ContactDto } from "../dto/contact.dto.ts";

export type StoredContact = {
  id: number;
  nom: string;
  email: string;
  message: string;
  createdAt: string;
};

export type ContactStore = {
  list: () => Promise<StoredContact[]>;
  add: (body: ContactDto) => Promise<StoredContact>;
};

function toContact(row: {
  id: number;
  name: string;
  email: string;
  content: string;
  createdAt: Date | null;
}): StoredContact {
  return {
    id: row.id,
    nom: row.name,
    email: row.email,
    message: row.content,
    createdAt: row.createdAt ? row.createdAt.toISOString() : "",
  };
}

export const databaseStore: ContactStore = {
  async list() {
    const rows = await getDb()
      .select()
      .from(messagesTable)
      .orderBy(asc(messagesTable.id));
    return rows.map(toContact);
  },
  async add(body) {
    const [row] = await getDb()
      .insert(messagesTable)
      .values({
        name: body.nom,
        email: body.email,
        content: body.message,
      })
      .returning();

    if (!row) {
      throw new Error("Insert did not return a message row");
    }

    return toContact(row);
  },
};
