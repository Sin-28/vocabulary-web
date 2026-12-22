import { z } from "zod";
import type { Role } from "./domain";
const text = (n: number) =>
  z
    .string()
    .normalize()
    .trim()
    .min(1)
    .max(n)
    .regex(/^[^\p{Cc}]+$/u);
export const id = z
  .string()
  .regex(/^[A-Za-z0-9_-]{1,128}$/)
  .refine((x) => !/^__.*__$/.test(x));
const time = z.number().int().positive().max(253402300799999);
const revision = {
  rev: z.number().int().positive(),
  createdAt: time,
  updatedAt: time,
  deleted: z.boolean(),
};
const korean = text(1000).regex(/[가-힣]/);
const meaning = z.strictObject({
  ko: korean,
  origin: z
    .string()
    .regex(/^(ko|en)-[1-9][0-9]{0,15}$/)
    .optional(),
  pos: text(60).optional(),
  example: text(1500).regex(/[a-z]/i).optional(),
});
export const schemas = {
  users: z.strictObject({
    ...revision,
    locale: z.enum(["ko", "en"]),
    theme: z.enum(["light", "dark"]),
  }),
  requests: z.strictObject({
    state: z.literal("pending"),
    email: z.string().max(254).optional(),
  }),
  approvals: z.strictObject({
    state: z.enum(["approved", "rejected", "revoked", "suspended"]),
    decidedAt: time.optional(),
  }),
  admins: z.strictObject({ enabled: z.boolean() }),
  decks: z.strictObject({
    ...revision,
    name: text(80),
    description: z.string().trim().max(500),
    owner: id,
    readers: z.array(id),
    editors: z.array(id),
    count: z.number().int().nonnegative(),
    closing: z.boolean(),
    last: z.string(),
    lastRev: z.number().int().nonnegative(),
  }),
  words: z
    .strictObject({
      ...revision,
      deleted: z.literal(false),
      deck: id,
      term: text(120)
        .regex(/[a-z]/i)
        .transform((x) => x.replace(/ +/g, " ")),
      normalized: text(120),
      senses: z.array(meaning).min(1).max(8),
    })
    .refine((v) => v.normalized === searchKey(v.term)),
};
export type Kind = keyof typeof schemas;
export type RecordOf<K extends Kind> = z.output<(typeof schemas)[K]>;
export function decode<K extends Kind>(kind: K, input: unknown): RecordOf<K> {
  const v = schemas[kind].parse(input);
  if (
    ("rev" in v && v.updatedAt < v.createdAt) ||
    new TextEncoder().encode(JSON.stringify(v)).length > 131072
  )
    throw Error("invalid");
  return v as RecordOf<K>;
}
export const searchKey = (s: string) =>
  s.normalize().trim().replace(/\s+/gu, " ").toLowerCase();
export type Locator<K extends Kind> = {
  kind: K;
  key: string;
};
export interface Reader {
  read<K extends Kind>(at: Locator<K>): Promise<RecordOf<K> | null>;
}
export function permitted(
  approved: boolean,
  admin: boolean,
  role: Role | null,
  route: string,
  online: boolean,
) {
  if (!approved || !online) return false;
  switch (route) {
    case "":
    case "account":
    case "home":
      return true;
    case "admin":
      return admin;
    case "view":
      return !!role;
    case "edit":
      return role === "Owner" || role === "Editor";
    case "manage":
      return role === "Owner";
    default:
      return false;
  }
}
