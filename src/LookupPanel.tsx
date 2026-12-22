import { useState, useContext, createContext, useRef } from "react";
import { client, input, type Candidate, type Entry } from "./dictionary";
export const Lookup = createContext(client(async () => "", true));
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
  pick?: (c: Candidate, lemma: string) => void;
  manual: () => void;
}) {
  const t = (ko: string, eng: string) => (en ? eng : ko);

  const lookup = useContext(Lookup);
  const [result, show] = useState<Entry | null>();
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const seq = useRef(0);
  const term = value.trim().replace(/ +/g, " ");
  const valid = input.safeParse({ term }).success;
  async function run(refresh = false) {
    if (busy || !valid) return;
    const n = ++seq.current;
    wait(true);
    warn("");
    try {
      const data = await lookup(term, refresh);
      if (n === seq.current) show(data);
    } catch (e) {
      if (n === seq.current)
        warn(
          e instanceof Error && e.message === "429"
            ? t(
                "두 AI 공급자의 검색 가능 횟수를 모두 사용했습니다.",
                "Both AI request budgets are exhausted.",
              )
            : t(
                "AI 조회 실패 · 직접 입력할 수 있습니다.",
                "AI unavailable. Enter manually.",
              ),
        );
    } finally {
      if (n === seq.current) wait(false);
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
            seq.current++;
            warn("");
            show(undefined);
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
          "검색어만 AI에 전송합니다. 생성된 뜻과 예문을 확인한 뒤 저장하세요.",
          "Only the term goes to AI. Review generated meanings and examples before saving.",
        )}
      </p>
      <button
        type="button"
        disabled={busy || !valid}
        onClick={() => void run(result !== undefined)}
      >
        {busy
          ? t("조회 중…", "Searching…")
          : result !== undefined
            ? t("AI 재생성", "Regenerate")
            : t("AI 사전 조회", "AI lookup")}
      </button>
      <button type="button" onClick={manual}>
        {t("직접 입력", "Manual entry")}
      </button>
      <p role="status">
        {error || (result === null ? t("검색 결과 없음", "No match") : null)}
      </p>
      {result && (
        <>
          <h2>
            {result.lemma} · {result.ipa}
          </h2>
          {result.entries.map((part, i) => (
            <div key={i}>
              <h3>
                {part.partOfSpeech} · {part.ipa}
              </h3>
              {part.senses.map((s, j) => (
                <article key={j}>
                  <strong>{s.meaning}</strong>
                  <p>{s.usage}</p>
                  {s.patterns.map((p, k) => (
                    <p key={k}>
                      {p.pattern} — {p.meaning}
                    </p>
                  ))}
                  {s.examples.map((x, k) => (
                    <div key={k}>
                      <p lang="en">{x.sentence}</p>
                      <p>{x.translation}</p>
                      {pick && (
                        <button
                          type="button"
                          onClick={() =>
                            pick(
                              {
                                ko: s.meaning,
                                pos: part.partOfSpeech,
                                example: x.sentence,
                              },
                              result.lemma,
                            )
                          }
                        >
                          {t("이 뜻과 예문 선택", "Select meaning and example")}
                        </button>
                      )}
                    </div>
                  ))}
                </article>
              ))}
            </div>
          ))}
        </>
      )}
    </section>
  );
}
