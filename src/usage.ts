import { z } from "zod";
const count = z.number().int().nonnegative();
export const baseline = z
  .strictObject({
    action: z.literal("baseline"),
    limit: count.min(1).max(10000000),
    used: count,
  })
  .refine((x) => x.used <= x.limit);
export const command = z.union([
  baseline,
  z.strictObject({ action: z.enum(["view", "test"]) }),
]);
export type Command = z.infer<typeof command>;
export const snapshot = z.strictObject({
  at: count,
  status: count,
  requests: count.nullable(),
  requestLimit: count.nullable(),
  tokens: count.nullable(),
  tokenLimit: count.nullable(),
});
export const usage = z.strictObject({
  geminiLeft: count,
  groqLeft: count,
  geminiLimit: count,
  canTest: z.boolean(),
  geminiCalls: count,
  reference: z
    .strictObject({ limit: count, used: count, at: count, calls: count })
    .nullable(),
  groq: snapshot.nullable(),
  test: z
    .strictObject({
      ok: z.boolean(),
      tokens: count.nullable(),
      lemma: z.string().max(120),
      meaning: z.string().max(500),
    })
    .nullable(),
});
export type Usage = z.infer<typeof usage>;
export async function loadUsage(
  token: () => Promise<string>,
  demo: boolean,
  action: Command,
) {
  const res = await fetch(
    demo ? "/demo-usage" : "https://vocabulary-ai.ssmbest123.workers.dev/usage",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: demo ? "" : "Bearer " + (await token()),
      },
      body: JSON.stringify(command.parse(action)),
      signal: AbortSignal.timeout(33000),
      cache: "no-store",
    },
  );
  if (!res.ok) throw Error(String(res.status));
  return usage.parse(await res.json());
}
export async function loadPercent(
  token: () => Promise<string>,
  demo: boolean,
  signal: AbortSignal,
) {
  const res = await fetch(
    demo
      ? "/demo-remaining"
      : "https://vocabulary-ai.ssmbest123.workers.dev/remaining",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: demo ? "" : "Bearer " + (await token()),
      },
      body: "{}",
      signal: AbortSignal.any([signal, AbortSignal.timeout(10000)]),
      cache: "no-store",
    },
  );
  if (!res.ok) throw Error("usage");
  return z
    .strictObject({ percent: z.number().min(0).max(100) })
    .parse(await res.json()).percent;
}
