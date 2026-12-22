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
              "오늘 남은 앱 요청 · UTC 자정 초기화",
              "App requests left · resets at midnight UTC",
            )}
          </p>
          <div className="meter-title">
            <strong>
              {t("내 검색", "Mine")} {data.personal} / 8
            </strong>
            <strong>
              {t("서비스 전체", "Service")} {data.global} / 25
            </strong>
          </div>
          <article>
            <h3>Gemini 3.5 Flash-Lite</h3>
            <strong>
              {t(
                "프로젝트 일일 요청 추정 잔여량",
                "Estimated daily project requests left",
              )}
            </strong>
            <p className="meter-value">
              {r
                ? amount(
                    Math.max(
                      0,
                      r.limit - r.used - (data.geminiCalls - r.calls),
                    ),
                    r.limit,
                  )
                : t("기준값 필요", "Baseline needed")}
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
                "AI Studio에서 확인한 값에서 이후 앱 요청만 뺍니다. 다른 앱의 사용은 제외되며 미국 태평양 시간 자정에 기준값이 만료됩니다.",
                "Subtracts only subsequent app attempts. Excludes other apps. Expires at midnight Pacific.",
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
            <strong>
              {t("조직 일일 요청 잔여량", "Organization daily requests left")}
            </strong>
            <p className="meter-value">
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
                "마지막 응답 시점의 값입니다. — 표시는 제공된 수치가 없다는 뜻입니다.",
                "Last response snapshot. A dash indicates unavailable data.",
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
                  "Gemini 장애를 모의하고 prevent를 Groq에 실제로 요청합니다. 서비스 전체에서 UTC 하루 1회, 전체 한도 1회를 사용합니다.",
                  "Simulates Gemini failure and sends prevent to Groq. Once per UTC day across the service, using one shared request.",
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
