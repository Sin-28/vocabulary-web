import { useEffect, useState } from "react";
import { baseline, type Command, type Usage } from "./usage";

export function UsagePanel({
  load,
  en,
}: {
  load: (action: Command) => Promise<Usage>;
  en: boolean;
}) {
  const t = (a: string, b: string) => (en ? b : a);
  const [data, set] = useState<Usage>();
  const [busy, wait] = useState(true);
  const [error, warn] = useState(false);
  useEffect(() => {
    let live = true;
    load({ action: "view" })
      .then(
        (x) => {
          if (live) set(x);
        },
        () => {
          if (live) warn(true);
        },
      )
      .finally(() => {
        if (live) wait(false);
      });
    return () => {
      live = false;
    };
  }, [load]);
  async function run(action: Command) {
    if (busy) return;
    wait(true);
    warn(false);
    try {
      set(await load(action));
    } catch {
      warn(true);
      set(undefined);
    } finally {
      wait(false);
    }
  }
  const g = data?.groq,
    r = data?.reference;
  const stamp = (at: number) => new Date(at).toLocaleString(en ? "en" : "ko");
  const amount = (left: number | null, limit: number | null) =>
    left === null
      ? "—"
      : left.toLocaleString() + " / " + (limit?.toLocaleString() ?? "—");
  return (
    <section className="ai-usage" aria-busy={busy}>
      <div className="meter-title">
        <h2>{t("AI 잔여량", "AI allowance")}</h2>
        <button
          disabled={busy}
          type="button"
          onClick={() => void run({ action: "view" })}
        >
          {t("새로고침", "Refresh")}
        </button>
      </div>
      <div role="status">
        {busy
          ? t("확인 중…", "Checking…")
          : error
            ? t(
                "조회 실패 · 잠시 후 새로고침하세요.",
                "Unavailable. Try refreshing.",
              )
            : data?.test
              ? data.test.ok
                ? "Groq ✓ " +
                  data.test.lemma +
                  " · " +
                  data.test.meaning +
                  " · " +
                  (data.test.tokens ?? "—") +
                  t("토큰", " tokens")
                : t("Groq 응답 검증 실패", "Groq validation failed")
              : null}
      </div>
      {data && (
        <>
          <p>
            {t(
              "모든 사용자가 함께 사용합니다. 공급자별 요청량의 약 5%를 남깁니다. Gemini가 소진되거나 실패하면 Groq로 전환합니다.",
              "Shared by all users. About 5% is reserved per provider. Groq takes over when Gemini fails or runs out.",
            )}
          </p>
          <article>
            <h3>Gemini 3.5 Flash-Lite</h3>
            <p className="meter-value">
              {t("검색 가능", "Available")} {data.geminiLeft}
              {t("회", " requests")}
            </p>
            <strong>
              {t(
                "프로젝트 일일 요청 추정 잔여량",
                "Estimated daily project requests left",
              )}
            </strong>
            <p className="provider-value">
              {r
                ? amount(
                    Math.max(
                      0,
                      r.limit - r.used - (data.geminiCalls - r.calls),
                    ),
                    r.limit,
                  )
                : amount(
                    Math.max(0, data.geminiLimit - data.geminiCalls),
                    data.geminiLimit,
                  )}
            </p>
            {r && (
              <p>
                {stamp(r.at)} ·{" "}
                {t("입력 후 앱 요청", "App attempts since entry")}{" "}
                {data.geminiCalls - r.calls}
              </p>
            )}
            <p>
              {t(
                "미국 태평양 시간 자정에 초기화됩니다. 기준값 입력 전에는 앱 사용량으로만 추정하며, 다른 앱의 사용은 자동 반영되지 않습니다.",
                "Resets at midnight Pacific. Only app attempts are counted automatically.",
              )}
            </p>
            <a
              href="https://aistudio.google.com/rate-limit"
              target="_blank"
              rel="noreferrer"
            >
              Google AI Studio ↗
            </a>
            <details>
              <summary>
                {t("오늘의 기준값 입력", "Enter today's baseline")}
              </summary>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  const parsed = baseline.safeParse({
                    action: "baseline",
                    used: Number(f.get("used")),
                    limit: Number(f.get("limit")),
                  });
                  if (parsed.success) void run(parsed.data);
                  else e.currentTarget.reportValidity();
                }}
              >
                <label>
                  {t("일일 요청 한도 (RPD)", "Daily request limit")}
                  <input
                    name="limit"
                    type="number"
                    min="1"
                    max="10000000"
                    required
                    onChange={(e) => {
                      const field = e.target.form?.elements.namedItem(
                        "used",
                      ) as HTMLInputElement;
                      field.max = e.target.value;
                    }}
                  />
                </label>
                <label>
                  {t("오늘 사용한 요청", "Requests used today")}
                  <input name="used" type="number" min="0" required />
                </label>
                <button disabled={busy}>
                  {t("관리자 기준값 저장", "Save admin baseline")}
                </button>
              </form>
            </details>
          </article>
          <article>
            <h3>Groq · GPT-OSS 120B</h3>
            <p className="meter-value">
              {t("검색 가능", "Available")} {data.groqLeft}
              {t("회", " requests")}
            </p>
            <strong>
              {t("조직 일일 요청 잔여량", "Organization daily requests left")}
            </strong>
            <p className="provider-value">
              {g ? amount(g.requests, g.requestLimit) : "—"}
            </p>
            {g && (
              <p>
                {t("분당 토큰 잔여량", "Tokens left this minute")}{" "}
                {amount(g.tokens, g.tokenLimit)}
                <br />
                {stamp(g.at)} · HTTP {g.status}
              </p>
            )}
            <p>
              {t(
                "공급자 수치는 마지막 응답 기준입니다. 검색 가능 횟수는 최근 24시간의 호출도 반영합니다. — 표시는 제공된 수치가 없다는 뜻입니다.",
                "Last response snapshot. Availability also reflects attempts over 24 hours. A dash indicates unavailable data.",
              )}
            </p>
            <a
              href="https://console.groq.com/settings/organization/limits"
              target="_blank"
              rel="noreferrer"
            >
              Groq Console ↗
            </a>
            <details>
              <summary>{t("대체 호출 점검", "Fallback check")}</summary>
              <p>
                {t(
                  "Gemini 장애를 모의하고 prevent를 Groq에 실제로 요청합니다. UTC 하루 한 번만 점검할 수 있으며 Groq 1회를 사용합니다.",
                  "Simulates Gemini failure and sends prevent to Groq. Once per UTC day across the service, using one Groq request.",
                )}
              </p>
              <button
                disabled={busy || !data.canTest}
                onClick={() => void run({ action: "test" })}
              >
                {data.canTest
                  ? t("Groq 실제 호출", "Test Groq live")
                  : t("오늘 점검 한도 소진", "Daily check unavailable")}
              </button>
            </details>
          </article>
          <small>
            {t(
              "API 호출 제한이며 결제 잔액이 아닙니다. 새로고침은 저장된 수치만 읽습니다.",
              "API rate limits, not billing credits. Refresh reads saved data only.",
            )}
          </small>
        </>
      )}
    </section>
  );
}
