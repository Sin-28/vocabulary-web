import { useState, useEffect } from "react";
import type { Deck, Word, Library } from "./domain";
import { Editor, writable, type Selection } from "./Editor";
import { type Status, failure, translate, formats } from "./messages";
function Row({
  word: w,
  book,
  api,
  en,
  open,
}: {
  word: Word;
  book: Deck;
  api: Library;
  en: boolean;
  open: (s: Selection) => void;
}) {
  const [expanded, toggle] = useState(false);
  const date = formats(en).date;
  const select = (type: Selection["type"]) => open({ type, book, word: w });
  return (
    <article>
      <button
        className="entry"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        <strong>{w.term}</strong>
        <span>{w.senses.map((x) => x.ko).join(" · ")}</span>
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          stroke="currentColor"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={expanded ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6"} />
        </svg>
      </button>
      {expanded && (
        <div className="detail">
          {w.senses.map((s, i) => (
            <div key={i}>
              {s.pos && <small>{s.pos} </small>}
              {s.ko}
              {s.example && <p lang="en">{s.example}</p>}
            </div>
          ))}
          <p>
            <small>
              {book.name} · {en ? "Created" : "생성"} {date.format(w.createdAt)}{" "}
              · {en ? "Updated" : "수정"} {date.format(w.updatedAt)}
            </small>
          </p>
          {writable(book, api.uid) && (
            <>
              <button onClick={() => select("save")}>
                {en ? "Edit" : "수정"}
              </button>
              <button onClick={() => select("move")}>
                {en ? "Move" : "이동"}
              </button>
              <button onClick={() => select("remove")}>
                {en ? "Delete" : "삭제"}
              </button>
            </>
          )}
          <button onClick={() => select("copy")}>
            {en ? "Independent copy" : "독립 복사"}
          </button>
        </div>
      )}
    </article>
  );
}
type Cursor = { index: number; offset: number; after?: string };
export function Workspace({ api, en }: { api: Library; en: boolean }) {
  const [books, list] = useState<Deck[]>();
  const [selected, choose] = useState("");
  const [rows, show] = useState<Word[]>([]);
  const [edit, open] = useState<Selection>();
  const [error, fail] = useState<Status>();
  const [available, updateAvailable] = useState<Deck[]>();
  const [version, refresh] = useState(0);
  const [reload, retry] = useState(0);
  const [history, go] = useState<Cursor[]>([]);
  const [next, more] = useState<Cursor>();
  const [loading, load] = useState(true);
  const t = (ko: string, eng: string) => (en ? eng : ko);
  const book = books?.find((b) => b.id === selected);
  useEffect(() => {
    let live = true;
    let previous = "";
    const stop = api.watch(
      (data) => {
        if (!live) return;
        list(data);
        const visible = JSON.stringify(data.filter((b) => !b.closing));
        if (visible === previous) {
          open((s) =>
            s?.type === "drop" &&
            !data.some((d) => d.id === s.book?.id && d.owner === api.uid)
              ? undefined
              : s,
          );
          return;
        }
        previous = visible;
        updateAvailable(data.filter((b) => !b.closing));
        show([]);
        go([]);
        load(true);
        open((s) =>
          s?.book &&
          !data.some(
            (d) =>
              d.id === s.book!.id &&
              ((s.type === "drop" && d.owner === api.uid) ||
                (!d.closing &&
                  (s.type === "copy" ||
                    (s.type === "deck"
                      ? d.owner === api.uid
                      : writable(d, api.uid))))),
          )
            ? undefined
            : s,
        );
      },
      (e) => {
        if (live) {
          list(undefined);
          open(undefined);
          show([]);
          fail(failure(e));
        }
      },
    );
    return () => {
      live = false;
      stop();
    };
  }, [api, reload]);
  useEffect(() => {
    if (!available) return;
    let live = true;
    const active = available.filter(
      (x) => !x.closing && x.count && (!selected || selected === x.id),
    );
    async function read() {
      load(true);
      show([]);
      more(undefined);
      const batch: Word[] = [];
      let { index, after, offset } = history.at(-1) ?? { index: 0, offset: 0 };
      while (active[index] && batch.length < 40) {
        const d = active[index]!;
        const n = 40 - batch.length;
        const page = await api.page(d.id, after, undefined, n);
        if (!live) return;
        batch.push(...page);
        offset += page.length;
        if (page.length === n && offset < d.count) {
          after = page[n - 1]!.id;
          break;
        }
        offset = 0;
        index++;
        after = undefined;
      }
      if (live) {
        show(batch);
        more(
          active[index]
            ? { index, offset, ...(after ? { after } : {}) }
            : undefined,
        );
        load(false);
      }
    }
    read().catch((e) => {
      if (live) {
        fail(failure(e));
        load(false);
        open(undefined);
      }
    });
    return () => {
      live = false;
    };
  }, [available, selected, history, version, api]);
  const select = (k: string) => {
    choose(k);
    go([]);
    show([]);
  };
  if (error)
    return (
      <div role="alert">
        {translate(error, en)}
        <button
          onClick={() => {
            fail(undefined);
            updateAvailable(undefined);
            list(undefined);
            retry(reload + 1);
          }}
        >
          {translate("retry", en)}
        </button>
      </div>
    );
  if (!books) return <p>{t("불러오는 중", "Loading")}…</p>;
  return (
    <>
      <div className="actions">
        <select
          aria-label={t("단어장", "Deck")}
          value={selected}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">
            {t("전체 단어", "All words")} ·{" "}
            {books.reduce((n, b) => n + (b.closing ? 0 : b.count), 0)}
          </option>
          {books
            .filter((b) => !b.closing || b.owner === api.uid)
            .map((b) => (
              <option key={b.id} value={b.id}>
                {b.readers.length > 1
                  ? t("공동", "Shared")
                  : t("개인", "Personal")}{" "}
                · {b.name} ({b.count})
              </option>
            ))}
        </select>
        <button onClick={() => open({ type: "deck" })}>
          {t("단어장 만들기", "New deck")}
        </button>
        {(!selected
          ? books.some((b) => writable(b, api.uid))
          : book && writable(book, api.uid)) && (
          <button
            className="primary"
            onClick={() => open({ type: "save", ...(book ? { book } : {}) })}
          >
            {t("단어 추가", "Add word")}
          </button>
        )}
      </div>
      <h1>{book?.name ?? t("전체 단어", "All words")}</h1>
      {selected && !book && (
        <p>
          {t("삭제되었거나 접근 권한이 없습니다.", "Deleted or access denied.")}
        </p>
      )}
      {book && (
        <>
          {book.description && <p>{book.description}</p>}
          {book.owner === api.uid && (
            <>
              {!book.closing && (
                <button onClick={() => open({ type: "deck", book })}>
                  {t("단어장 수정", "Edit deck")}
                </button>
              )}
              <button onClick={() => open({ type: "drop", book })}>
                {book.closing
                  ? t("삭제 재개", "Resume deletion")
                  : t("단어장 삭제", "Delete deck")}
              </button>
            </>
          )}
        </>
      )}
      {loading ? (
        <p>{t("불러오는 중", "Loading")}…</p>
      ) : !rows.length ? (
        <p>{t("표시할 단어가 없습니다.", "No words to display.")}</p>
      ) : (
        rows.map((w) => (
          <Row
            key={w.id}
            word={w}
            book={books.find((b) => b.id === w.deck)!}
            api={api}
            en={en}
            open={open}
          />
        ))
      )}
      {!!history.length && (
        <button disabled={loading} onClick={() => go(history.slice(0, -1))}>
          {t("이전", "Previous")}
        </button>
      )}
      {next && (
        <button disabled={loading} onClick={() => go([...history, next])}>
          {t("다음", "Next")}
        </button>
      )}
      {edit && (
        <Editor
          selection={edit}
          decks={books}
          api={api}
          en={en}
          close={() => {
            open(undefined);
            if (edit.word) refresh((v) => v + 1);
          }}
          done={() => {
            open(undefined);
            if (edit.type === "drop") select("");
            if (edit.type === "save" && edit.word) refresh(version + 1);
          }}
          deny={() => {
            open(undefined);
            show([]);
            fail("denied");
          }}
        />
      )}
    </>
  );
}
