import { useState, useEffect, useRef } from "react";
import { Field, Modal, Select } from "./ui";
import {
  emptyNote,
  sense,
  type Data,
  type Word,
  type Note,
  type Provider,
} from "./domain";
import { modes } from "./mock";
export function Editor({
  data,
  book,
  original,
  save,
  close,
  provider,
  personal,
}: {
  data: Data;
  book: string;
  original: Word | undefined;
  save: (w: Word, n: Note) => void;
  close: () => void;
  provider: Provider;
  personal: boolean;
}) {
  const [w, set] = useState<Word>(
    () =>
      original ?? {
        id: crypto.randomUUID(),
        term: "",
        ipa: "",
        books: [book],
        senses: [sense()],
        source: "",
      },
  );
  const [note, annotate] = useState(data.notes[w.id] ?? emptyNote());
  const [error, warn] = useState(""),
    [mode, scenario] = useState(modes[0]!),
    [message, status] = useState(""),
    [items, results] = useState<Word[]>([]),
    [fail, simulate] = useState(false);
  const token = useRef(0),
    dirty = useRef(false);
  useEffect(() => {
    function guard(e: BeforeUnloadEvent) {
      if (dirty.current) e.preventDefault();
    }
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, []);
  const term = w.term.normalize("NFC").trim().replace(/\s+/gu, " ");
  const duplicates = data.words.filter(
    (x) => x.id !== w.id && term && x.term.toLowerCase() === term.toLowerCase(),
  );
  async function lookup() {
    const key = ++token.current;
    warn("");
    status("조회 중…");
    results([]);
    const r = await provider.lookup(term, mode);
    if (key === token.current) {
      status(r.message);
      results(r.items);
    }
  }
  function submit() {
    if (
      !/[A-Za-z]/.test(term) ||
      w.senses.some(
        (s) =>
          !/[가-힣]/.test(s.meaning) ||
          (!s.example.trim() && s.translation.trim()),
      )
    )
      return warn(
        "영어 표제어와 각 한국어 뜻을 입력하세요. 번역에는 영어 예문이 필요합니다.",
      );
    if (fail) {
      simulate(false);
      return warn("저장 실패 · 입력을 유지했습니다. 다시 저장하세요.");
    }
    if (
      duplicates.length &&
      !original &&
      !confirm("같은 철자가 있습니다. 독립 등록할까요?")
    )
      return;
    save({ ...w, term }, note);
  }
  return (
    <Modal
      title={personal ? "개인 기록" : original ? "단어 수정" : "단어 추가"}
      close={() => {
        if (!dirty.current || confirm("저장하지 않은 내용을 버릴까요?"))
          close();
      }}
    >
      <div
        onChange={() => {
          dirty.current = true;
          warn("");
        }}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) dirty.current = true;
        }}
      >
        {!personal && (
          <>
            {w.books.length > 1 && (
              <p>
                함께 바뀌는 단어장 ·{" "}
                {data.books
                  .filter((b) => w.books.includes(b.id))
                  .map((b) => b.name)
                  .join(", ")}
              </p>
            )}
            <div
              className="row"
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  message !== "조회 중…" &&
                  !original &&
                  term &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  void lookup();
                }
              }}
            >
              <Field
                label="영어 단어 또는 표현 *"
                value={w.term}
                set={(term) => {
                  token.current++;
                  results([]);
                  status("");
                  set({ ...w, term });
                }}
              />
              {!original && (
                <button
                  disabled={!term || message === "조회 중…"}
                  onClick={lookup}
                >
                  사전 조회
                </button>
              )}
            </div>
            {!original && (
              <>
                <small>합성 사전 · apple, lead 등</small>{" "}
                <Select
                  label="조회 상황"
                  options={modes}
                  value={mode}
                  set={(v) => {
                    token.current++;
                    scenario(v);
                    results([]);
                    status("");
                  }}
                />
                <p role="status">{message}</p>
                {items.flatMap((x) =>
                  x.senses.map((s, i) => (
                    <button
                      className="candidate"
                      disabled={w.senses.some(
                        (y) =>
                          y.meaning === s.meaning &&
                          y.pos === s.pos &&
                          y.example === s.example,
                      )}
                      key={x.id + i}
                      onClick={() => {
                        if (
                          w.ipa &&
                          x.ipa &&
                          w.ipa !== x.ipa &&
                          !confirm("다른 발음입니다. IPA를 교체할까요?")
                        )
                          return;
                        warn("");
                        set({
                          ...w,
                          ipa: x.ipa || w.ipa,
                          source: "SinVocab 합성 사전 · 사용자 검토본",
                          senses: [
                            ...w.senses.filter((a) =>
                              Object.values(a).some(Boolean),
                            ),
                            s,
                          ],
                        });
                      }}
                    >
                      {x.ipa} {s.pos} {s.meaning} · 의미 선택{" "}
                      {s.example && <small lang="en">{s.example}</small>}
                      {s.translation && <small>{s.translation}</small>}
                    </button>
                  )),
                )}
              </>
            )}
            {duplicates.map((x) => {
              const compatible =
                data.books.some((b) => x.books.includes(b.id) && !b.shared) &&
                !data.books.find((b) => b.id === book)?.shared;
              return (
                <p key={x.id}>
                  중복 · {x.ipa} {x.senses.map((s) => s.meaning).join(", ")} ·{" "}
                  {data.books
                    .filter((b) => x.books.includes(b.id))
                    .map((b) => b.name)
                    .join(", ")}
                  {compatible && !original && !x.books.includes(book) && (
                    <button
                      onClick={() => {
                        if (confirm("입력 대신 기존 단어를 연결할까요?"))
                          save(
                            { ...x, books: [...x.books, book] },
                            data.notes[x.id] ?? emptyNote(),
                          );
                      }}
                    >
                      기존 단어 재사용
                    </button>
                  )}
                </p>
              );
            })}
            <Field
              label="IPA"
              value={w.ipa}
              set={(ipa) => set({ ...w, ipa })}
            />
            {w.senses.map((s, i) => (
              <fieldset key={i}>
                <legend>의미 {i + 1}</legend>
                {(["meaning", "pos", "example", "translation"] as const).map(
                  (k, j) => (
                    <Field
                      key={k}
                      label={
                        ["한국어 뜻 *", "품사", "영어 예문", "한국어 번역"][j]!
                      }
                      value={s[k]}
                      set={(v) =>
                        set({
                          ...w,
                          senses: w.senses.map((a, n) =>
                            i === n ? { ...a, [k]: v } : a,
                          ),
                        })
                      }
                    />
                  ),
                )}
                {i > 0 && (
                  <button
                    onClick={() =>
                      set({
                        ...w,
                        senses: w.senses.map((a, n) =>
                          n === i ? w.senses[i - 1]! : n === i - 1 ? s : a,
                        ),
                      })
                    }
                  >
                    위로
                  </button>
                )}
                {w.senses.length > 1 && (
                  <button
                    onClick={() =>
                      set({ ...w, senses: w.senses.filter((_, n) => n !== i) })
                    }
                  >
                    의미 제거
                  </button>
                )}
              </fieldset>
            ))}
            <button
              onClick={() => set({ ...w, senses: [...w.senses, sense()] })}
            >
              ＋ 의미 추가
            </button>
          </>
        )}
        <Field
          area
          label="개인 메모"
          value={note.memo}
          set={(memo) => annotate({ ...note, memo })}
        />
        <label>
          <input
            type="checkbox"
            checked={note.star}
            onChange={() => annotate({ ...note, star: !note.star })}
          />{" "}
          즐겨찾기
        </label>
        {data.tags.map((t) => (
          <label key={t}>
            <input
              type="checkbox"
              checked={note.tags.includes(t)}
              onChange={(e) =>
                annotate({
                  ...note,
                  tags: e.target.checked
                    ? [...note.tags, t]
                    : note.tags.filter((x) => x !== t),
                })
              }
            />{" "}
            #{t}
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={fail}
            onChange={() => simulate(!fail)}
          />{" "}
          모의 저장 실패 1회
        </label>
      </div>
      <footer>
        {error && <div role="alert">{error}</div>}
        <button className="primary" onClick={submit}>
          저장
        </button>
      </footer>
    </Modal>
  );
}
