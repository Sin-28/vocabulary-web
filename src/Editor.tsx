import { Dictionary, Credit } from "./LookupPanel";
import { useState } from "react";
import type { Action, Deck, Word, Library } from "./domain";
import { Modal, Field } from "./ui";
import { searchKey } from "./model";
import { failure, translate } from "./messages";
export type Selection = {
  type: Action["type"];
  seed?: string;
  candidate?: Word["senses"][number];
  book?: Deck;
  word?: Word;
};
export const writable = (b: Deck, uid: string) =>
  !b.closing && (b.owner === uid || b.editors.includes(uid));
export function Editor({
  selection,
  api,
  decks,
  en,
  close,
  done,
  deny,
}: {
  selection: Selection;
  api: Library;
  decks: Deck[];
  en: boolean;
  close: () => void;
  done: () => void;
  deny: () => void;
}) {
  const t = (ko: string, eng: string) => (en ? eng : ko);
  const { type, book, word } = selection;
  const [id] = useState(() => crypto.randomUUID());
  const [name, setName] = useState(book?.name ?? "");
  const [description, describe] = useState(book?.description ?? "");
  const [term, setTerm] = useState(word?.term ?? selection.seed ?? "");
  const [senses, set] = useState(
    word?.senses ?? [selection.candidate ?? { ko: "" }],
  );
  const [deck, target] = useState(type === "save" ? (book?.id ?? "") : "");
  const [busy, wait] = useState(false);
  const [error, fail] = useState("");
  const [warning, warn] = useState("");
  const title = {
    deck: book ? t("단어장 수정", "Edit deck") : t("단어장 만들기", "New deck"),
    save: word ? t("단어 수정", "Edit word") : t("단어 추가", "Add word"),
    drop: t("단어장 삭제", "Delete deck"),
    remove: t("단어 삭제", "Delete word"),
    move: t("이동", "Move"),
    copy: t("독립 복사", "Independent copy"),
  }[type];
  async function submit() {
    if (busy) return;
    wait(true);
    fail("");
    try {
      let a: Action;
      if (type === "deck")
        a = { type, id, name, description, ...(book ? { old: book } : {}) };
      else if (type === "drop") a = { type, old: book! };
      else if (type === "remove") a = { type, old: word! };
      else {
        if (
          !deck ||
          !/[A-Za-z]/.test(term) ||
          senses.some((x) => !/[가-힣]/.test(x.ko.normalize()))
        )
          throw Error("invalid");
        if (!warning) {
          const hits: string[] = [];
          for (const d of decks.filter((x) => !x.closing && x.count > 0)) {
            if (
              (await api.page(d.id, undefined, searchKey(term))).some(
                (x) => x.id !== word?.id || type === "copy",
              )
            )
              hits.push(
                (d.id === deck ? t("대상 · ", "Target · ") : "") + d.name,
              );
          }
          if (hits.length) {
            warn(
              t(
                "같은 철자가 있습니다. 뜻이나 발음이 다르면 계속할 수 있습니다. ",
                "Same spelling. You can continue for a different meaning or pronunciation. ",
              ) + hits.join(", "),
            );
            return;
          }
        }
        a =
          type === "save"
            ? {
                type,
                deck,
                id,
                ...(word ? { old: word } : {}),
                data: { term, senses },
              }
            : { type, deck, id, old: word! };
      }
      await api.commit(a);
      done();
    } catch (e) {
      if (failure(e) === "denied") deny();
      else if (failure(e) === "conflict")
        fail(
          t(
            "다른 변경이 있습니다. 입력을 확인하고 취소 후 다시 여세요.",
            "Conflict. Review your input, cancel and reopen.",
          ),
        );
      else fail(translate(failure(e), en));
    } finally {
      wait(false);
    }
  }
  return (
    <Modal
      title={title}
      close={() => {
        if (!busy) close();
      }}
      en={en}
    >
      <form
        onChange={() => warn("")}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <fieldset disabled={busy}>
          {type === "deck" ? (
            <>
              <Field label={t("이름", "Name")} value={name} set={setName} />
              <Field
                label={t("설명", "Description")}
                area
                value={description}
                set={describe}
              />
            </>
          ) : (
            <>
              {book && (word || type === "drop") && (
                <p>
                  {book.name} · {type === "drop" ? book.count : word?.term}
                </p>
              )}
              {(type === "drop" || type === "remove") && (
                <strong>
                  {t("삭제하면 되돌릴 수 없습니다.", "Deletion is permanent.")}
                </strong>
              )}
              {(type === "copy" ||
                type === "move" ||
                (type === "save" && !word)) && (
                <label>
                  {t("저장 단어장", "Destination")}
                  <select
                    required
                    value={deck}
                    onChange={(e) => target(e.target.value)}
                  >
                    <option value="">{t("선택", "Choose")}</option>
                    {decks
                      .filter(
                        (x) => writable(x, api.uid) && x.id !== word?.deck,
                      )
                      .map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.name}
                        </option>
                      ))}
                  </select>
                </label>
              )}
              {type === "save" && (
                <>
                  {word ? (
                    <Field
                      label={t("영어 단어 또는 표현", "English word or phrase")}
                      placeholder="ephemeral"
                      value={term}
                      set={setTerm}
                    />
                  ) : (
                    <Dictionary
                      en={en}
                      value={term}
                      set={setTerm}
                      manual={() =>
                        document
                          .querySelector<HTMLInputElement>(".sense input")
                          ?.focus()
                      }
                      {...(senses.length < 8
                        ? {
                            pick: (
                              c: import("./dictionary").Candidate,
                              lemma: string,
                            ) => {
                              if (!c.ko) return;
                              setTerm(lemma);
                              const item = { ...c, ko: c.ko };
                              set(
                                senses.length === 1 &&
                                  !Object.values(senses[0]!).some(Boolean)
                                  ? [item]
                                  : [...senses, item],
                              );
                              warn("");
                            },
                          }
                        : {})}
                    />
                  )}
                  {senses.map((s, i) => (
                    <div className="sense" key={i}>
                      {(["ko", "pos", "example"] as const).map((k, j) => (
                        <Field
                          key={k}
                          area={k === "example"}
                          placeholder={
                            {
                              ko: "덧없는, 일시적인",
                              pos: t("형용사", "adjective"),
                              example: "The beauty of spring is ephemeral.",
                            }[k]
                          }
                          label={
                            [
                              t("한국어 뜻", "Korean meaning"),
                              t("품사", "Part of speech"),
                              t("영어 예문", "English example"),
                            ][j]! +
                            " " +
                            (i + 1)
                          }
                          value={s[k] ?? ""}
                          set={(value) =>
                            set(
                              senses.map((x, n) => {
                                if (n !== i) return x;
                                const copy = { ...x };
                                if (value || k === "ko") copy[k] = value;
                                else delete copy[k];
                                return copy;
                              }),
                            )
                          }
                        />
                      ))}
                      {s.origin && <Credit origin={s.origin} en={en} />}
                      {senses.length > 1 && (
                        <button
                          type="button"
                          onClick={() => set(senses.filter((_, n) => n !== i))}
                        >
                          {t("뜻 제거", "Remove meaning")} {i + 1}
                        </button>
                      )}
                    </div>
                  ))}
                  {senses.length < 8 && (
                    <button
                      type="button"
                      onClick={() => set([...senses, { ko: "" }])}
                    >
                      {t("뜻 추가", "Add meaning")}
                    </button>
                  )}
                </>
              )}
            </>
          )}
        </fieldset>
        <footer>
          {error && <p role="alert">{error}</p>}
          {warning && <p role="alert">{warning}</p>}
          <button
            className={
              type === "drop" || type === "remove" ? "destructive" : "primary"
            }
            disabled={busy}
          >
            {busy
              ? title + "…"
              : warning
                ? t("계속", "Continue")
                : type === "save" || type === "deck"
                  ? t("저장", "Save")
                  : t("확인", "Confirm")}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
