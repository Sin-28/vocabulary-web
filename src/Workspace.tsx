import type { Offline, Shelf } from "./offline";
import { Community } from "./Community";
import { Dictionary, Credit } from "./LookupPanel";
import { compare, browse, matches, type Sort } from "./search";
import { searchKey } from "./model";
import { Icon } from "./ui";
import { useState, useEffect } from "react";
import type { Deck, Word, Library } from "./domain";
import { Editor, writable, type Selection } from "./Editor";
import { type Status, failure, translate, formats } from "./messages";
function Row({
  navigate,
  word: w,
  book,
  api,
  en,
  open,
}: {
  navigate: (id: string) => void;
  word: Word;
  book: Deck;
  api?: Library;
  en: boolean;
  open?: (s: Selection) => void;
}) {
  const [expanded, toggle] = useState(false);
  const date = formats(en).date;
  const select = (type: Selection["type"]) => open?.({ type, book, word: w });
  return (
    <article>
      <button
        className="entry"
        aria-expanded={expanded}
        onClick={() => toggle(!expanded)}
      >
        <strong lang="en">{w.term}</strong>
        <span lang="ko">{w.senses.map((x) => x.ko).join(" · ")}</span>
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
              {s.origin && <Credit origin={s.origin} en={en} />}
              {s.pos && <small>{s.pos} </small>}
              {s.ko}
              {s.example && <p lang="en">{s.example}</p>}
            </div>
          ))}
          <p>
            <small>
              <button onClick={() => navigate(book.id)}>{book.name}</button> ·{" "}
              {en ? "Created" : "생성"} {date.format(w.createdAt)} ·{" "}
              {en ? "Updated" : "수정"} {date.format(w.updatedAt)}
            </small>
          </p>
          {api && writable(book, api.uid) && (
            <>
              <button onClick={() => select("save")}>
                {en ? "Edit" : "수정"}
              </button>
              <button onClick={() => select("move")}>
                {en ? "Move" : "이동"}
              </button>
              <button className="danger" onClick={() => select("remove")}>
                {en ? "Delete" : "삭제"}
              </button>
            </>
          )}
          {api && (
            <button onClick={() => select("copy")}>
              {en ? "Independent copy" : "독립 복사"}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
export function Workspace({
  api,
  en,
  sharing,
  shelf,
  dark,
}: {
  shelf?: Shelf | undefined;
  dark?: boolean;
  sharing?: import("./sharing").Sharing | undefined;
  api: Library;
  en: boolean;
}) {
  const [saveOffline, enable] = useState(() => shelf?.enabled() ?? false);
  const [saved, record] = useState<number>();
  const [savedWord, notify] = useState(false);
  const [dictionary, visit] = useState(false);
  useEffect(() => {
    if (!savedWord) return;
    const timer = window.setTimeout(() => notify(false), 3000);
    return () => clearTimeout(timer);
  }, [savedWord]);
  const [term, setTerm] = useState("");
  const [books, list] = useState<Deck[]>();
  const [selected, choose] = useState(api.initial ?? "");
  const [rows, show] = useState<Word[]>([]);
  const [edit, open] = useState<Selection>();
  const [error, fail] = useState<Status>();
  const [available, updateAvailable] = useState<Deck[]>();
  const [version, refresh] = useState(0);
  const [reload, retry] = useState(0);
  const [page, go] = useState(0);
  const [query, search] = useState("");
  const [sort, order] = useState<Sort>("az");
  const [fetchMore, setFetch] = useState<() => void>();
  const [loading, load] = useState(true);
  const t = (ko: string, eng: string) => (en ? eng : ko);
  useEffect(() => {
    if (!shelf || !saveOffline || !available || loading || error) return;
    let live = true;
    shelf.sync(available, rows, en, !!dark).then(
      (n) => {
        if (live && n !== undefined) record(n);
      },
      () => {
        if (live) record(-1);
      },
    );
    return () => {
      live = false;
    };
  }, [shelf, saveOffline, available, rows, en, dark, loading, error]);
  const book = books?.find((b) => b.id === selected);
  useEffect(() => {
    let live = true;
    let previous = "";
    const stop = api.watch(
      (data) => {
        if (!live) return;
        if (shelf?.enabled()) shelf.invalidate();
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
        go(0);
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
          shelf?.invalidate();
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
  }, [api, reload, shelf]);
  useEffect(() => {
    if (!available) return;
    const control = new AbortController();
    const active = available.filter(
      (d) => d.count && (!selected || d.id === selected),
    );
    const stream = browse(api, active, sort, control.signal);
    let busy = false;
    let remaining = active.reduce((n, d) => n + d.count, 0);
    async function read() {
      if (busy || control.signal.aborted) return;
      busy = true;
      load(true);
      try {
        const batch: Word[] = [];
        while (remaining && batch.length < 40) {
          const item = await stream.next();
          if (control.signal.aborted) return;
          if (item.done) break;
          batch.push(item.value);
          remaining--;
        }
        show((prev) => prev.concat(batch));
        setFetch(remaining ? () => read : undefined);
      } catch (e) {
        if (!control.signal.aborted) {
          fail(failure(e));
          open(undefined);
          show([]);
        }
      } finally {
        busy = false;
        if (!control.signal.aborted) load(false);
      }
    }
    show([]);
    go(0);
    setFetch(undefined);
    void read();
    return () => control.abort();
  }, [available, selected, version, api, sort]);
  const select = (k: string) => {
    if (k === selected) return;
    choose(k);
    go(0);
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
            shelf?.invalidate();
            list(undefined);
            retry(reload + 1);
          }}
        >
          {translate("retry", en)}
        </button>
      </div>
    );
  if (!books) return <p>{t("불러오는 중", "Loading")}…</p>;
  const active = books.filter((b) => !b.closing);
  const total = active.reduce((n, b) => n + b.count, 0);
  const count = book?.count ?? (selected ? 0 : total);
  const canAdd = book
    ? writable(book, api.uid)
    : !selected && active.some((b) => writable(b, api.uid));
  const add = () => open({ type: "save", ...(book ? { book } : {}) });
  const create = () => open({ type: "deck" });
  const key = searchKey(query);
  const filtered = key ? rows.filter((w) => matches(w, key)) : rows;
  const visible = filtered.slice(page * 40, page * 40 + 40);
  const all = t("전체 단어", "All words");
  return (
    <>
      {dictionary ? (
        <>
          <button
            onClick={() => {
              select("");
              visit(false);
            }}
          >
            {all}
          </button>
          <h1>{t("사전 검색", "Dictionary")}</h1>
          <Dictionary
            en={en}
            value={term}
            set={setTerm}
            manual={() => open({ type: "save", seed: term })}
            {...(active.some((b) => writable(b, api.uid))
              ? {
                  pick: (
                    c: import("./dictionary").Candidate,
                    lemma: string,
                  ) => {
                    if (c.ko)
                      open({
                        type: "save",
                        seed: lemma,
                        candidate: { ...c, ko: c.ko },
                      });
                  },
                }
              : {})}
          />
        </>
      ) : (
        <>
          {savedWord && (
            <p aria-live="polite">{t("단어를 저장했습니다.", "Word saved.")}</p>
          )}
          <div className="overview">
            <div>
              <h1>{book?.name ?? all}</h1>
              <p>
                {en
                  ? count + " word" + (count === 1 ? "" : "s")
                  : "단어 " + count + "개"}{" "}
                ·{" "}
                {book
                  ? book.readers.length > 1
                    ? t("공동 단어장", "Shared deck")
                    : t("개인 단어장", "Personal deck")
                  : en
                    ? active.length + " deck" + (active.length === 1 ? "" : "s")
                    : "단어장 " + active.length + "개"}
              </p>
            </div>
            <div className="actions">
              <button onClick={() => visit(true)}>
                {t("사전 검색", "Dictionary")}
              </button>
              <button className={canAdd ? "" : "primary"} onClick={create}>
                <Icon name={canAdd ? "book" : "plus"} />
                {t("단어장 만들기", "New deck")}
              </button>
              {canAdd && (
                <button className="primary" onClick={add}>
                  <Icon name="plus" />
                  {t("단어 추가", "Add word")}
                </button>
              )}
            </div>
          </div>
          {shelf && (
            <div>
              {!saveOffline ? (
                <button
                  onClick={() => {
                    shelf.enable();
                    enable(true);
                  }}
                >
                  {t(
                    "이 기기에 열람한 단어 저장",
                    "Keep viewed words on this device",
                  )}
                </button>
              ) : (
                <p aria-live="polite">
                  {saved === -1
                    ? t(
                        "저장 실패 · 기기 용량을 확인하세요.",
                        "Storage unavailable. Check free space.",
                      )
                    : t("오프라인 저장", "Offline saved") +
                      " · " +
                      (saved ?? "…") +
                      "/" +
                      total +
                      " " +
                      t("(최대 2,000개)", "(up to 2,000)")}
                </p>
              )}
            </div>
          )}
          <div className="toolbar">
            <div
              className="shortcuts"
              role="group"
              aria-label={t("단어장 바로가기", "Deck shortcuts")}
            >
              <button aria-pressed={!selected} onClick={() => select("")}>
                {t("전체", "All")}
              </button>
              {active.slice(0, 3).map((b) => (
                <button
                  key={b.id}
                  title={b.name}
                  aria-pressed={selected === b.id}
                  onClick={() => select(b.id)}
                >
                  <span>{b.name}</span>
                </button>
              ))}
            </div>
            <div className="chooser">
              <Icon name="book" />
              <select
                aria-label={t("단어장", "Deck")}
                value={selected}
                onChange={(e) => select(e.target.value)}
              >
                <option value="">
                  {t("전체 단어", "All words")} · {total}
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
            </div>
          </div>
          {sharing && !book?.closing && (
            <Community
              api={sharing}
              en={en}
              key={book?.id ?? ""}
              {...(book ? { book } : {})}
            />
          )}{" "}
          {selected && !book && (
            <p>
              {t(
                "삭제되었거나 접근 권한이 없습니다.",
                "Deleted or access denied.",
              )}
            </p>
          )}
          {book && (
            <div className="book-tools">
              {book.description && <p>{book.description}</p>}
              {book.owner === api.uid && (
                <>
                  {!book.closing && (
                    <button onClick={() => open({ type: "deck", book })}>
                      {t("단어장 수정", "Edit deck")}
                    </button>
                  )}
                  <button
                    className="danger"
                    disabled={
                      !book.closing &&
                      !active.some(
                        (x) => x.owner === api.uid && x.id !== book.id,
                      )
                    }
                    onClick={() => open({ type: "drop", book })}
                  >
                    {book.closing
                      ? t("삭제 재개", "Resume deletion")
                      : !active.some(
                            (x) => x.owner === api.uid && x.id !== book.id,
                          )
                        ? t(
                            "최소 하나의 단어장은 유지해야 합니다.",
                            "Keep at least one deck.",
                          )
                        : t("단어장 삭제", "Delete deck")}
                  </button>
                </>
              )}
            </div>
          )}
          <div className="book-tools">
            <input
              type="search"
              aria-label={t("저장 단어 검색", "Search saved words")}
              placeholder={t(
                "영어 단어 또는 한국어 뜻",
                "English or Korean meaning",
              )}
              value={query}
              onChange={(e) => {
                search(e.target.value);
                go(0);
              }}
            />
            <button
              onClick={() =>
                order(
                  ({ az: "za", za: "new", new: "old", old: "az" } as const)[
                    sort
                  ],
                )
              }
            >
              {t("정렬", "Sort")} ·{" "}
              {
                {
                  az: "A → Z",
                  za: "Z → A",
                  new: t("최신순", "Newest"),
                  old: t("오래된순", "Oldest"),
                }[sort]
              }
            </button>
          </div>
          {key && (
            <p role="status">
              {t("검색 결과", "Matches")} {filtered.length} ·{" "}
              {t("확인한 단어", "Checked")} {rows.length}/{count}
            </p>
          )}
          {loading ? (
            <p>{t("불러오는 중", "Loading")}…</p>
          ) : key && !visible.length ? (
            <p>
              {fetchMore
                ? t("확인한 범위에 결과가 없습니다.", "No matches so far.")
                : t("검색 결과가 없습니다.", "No matches.")}
            </p>
          ) : !rows.length ? (
            <div className="empty">
              <Icon name="book" />
              <strong>
                {t("표시할 단어가 없습니다.", "No words to display.")}
              </strong>
              {canAdd ? (
                <>
                  <p>
                    {t(
                      "첫 단어와 뜻을 기록해 보세요.",
                      "Add a word and its meaning to get started.",
                    )}
                  </p>
                  <button onClick={add}>
                    <Icon name="plus" />
                    {t("첫 단어 추가", "Add your first word")}
                  </button>
                </>
              ) : !selected && !active.length ? (
                <>
                  <p>
                    {t(
                      "단어를 담을 단어장을 먼저 만들어 주세요.",
                      "Create a deck to start collecting words.",
                    )}
                  </p>
                  <button onClick={create}>
                    <Icon name="plus" />
                    {t("첫 단어장 만들기", "Create your first deck")}
                  </button>
                </>
              ) : null}
            </div>
          ) : (
            visible.map((w) => (
              <Row
                navigate={select}
                key={w.id}
                word={w}
                book={books.find((b) => b.id === w.deck)!}
                api={api}
                en={en}
                open={open}
              />
            ))
          )}
          {page > 0 && (
            <button disabled={loading} onClick={() => go(page - 1)}>
              {t("이전", "Previous")}
            </button>
          )}
          {filtered.length > (page + 1) * 40 ? (
            <button disabled={loading} onClick={() => go(page + 1)}>
              {t("다음", "Next")}
            </button>
          ) : (
            fetchMore && (
              <button
                disabled={loading}
                onClick={() => {
                  if (visible.length === 40) go(page + 1);
                  fetchMore();
                }}
              >
                {key
                  ? t("다음 40개 검색", "Search next 40")
                  : t("다음", "Next")}
              </button>
            )
          )}
        </>
      )}{" "}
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
            visit(false);
            notify(edit.type === "save");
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

export function OfflineList({ data }: { data: Offline }) {
  const { en, words, decks } = data;
  const [query, search] = useState("");
  const [deck, select] = useState("");
  const [sort, order] = useState<Sort>("az");
  const [size, grow] = useState(40);
  const key = searchKey(query);
  const results = words
    .filter((w) => (!deck || w.deck === deck) && matches(w, key))
    .sort((a, b) => compare(a, b, sort));
  const t = (ko: string, eng: string) => (en ? eng : ko);
  return (
    <>
      <h1>{t("저장한 단어", "Saved words")}</h1>
      <p>
        {t(
          "읽기 전용 · 연결 전에는 권한 철회를 확인할 수 없습니다.",
          "Read only · Revocations cannot be checked until reconnection.",
        )}
      </p>
      <p>
        {t("저장 범위", "Cached")} {words.length}/
        {decks.reduce((n, d) => n + d.count, 0)} ·{" "}
        {new Date(data.at).toLocaleString(en ? "en" : "ko")}
      </p>
      <div className="book-tools">
        <select
          aria-label={t("단어장", "Deck")}
          value={deck}
          onChange={(e) => select(e.target.value)}
        >
          <option value="">{t("전체 단어", "All words")}</option>
          {decks.map((d) => (
            <option value={d.id} key={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <input
          type="search"
          aria-label={t("저장 단어 검색", "Search saved words")}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label={t("정렬", "Sort")}
          value={sort}
          onChange={(e) => order(e.target.value as Sort)}
        >
          <option value="az">A → Z</option>
          <option value="za">Z → A</option>
          <option value="new">{t("최신순", "Newest")}</option>
          <option value="old">{t("오래된순", "Oldest")}</option>
        </select>
      </div>
      {results.slice(0, size).map((w) => (
        <Row
          key={w.id}
          word={w}
          book={decks.find((d) => d.id === w.deck)!}
          navigate={select}
          en={en}
        />
      ))}
      {!results.length && (
        <p>{t("저장된 결과가 없습니다.", "No cached matches.")}</p>
      )}
      {results.length > size && (
        <button onClick={() => grow(size + 40)}>{t("더 보기", "More")}</button>
      )}
    </>
  );
}
