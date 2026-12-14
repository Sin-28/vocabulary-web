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
const example = z.strictObject({
  en: text(1500).regex(/[A-Za-z]/),
  translation: korean.optional(),
});
const meaning = z.strictObject({
  id,
  ko: korean,
  pos: text(60).optional(),
  example: example.optional(),
});
const url = z.url({ protocol: /^https$/ }).max(2048);
const source = z.strictObject({
  id,
  fieldPath: text(180),
  provider: text(80),
  url,
  license: text(120),
  licenseUrl: url,
  credit: text(500),
  revision: text(120).optional(),
  changed: z.boolean(),
  fetchedAt: time,
});
const distinct = (xs: { id: string }[]) =>
  new Set(xs.map((x) => x.id)).size === xs.length;
export const schemas = {
  users: z.strictObject({
    ...revision,
    locale: z.enum(["ko", "en"]),
    theme: z.enum(["light", "dark"]),
  }),
  requests: z.strictObject({ state: z.literal("pending") }),
  approvals: z.strictObject({
    state: z.enum(["approved", "rejected", "revoked", "suspended"]),
    decidedAt: time.optional(),
  }),
  admins: z.strictObject({ enabled: z.boolean() }),
  spaces: z.strictObject({
    ...revision,
    owner: id,
    shared: z.boolean(),
    epoch: z.number().int().positive(),
  }),
  members: z.strictObject({ role: z.enum(["editor", "viewer", "revoked"]) }),
  decks: z.strictObject({ ...revision, name: text(80) }),
  words: z.strictObject({
    ...revision,
    term: text(120)
      .regex(/[a-z]/i)
      .transform((x) => x.replace(/\s+/gu, " ")),
    senses: z.array(meaning).min(1).refine(distinct),
    pronunciations: z
      .array(
        z.strictObject({
          id,
          ipa: text(150)
            .regex(/[a-z\u0250-\u02afθðɛæŋ]/i)
            .refine((x) => !x.includes("://")),
          region: text(40).optional(),
          sourceId: id.optional(),
        }),
      )
      .refine(distinct)
      .optional(),
    sources: z.array(source).refine(distinct).optional(),
    refCount: z.number().int().nonnegative(),
  }),
  refs: z.strictObject({ ...revision, addedAt: time }),
  notes: z.strictObject({
    ...revision,
    memo: text(4000).optional(),
    tags: z
      .array(id)
      .max(100)
      .refine((xs) => new Set(xs).size === xs.length)
      .optional(),
    star: z.boolean(),
  }),
  tags: z.strictObject({ ...revision, name: text(80) }),
};
export type Kind = keyof typeof schemas;
export type RecordOf<K extends Kind> = z.output<(typeof schemas)[K]>;
export function decode<K extends Kind>(kind: K, input: unknown): RecordOf<K> {
  const v = schemas[kind].parse(input);
  if (
    ("pronunciations" in v &&
      v.pronunciations?.some(
        (p) =>
          p.sourceId && !v.sources?.some((source) => source.id === p.sourceId),
      )) ||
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
} & (K extends "notes"
  ? { uid: string; sid: string }
  : K extends "tags"
    ? { uid: string }
    : K extends "refs"
      ? { sid: string; did: string }
      : K extends "members" | "words" | "decks"
        ? { sid: string }
        : unknown);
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
