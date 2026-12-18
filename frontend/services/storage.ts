import type { DB } from "../types";
import { seed } from "./engine";
import { z } from "zod";
const key = "onboard.v1";
const strings = z.array(z.string());
const client = z.looseObject({
  id: z.string(),
  name: z.string(),
  goals: z.string(),
  scope: z.string(),
  url: z.string(),
});
const schema = z.object({
  clients: z.array(client),
  audits: z.array(
    z.object({
      id: z.string(),
      c: client,
      plans: z
        .array(z.object({ instructions: z.record(z.string(), z.string()) }))
        .min(1),
      tasks: z.array(
        z.object({
          results: z.array(
            z.object({
              evidence: z.array(z.object({ id: z.string() })),
              sources: strings,
            }),
          ),
          logs: strings,
        }),
      ),
      events: strings,
      reports: z.array(
        z.object({
          coverage: strings,
          messages: z.array(z.object({ refs: strings })),
          findings: z.array(
            z.object({
              evidence: z.array(z.object({ id: z.string() })),
              sources: strings,
              originals: strings,
            }),
          ),
        }),
      ),
    }),
  ),
  manual: z.number(),
  assisted: z.number(),
  step: z.number().min(0).max(4),
  draft: z.record(z.string(), z.string()).optional(),
});
export const storage = {
  read(): DB {
    const raw = localStorage.getItem(key);
    if (!raw) return seed();
    const db = JSON.parse(raw);
    schema.parse(db);
    return db;
  },
  write(db: DB) {
    localStorage.setItem(key, JSON.stringify(db));
  },
};
