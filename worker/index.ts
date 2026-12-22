import { z } from "zod";
import { response, input } from "../src/dictionary";
import prompt from "./prompt";
type Env = {
  GEMINI_API_KEY: string;
  GROQ_API_KEY: string;
  LIMIT: { getByName(name: string): { fetch(url: string): Promise<Response> } };
};
type Storage = {
  get(
    key: string,
  ): Promise<
    { day: string; users: Record<string, number>; total: number } | undefined
  >;
  put(key: string, value: unknown): Promise<void>;
};
export class Quota {
  constructor(
    private ctx: {
      storage: Storage;
      blockConcurrencyWhile<T>(fn: () => Promise<T>): Promise<T>;
    },
  ) {}
  async fetch(req: Request) {
    return this.ctx.blockConcurrencyWhile(async () => {
      const key = new URL(req.url).pathname,
        day = new Date().toISOString().slice(0, 10);
      const old = await this.ctx.storage.get("limits");
      const data = old?.day === day ? old : { day, users: {}, total: 0 };
      const n = data.users[key] ?? 0;
      if (n >= 8 || data.total >= 25)
        return new Response(null, { status: 429 });
      data.users[key] = n + 1;
      data.total++;
      await this.ctx.storage.put("limits", data);
      return new Response(null);
    });
  }
}
// Provider-compatible structural subset. Enforce lengths and language locally.
function schema(value: unknown, propertyMap = false): unknown {
  if (Array.isArray(value)) return value.map((item) => schema(item));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .filter(
          ([k]) =>
            propertyMap ||
            ![
              "$schema",
              "pattern",
              "minLength",
              "maxLength",
              "minItems",
              "maxItems",
              "allOf",
            ].includes(k),
        )
        .map(([k, v]) => [k, schema(v, !propertyMap && k === "properties")]),
    );
  return value;
}
const shape = schema(z.toJSONSchema(response));
const system =
  prompt +
  ' Return {"result":null} for unknown input. Otherwise include ipa at lemma and part of speech levels. Limit to 6 senses overall.';
export async function generate(term: string, env: Env, deadline: AbortSignal) {
  const user = JSON.stringify({ term });
  for (const main of [true, false]) {
    const model = main ? "gemini-3.5-flash-lite" : "openai/gpt-oss-120b";
    const url = main
      ? "https://generativelanguage.googleapis.com/v1beta/models/" +
        model +
        ":generateContent"
      : "https://api.groq.com/openai/v1/chat/completions";
    const body = main
      ? {
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: {
            responseMimeType: "application/json",
            responseJsonSchema: shape,
            maxOutputTokens: 4096,
          },
        }
      : {
          model,
          messages: [
            { role: "system", content: system },
            { role: "user", content: user },
          ],
          response_format: {
            type: "json_schema",
            json_schema: { name: "dictionary", strict: true, schema: shape },
          },
          max_completion_tokens: 4096,
          reasoning_effort: "low",
        };
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(main
            ? { "x-goog-api-key": env.GEMINI_API_KEY }
            : { Authorization: "Bearer " + env.GROQ_API_KEY }),
        },
        body: JSON.stringify(body),
        signal: AbortSignal.any([deadline, AbortSignal.timeout(12000)]),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const raw = main
        ? data.candidates[0].content.parts.at(-1).text
        : data.choices[0].message.content;
      return {
        ...response.parse(JSON.parse(raw)),
        meta: { model, version: 1, generatedAt: new Date().toISOString() },
      };
    } catch {
      if (deadline.aborted) break;
    }
  }
  return null;
}
export default {
  async fetch(req: Request, env: Env) {
    const origin = req.headers.get("Origin");
    if (
      ![
        "https://sinvocab.web.app",
        "https://sinvocab.firebaseapp.com",
      ].includes(origin ?? "") ||
      new URL(req.url).pathname != "/lookup"
    )
      return new Response(null, { status: 403 });
    const headers = {
      "Access-Control-Allow-Origin": origin!,
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "POST",
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    const fail = (status: number) => new Response(null, { status, headers });
    if (req.method === "OPTIONS") return fail(204);
    if (
      req.method !== "POST" ||
      req.headers.get("Content-Type") !== "application/json" ||
      Number(req.headers.get("Content-Length") ?? Infinity) > 512
    )
      return fail(400);
    const deadline = AbortSignal.timeout(30000);
    const authorization = req.headers.get("Authorization") ?? "";
    if (!authorization.startsWith("Bearer ")) return fail(401);
    let uid: string;
    try {
      const claims = JSON.parse(
        atob(
          authorization
            .split(".")[1]!
            .replaceAll("-", "+")
            .replaceAll("_", "/"),
        ),
      );
      uid = claims.sub;
      if (
        typeof uid !== "string" ||
        !/^[\w-]{1,128}$/.test(uid) ||
        claims.aud !== "sinvocab" ||
        claims.iss !== "https://securetoken.google.com/sinvocab" ||
        !(claims.exp > Date.now() / 1000)
      )
        return fail(401);
      // Firestore verifies the signed Firebase ID token against the fixed project and applies Rules.
      const approval = await fetch(
        "https://firestore.googleapis.com/v1/projects/sinvocab/databases/(default)/documents/approvals/" +
          uid,
        { headers: { Authorization: authorization }, signal: deadline },
      );
      if (
        !approval.ok ||
        (await approval.json()).fields?.state?.stringValue !== "approved"
      )
        return fail(403);
    } catch {
      return fail(401);
    }
    const parsed = input.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(400);
    try {
      const limit = await env.LIMIT.getByName("global").fetch(
        "https://quota/" + uid,
      );
      if (!limit.ok) return fail(429);
      const data = await generate(parsed.data.term, env, deadline);
      return data ? Response.json(data, { headers }) : fail(503);
    } catch {
      return fail(503);
    }
  },
};
