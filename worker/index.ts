import { z } from "zod";
import { response, input } from "../src/dictionary";
import { command, snapshot, type Usage } from "../src/usage";
import prompt from "./prompt";
type Env = {
  GEMINI_API_KEY: string;
  GROQ_API_KEY: string;
  LIMIT: {
    getByName(name: string): {
      fetch(url: string, init?: RequestInit): Promise<Response>;
    };
  };
};
type State = {
  day: string;
  geminiLimit?: number;
  groqLimit?: number;
  groqAttempts?: number[];
  groqBalance?: { at: number; left: number };
  tested?: boolean;
  pt?: string;
  calls?: number;
  reference?: Usage["reference"];
  groq?: Usage["groq"];
};
type Storage = {
  get(key: string): Promise<State | undefined>;
  put(key: string, value: unknown): Promise<void>;
};
const pacific = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Los_Angeles",
  dateStyle: "short",
});
// Verified free project and organization ceilings. Never increase from an untrusted input.
const geminiCeiling = 500,
  groqCeiling = 100;
const usable = (remaining: number) =>
  Math.floor((Math.max(0, remaining) * 95) / 100);
const windowMs = 86400000;
class Exhausted extends Error {}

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
      // Migrate only provider counters. Legacy UID and service counters no longer apply.
      const pt = pacific.format(new Date());
      const sameDay = old?.pt === pt;
      const now = Date.now();
      const geminiLimit = Math.min(
        geminiCeiling,
        old?.geminiLimit ?? old?.reference?.limit ?? geminiCeiling,
      );
      const groqLimit = Math.min(
        groqCeiling,
        old?.groqLimit ?? old?.groq?.requestLimit ?? groqCeiling,
      );
      const attempts = (old?.groqAttempts ?? []).filter(
        (at) => at > now - windowMs,
      );
      const data: State = {
        day,
        pt,
        tested: old?.day === day && !!old.tested,
        calls: sameDay ? (old?.calls ?? 0) : 0,
        reference: sameDay ? (old?.reference ?? null) : null,
        geminiLimit,
        groqLimit,
        groqAttempts: attempts,
        groq: old?.groq ?? null,
      };
      const prior =
        old?.groqBalance ??
        (old?.groq?.requests != null
          ? { at: old.groq.at, left: usable(old.groq.requests) }
          : null);
      if (prior && prior.at > now - windowMs) data.groqBalance = prior;
      const groqLeft = Math.max(
        0,
        Math.min(
          usable(groqLimit) - attempts.length,
          data.groqBalance?.left ?? Infinity,
        ),
      );
      function geminiLeft() {
        const r = data.reference;
        const spent = data.calls ?? 0;
        return Math.max(
          0,
          Math.min(
            usable(data.geminiLimit ?? geminiCeiling) - spent,
            r ? usable(r.limit - r.used) - (spent - r.calls) : Infinity,
          ),
        );
      }
      if (key === "/internal/remaining") {
        const capacity = usable(geminiLimit) + usable(groqLimit);
        const percent = capacity
          ? Math.round((1000 * (geminiLeft() + groqLeft)) / capacity) / 10
          : 0;
        return Response.json({ percent });
      }
      function takeGroq() {
        attempts.push(now);
        if (data.groqBalance) data.groqBalance.left--;
      }
      const save = () => this.ctx.storage.put("limits", data);
      if (key === "/internal/groq") {
        const record = snapshot.parse(await req.json());
        if (record.at >= (data.groq?.at ?? 0)) {
          data.groq = record;
          if (record.requestLimit != null)
            data.groqLimit = Math.min(groqCeiling, record.requestLimit);
          if (record.requests != null) {
            // An out-of-order response must not refund parallel reservations.
            const reserve = Math.ceil(
              ((data.groqLimit ?? groqCeiling) * 5) / 100,
            );
            const left = Math.max(0, record.requests - reserve);
            if (!data.groqBalance || left < data.groqBalance.left)
              data.groqBalance = { at: record.at, left };
          }
          await save();
        }
        return new Response(null);
      }
      if (key === "/internal/admin") {
        const action = command.parse(await req.json());
        if (action.action === "test") {
          if (data.tested || !groqLeft)
            return new Response(null, { status: 429 });
          data.tested = true;
          takeGroq();
          await save();
        }
        if (action.action === "baseline") {
          data.geminiLimit = Math.min(action.limit, geminiCeiling);
          data.reference = {
            limit: action.limit,
            used: action.used,
            at: Date.now(),
            calls: data.calls ?? 0,
          };
          await save();
        }
        return Response.json({
          geminiLeft: geminiLeft(),
          groqLeft: groqLeft - (action.action === "test" ? 1 : 0),
          geminiLimit: data.geminiLimit ?? geminiCeiling,
          canTest: !data.tested && groqLeft > 0,
          geminiCalls: data.calls ?? 0,
          reference: data.reference ?? null,
          groq: data.groq ?? null,
          test: null,
        } satisfies Usage);
      }
      if (key === "/reserve/gemini") {
        if (!geminiLeft()) return new Response(null, { status: 429 });
        data.calls = (data.calls ?? 0) + 1;
      } else if (key === "/reserve/groq") {
        if (!groqLeft) return new Response(null, { status: 429 });
        takeGroq();
      } else return new Response(null, { status: 404 });
      await save();
      return new Response(null);
    });
  }
}
function rateHeaders(res: Response) {
  const number = (name: string) => {
    const raw = res.headers.get("x-ratelimit-" + name);
    return raw && /^\d+$/.test(raw) && Number.isSafeInteger(Number(raw))
      ? Number(raw)
      : null;
  };
  return {
    status: res.status,
    at: Date.now(),
    requests: number("remaining-requests"),
    requestLimit: number("limit-requests"),
    tokens: number("remaining-tokens"),
    tokenLimit: number("limit-tokens"),
  };
}
const jsonPost = (data: unknown) => ({
  method: "POST",
  body: JSON.stringify(data),
});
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
export async function generate(
  term: string,
  env: Env,
  deadline: AbortSignal,
  probe = false,
) {
  const user = JSON.stringify({ term });
  let attempted = false;
  for (const main of [true, false]) {
    if (deadline.aborted) break;
    // The fixed admin probe already reserved one Groq call atomically.
    if (!probe) {
      const slot = await env.LIMIT.getByName("global").fetch(
        "https://quota/reserve/" + (main ? "gemini" : "groq"),
      );
      if (slot.status === 429) continue;
      if (!slot.ok) throw Error("quota");
    }
    attempted = true;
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
      const res =
        probe && main
          ? new Response(null, { status: 503 })
          : await fetch(url, {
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
      if (!main) {
        try {
          await env.LIMIT.getByName("global").fetch(
            "https://quota/internal/groq",
            jsonPost(rateHeaders(res)),
          );
        } catch {
          /* Preserve a valid dictionary result if metering is unavailable. */
        }
      }
      if (!res.ok) continue;
      const data = await res.json();
      const raw = main
        ? data.candidates[0].content.parts.at(-1).text
        : data.choices[0].message.content;
      return {
        ...response.parse(JSON.parse(raw)),
        meta: {
          model,
          ...(probe
            ? {
                tokens:
                  z
                    .number()
                    .int()
                    .nonnegative()
                    .safeParse(data.usage?.total_tokens).data ?? null,
              }
            : {}),
          version: 1,
          generatedAt: new Date().toISOString(),
        },
      };
    } catch {
      if (deadline.aborted) break;
    }
  }
  if (!attempted && !deadline.aborted) throw new Exhausted();
  return null;
}
export default {
  async fetch(req: Request, env: Env) {
    const origin = req.headers.get("Origin");
    const path = new URL(req.url).pathname;
    if (
      ![
        "https://sinvocab.web.app",
        "https://sinvocab.firebaseapp.com",
      ].includes(origin ?? "") ||
      !["/lookup", "/usage", "/remaining"].includes(path)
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
      if (path === "/usage") {
        const admin = await fetch(
          "https://firestore.googleapis.com/v1/projects/sinvocab/databases/(default)/documents/admins/" +
            uid,
          { headers: { Authorization: authorization }, signal: deadline },
        );
        if (
          !admin.ok ||
          (await admin.json()).fields?.enabled?.booleanValue !== true
        )
          return fail(403);
      }
    } catch {
      return fail(401);
    }
    if (path === "/remaining") {
      if (
        !z.strictObject({}).safeParse(await req.json().catch(() => null))
          .success
      )
        return fail(400);
      try {
        const res = await env.LIMIT.getByName("global").fetch(
          "https://quota/internal/remaining",
        );
        if (!res.ok) return fail(503);
        const percent = z
          .number()
          .min(0)
          .max(100)
          .parse((await res.json()).percent);
        return Response.json({ percent }, { headers });
      } catch {
        return fail(503);
      }
    }
    if (path === "/usage") {
      const parsed = command.safeParse(await req.json().catch(() => null));
      if (!parsed.success) return fail(400);
      try {
        const quota = env.LIMIT.getByName("global");
        const read = (action: unknown) =>
          quota.fetch("https://quota/internal/admin", jsonPost(action));
        const state = await read(parsed.data);
        if (!state.ok) return fail(state.status);
        if (parsed.data.action !== "test")
          return Response.json(await state.json(), { headers });
        const data = await generate("prevent", env, deadline, true);
        const info = await read({ action: "view" });
        if (!info.ok) return fail(503);
        const result = data?.result;
        return Response.json(
          {
            ...(await info.json()),
            test: {
              ok: !!result,
              tokens: data?.meta.tokens ?? null,
              lemma: result?.lemma ?? "",
              meaning: result?.entries[0]?.senses[0]?.meaning ?? "",
            },
          },
          { headers },
        );
      } catch {
        return fail(503);
      }
    }
    const parsed = input.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return fail(400);
    try {
      const data = await generate(parsed.data.term, env, deadline);
      return data ? Response.json(data, { headers }) : fail(503);
    } catch (e) {
      return fail(e instanceof Exhausted ? 429 : 503);
    }
  },
};
