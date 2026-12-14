import { useState, useRef, useEffect } from "react";
import { issues, lookup, type Candidate, type Result } from "./dictionary";
export function Credit({ origin, en }: { origin: string; en: boolean }) {
  const [lang, rev] = origin.split("-");
  return (
    <small>
      {" "}
      <a
        target="_blank"
        rel="noopener noreferrer"
        href={"https://" + lang + ".wiktionary.org/w/index.php?oldid=" + rev}
      >
        Wiktionary ({lang}) · {en ? "contributors, adapted" : "기여자, 편집본"}
      </a>{" "}
      ·{" "}
      <a
        target="_blank"
        rel="noopener noreferrer"
        href="https://creativecommons.org/licenses/by-sa/4.0/"
      >
        CC BY-SA 4.0
      </a>
    </small>
  );
}
export function Dictionary({
  en,
  value,
  set,
  pick,
  manual,
}: {
  en: boolean;
  value: string;
  set: (s: string) => void;
  pick?: (c: Candidate) => void;
  manual: () => void;
}) {
  const t = (ko: string, eng: string) => (en ? eng : ko);
  const [results, show] = useState<Result[]>([]);
  const [busy, wait] = useState(false);
  const cache = useRef(new Map<string, { at: number; result: Result }>());
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);
  const term = value.normalize().trim().replace(/\s+/g, " ");
  const valid = /^[a-zA-Z][a-zA-Z ’'-]{0,119}$/.test(term);
  async function run() {
    if (!valid || (current.current && !current.current.signal.aborted && busy))
      return;
    const controller = new AbortController();
    current.current = controller;
    wait(true);
    const data = await Promise.all(
      (["free", "ko", "en"] as const).map(async (source) => {
        const key = source + ":" + term;
        const hit = cache.current.get(key);
        if (navigator.onLine && hit && Date.now() - hit.at < 60000)
          return hit.result;
        const result = await lookup(source, term, controller.signal);
        if (!controller.signal.aborted && !result.error && source !== "free") {
          if (cache.current.size >= 12)
            cache.current.delete(cache.current.keys().next().value!);
          cache.current.set(key, { at: Date.now(), result });
        }
        return result;
      }),
    );
    if (!controller.signal.aborted) {
      show(
        data.map((row) =>
          row.error && row.error !== "offline"
            ? {
                ...row,
                items:
                  results.find((x) => x.source === row.source)?.items ?? [],
              }
            : row,
        ),
      );
      wait(false);
    }
  }
  return (
    <section className="dictionary">
      <label>
        {t("영어 단어 또는 표현", "English word or phrase")}
        <input
          placeholder="ephemeral"
          value={value}
          onChange={(e) => {
            current.current?.abort();
            show([]);
            wait(false);
            set(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (!e.nativeEvent.isComposing) void run();
            }
          }}
        />
      </label>
      <p>
        {t(
          "조회 시 검색어를 외부 사전 3곳에 보냅니다.",
          "Lookup sends this term to three external dictionaries.",
        )}
      </p>
      <button
        type="button"
        disabled={busy || !valid}
        onClick={() => void run()}
      >
        {busy
          ? t("조회 중…", "Searching…")
          : results.length
            ? t("다시 시도", "Retry")
            : t("사전 조회", "Look up")}
      </button>
      {results.length > 0 && (
        <>
          <button type="button" onClick={manual}>
            {t("직접 입력", "Manual entry")}
          </button>
          <p role="status">
            {t(
              "후보의 뜻과 누락된 항목을 확인하세요.",
              "Review each candidate and fill missing fields.",
            )}
          </p>
          {results.map(({ source, items, error }) => (
            <div key={source}>
              <strong>
                {source === "free" ? "Free Dictionary" : source + " Wiktionary"}
              </strong>
              {error && <p>{issues[error][en ? 1 : 0]}</p>}
              {source === "free" && items.length > 0 && (
                <p>
                  {t(
                    "참고 전용 · 저장 제외",
                    "Reference only · excluded from saving",
                  )}{" "}
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={
                      "https://api.dictionaryapi.dev/api/v2/entries/en/" +
                      encodeURIComponent(term)
                    }
                  >
                    Free Dictionary
                  </a>
                </p>
              )}
              {items.map((c, i) => (
                <article key={i}>
                  <p>
                    {c.pos} {c.ko}
                  </p>
                  {c.example && <p lang="en">{c.example}</p>}
                  {c.origin && (
                    <>
                      <Credit origin={c.origin} en={en} />
                      {pick && (
                        <button type="button" onClick={() => pick(c)}>
                          {t("뜻 선택", "Select meaning")}
                        </button>
                      )}
                    </>
                  )}
                </article>
              ))}
            </div>
          ))}
        </>
      )}
    </section>
  );
}
