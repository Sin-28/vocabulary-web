import { useEffect, useState } from "react";
import {
  accounts,
  authenticate,
  days,
  delay,
  dictionary,
  memory,
} from "./mock";
import {
  emptyNote,
  search,
  scope,
  transfer,
  type Word,
  type Data,
  type Book,
  type Role,
} from "./domain";
import { Editor } from "./Editor";
import { Select, Modal, Field } from "./ui";
const repo = memory();
export function Prototype() {
  const [user, pick] = useState(accounts[0]!),
    [active, login] = useState(false),
    [msg, status] = useState(""),
    [dark, theme] = useState(false);
  return (
    <div className={dark ? "app dark" : "app"}>
      {active ? (
        <Workspace
          user={user}
          dark={dark}
          toggle={() => theme(!dark)}
          logout={() => {
            login(false);
            status("");
            location.hash = "";
          }}
        />
      ) : (
        <main className="login">
          <small>SinVocab / 개발용 프로토타입</small>
          <h1>나의 영어 단어장</h1>
          <p>
            합성 데이터로 살펴보세요. 실제 계정이나 개인정보는 입력하지 마세요.
          </p>
          <Select
            label="모의 계정"
            value={user}
            disabled={msg.includes("중…")}
            options={accounts}
            set={(v) => {
              pick(v);
              status("");
            }}
          />
          <button
            className="primary"
            disabled={!!msg && msg.includes("중…")}
            onClick={async () => {
              status("로그인 처리 중…");
              const ok = await authenticate(user);
              login(ok);
              status(
                ok ? "" : user + " · 계정을 전환하거나 관리자에게 문의하세요.",
              );
            }}
          >
            Google 로그인 모의 실행
          </button>
          <p role="status">{msg}</p>
        </main>
      )}
    </div>
  );
}
const titles: Record<string, string> = {
  home: "단어장",
  search: "전체 검색",
  tags: "태그 관리",
  settings: "설정",
  admin: "서비스 관리자",
};
function Workspace({
  user,
  dark,
  toggle,
  logout,
}: {
  user: string;
  dark: boolean;
  toggle: () => void;
  logout: () => void;
}) {
  const [data, update] = useState(() => repo.load(user)),
    [route, navigate] = useState(location.hash.slice(1) || "home"),
    [popup, show] = useState(""),
    [name, type] = useState(""),
    [shared, share] = useState(false),
    [trusted, trust] = useState(true),
    [connection, connect] = useState("온라인"),
    [problem, setProblem] = useState("정상"),
    [q, query] = useState(""),
    [tag, filter] = useState(""),
    [star, favorite] = useState(false),
    [order, sort] = useState("이름순"),
    [book, choose] = useState(""),
    [message, status] = useState("");
  const [page, id, wid] = route.split("/");
  const b = data.books.find((x) => x.id === id),
    w = data.words.find((x) => x.id === wid && x.books.includes(id!));
  const admin = user === accounts[2],
    locked = connection !== "온라인" || problem !== "정상",
    owner = b?.role === "Owner",
    edit = b && b.role !== "Viewer" && !locked;
  function reset() {
    query("");
    filter("");
    favorite(false);
    choose("");
  }
  useEffect(() => {
    function hash() {
      if (
        document.querySelector("dialog") &&
        !confirm("편집을 닫고 이동할까요?")
      ) {
        history.replaceState(null, "", "#" + route);
        return;
      }
      navigate(location.hash.slice(1) || "home");
      show("");
      reset();
      status("");
      window.scrollTo(0, 0);
      document.querySelector("main")?.focus();
    }
    window.addEventListener("hashchange", hash);
    return () => window.removeEventListener("hashchange", hash);
  }, [route]);
  function commit(next: Data) {
    if (locked) return;
    repo.save(user, next);
    update(next);
    show("");
    type("");
    status("저장했습니다.");
  }
  function books(next: Book) {
    commit({
      ...data,
      books: b
        ? data.books.map((x) => (x.id === b.id ? next : x))
        : [...data.books, next],
    });
  }
  function save(word: Word, note = emptyNote()) {
    commit({
      ...data,
      words: data.words.some((x) => x.id === word.id)
        ? data.words.map((x) => (x.id === word.id ? word : x))
        : [...data.words, word],
      notes: { ...data.notes, [word.id]: note },
    });
  }
  function remove(all: boolean) {
    if (
      !b ||
      !confirm(
        !w
          ? "단독 소속 단어와 개인 기록도 삭제됩니다. 단어장을 삭제할까요?"
          : all
            ? "원본과 개인 기록을 삭제할까요?"
            : "이 단어장에서만 해제할까요?",
      )
    )
      return;
    const notes = { ...data.notes };
    const words = data.words.flatMap((x) => {
      if (w ? x !== w : !x.books.includes(b.id)) return [x];
      const ids = x.books.filter((y) => y !== b.id);
      if (ids.length) return [{ ...x, books: ids }];
      delete notes[x.id];
      return [];
    });
    commit({
      ...data,
      notes,
      words,
      books: w ? data.books : data.books.filter((x) => x !== b),
    });
    location.hash = w ? "list/" + b.id : "home";
  }
  function open(p: string, value = "") {
    show(p);
    type(value);
    share(false);
  }
  const note = w ? (data.notes[w.id] ?? emptyNote()) : emptyNote();
  function mark(x: Word) {
    const n = data.notes[x.id] ?? emptyNote();
    return (
      <button
        className="star"
        aria-label={x.term + " 즐겨찾기"}
        aria-pressed={n.star}
        disabled={locked}
        onClick={() => save(x, { ...n, star: !n.star })}
      >
        {n.star ? "★" : "☆"}
      </button>
    );
  }
  const rows = search(data, q, b?.id ?? book, tag, star, order);
  const targets = data.books.filter((x) => x.role !== "Viewer" && x !== b);
  const target = targets.find((x) => x.id === name);
  const links = (x: Word) => (
    <div className="links">
      {data.books
        .filter((a) => x.books.includes(a.id))
        .map((a) => (
          <a key={a.id} href={"#list/" + a.id}>
            {a.name}
          </a>
        ))}
    </div>
  );
  const blocked =
    connection === "기간 만료" || (!trusted && connection !== "온라인");
  const valid = Object.hasOwn(titles, route)
    ? route !== "admin" || admin
    : page === "list" && b && (!wid || w) && route.split("/").length <= 3;
  return (
    <div className="shell">
      <Navigation
        admin={admin}
        current={b ? "home" : (page ?? "")}
        dark={dark}
        toggle={toggle}
        logout={logout}
      />
      <main tabIndex={-1}>
        <div className="bar">
          <small>모의 환경 / {user}</small>
          <button
            disabled={connection === "동기화 중"}
            onClick={async () => {
              if (connection === "온라인") connect("오프라인");
              else {
                connect("동기화 중");
                await delay();
                update(repo.load(user));
                connect("온라인");
                status("모의 권한 확인 및 갱신 완료");
              }
            }}
          >
            {connection === "온라인"
              ? "오프라인 전환"
              : connection + " · 온라인 복귀"}
          </button>
        </div>
        {locked && (
          <p role="alert">
            읽기 전용 · {connection}{" "}
            {problem !== "정상" && problem + " · 설정에서 정상으로 복구하세요."}
          </p>
        )}
        <div role="status">{message}</div>
        {blocked ? (
          <h1>저장된 데이터에 접근할 수 없습니다. 온라인으로 복귀하세요.</h1>
        ) : !valid || (problem === "권한 거부" && route !== "settings") ? (
          <h1>접근할 수 없습니다. 경로나 설정을 확인하세요.</h1>
        ) : (
          <>
            {b && (
              <a className="back" href={w ? "#list/" + b.id : "#home"}>
                ← {w ? b.name : "단어장"}
              </a>
            )}
            <header>
              <h1>
                {w ? (
                  <span lang="en">{w.term}</span>
                ) : (
                  (b?.name ?? titles[route])
                )}
              </h1>
              {route === "home" && !locked && (
                <button className="primary" onClick={() => open("단어장 생성")}>
                  ＋ 단어장 생성
                </button>
              )}
              {edit && !w && (
                <button className="primary" onClick={() => open("단어 추가")}>
                  ＋ 단어 추가
                </button>
              )}
              {w && mark(w)}
            </header>
            {route === "home" && <Home data={data} />}
            {(route === "search" || (b && !w)) && (
              <>
                {b && (
                  <div className="row">
                    <small>
                      {b.shared ? "공동" : "개인"} · {b.role}
                    </small>
                    {owner && !locked && (
                      <>
                        <button onClick={() => open("이름 수정", b.name)}>
                          이름 수정
                        </button>
                        {b.shared && (
                          <button onClick={() => open("구성원")}>구성원</button>
                        )}
                        <button
                          onClick={() => {
                            remove(true);
                          }}
                        >
                          단어장 삭제
                        </button>
                      </>
                    )}
                  </div>
                )}
                <input
                  type="search"
                  aria-label="검색어"
                  placeholder="영어 단어 또는 한국어 뜻 검색"
                  value={q}
                  onChange={(e) => query(e.target.value)}
                />
                <div className="row">
                  {!b && (
                    <select
                      aria-label="단어장 필터"
                      value={book}
                      onChange={(e) => choose(e.target.value)}
                    >
                      <option value="">전체 단어장</option>
                      {data.books.map((x) => (
                        <option value={x.id} key={x.id}>
                          {x.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <select
                    aria-label="태그 필터"
                    value={tag}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="">모든 태그</option>
                    {data.tags.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <button aria-pressed={star} onClick={() => favorite(!star)}>
                    ★ 즐겨찾기
                  </button>
                  <Select
                    label="정렬"
                    value={order}
                    options={["이름순", "이름 역순", "최신순", "오래된순"]}
                    set={sort}
                  />
                  {(q || book || tag || star) && (
                    <button onClick={reset}>초기화</button>
                  )}
                </div>
                <section>
                  <h2>단어 {rows.length}개</h2>
                  {!rows.length &&
                    (tag || book || star
                      ? "필터와 일치하는 단어가 없습니다."
                      : q
                        ? "검색 결과가 없습니다."
                        : "등록된 단어가 없습니다.")}
                  {rows.map((x) => (
                    <article key={x.id}>
                      <div className="line">
                        {mark(x)}
                        <a
                          href={
                            "#list/" +
                            (b?.id ?? (book || x.books[0])) +
                            "/" +
                            x.id
                          }
                        >
                          <strong lang="en">{x.term}</strong>
                          <small>{x.ipa}</small>
                          <span>
                            {x.senses[0]?.meaning}{" "}
                            {x.senses.length > 1 && "+" + (x.senses.length - 1)}
                          </span>
                        </a>
                      </div>
                      {!b && links(x)}
                    </article>
                  ))}
                </section>
              </>
            )}
            {w && b && (
              <>
                {w.ipa && <div className="ipa">{w.ipa}</div>}
                {w.senses.map((s, i) => (
                  <section key={i}>
                    <small>
                      {String(i + 1).padStart(2, "0")} {s.pos}
                    </small>
                    <h2>{s.meaning}</h2>
                    {s.example && <p lang="en">{s.example}</p>}
                    {s.translation}
                  </section>
                ))}
                {note.memo && <p>{note.memo}</p>}
                {note.tags.map((t) => (
                  <small key={t}>#{t} </small>
                ))}
                {links(w)}
                <small>{w.source}</small>
                <div className="row">
                  {!locked && (
                    <button
                      className="primary"
                      onClick={() => open("단어 수정")}
                    >
                      {edit ? "단어 수정" : "개인 기록"}
                    </button>
                  )}
                  {edit && targets.length > 0 && (
                    <button onClick={() => open("이동 및 참조")}>
                      이동 및 참조
                    </button>
                  )}
                  {edit && w.books.length > 1 && (
                    <button onClick={() => remove(false)}>참조 해제</button>
                  )}
                  {owner && !locked && w.books.length === 1 && (
                    <button onClick={() => remove(true)}>단어 삭제</button>
                  )}
                </div>
              </>
            )}
            {route === "tags" && (
              <>
                {!locked && (
                  <button onClick={() => open("태그 생성")}>태그 생성</button>
                )}
                {data.tags.map((t) => (
                  <section key={t}>
                    #{t}{" "}
                    {!locked && (
                      <>
                        <button onClick={() => open("태그 수정 " + t, t)}>
                          수정
                        </button>
                        <button
                          onClick={() => {
                            if (confirm("태그 연결도 모두 삭제할까요?"))
                              changeTag(t, "");
                          }}
                        >
                          삭제
                        </button>
                      </>
                    )}
                  </section>
                ))}
              </>
            )}
            {route === "settings" && (
              <>
                <p>
                  {user} · {connection}
                </p>
                <p>한국어 UI · 영어와 한국어 입력 지원</p>
                <button onClick={toggle}>
                  {dark ? "라이트" : "다크"} 테마로 변경
                </button>
                <button disabled={locked} onClick={() => trust(!trusted)}>
                  {trusted ? "신뢰 기기" : "공동 기기"} · 전환
                </button>
                <p>
                  신뢰 기기는 {days}일 미만 읽기 전용, 공동 기기는 오프라인 열람
                  불가. 이 데모는 새로고침 시 초기화됩니다.
                </p>
                <button disabled={locked} onClick={() => connect("기간 만료")}>
                  기간 만료 모의 실행
                </button>
                <p>모의 장애</p>
                <Select
                  label="모의 장애"
                  options={[
                    "정상",
                    "충돌",
                    "저장소 불가",
                    "할당량 제한",
                    "권한 거부",
                  ]}
                  value={problem}
                  set={setProblem}
                />
              </>
            )}
            {route === "admin" &&
              Object.entries(data.accounts).map(([a, v]) => (
                <section key={a}>
                  {a} · {v}
                  <div className="row">
                    {["승인", "거부", "철회"].map((action) => (
                      <button
                        disabled={locked || action === v}
                        key={action}
                        onClick={() =>
                          commit({
                            ...data,
                            accounts: { ...data.accounts, [a]: action },
                          })
                        }
                      >
                        {action}
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            {popup.startsWith("단어 ") && b && !locked ? (
              <Editor
                original={w}
                book={b.id}
                data={data}
                provider={dictionary}
                personal={!edit}
                save={save}
                close={() => show("")}
              />
            ) : (
              popup &&
              !locked && (
                <Modal title={popup} close={() => show("")}>
                  {popup === "구성원" && b ? (
                    <Members b={b} books={books} />
                  ) : popup === "이동 및 참조" && b && w ? (
                    <>
                      <select
                        aria-label="대상"
                        value={name}
                        onChange={(e) => type(e.target.value)}
                      >
                        <option value="">대상 단어장</option>
                        {targets.map((t) => (
                          <option value={t.id} key={t.id}>
                            {t.name}
                          </option>
                        ))}
                      </select>
                      {target &&
                        (scope(b) !== scope(target) ? (
                          <>
                            <p>
                              다른 권한 영역입니다. 아래 내용을 독립 사본으로
                              공유합니다. 개인 기록은 제외되며 이후 수정도
                              분리됩니다.
                            </p>
                            <p>
                              {w.term} {w.ipa}
                            </p>
                            {w.senses.map((s, i) => (
                              <p key={i}>{Object.values(s).join(" · ")}</p>
                            ))}
                            <button
                              onClick={() => {
                                if (confirm("검토한 사본을 만들까요?"))
                                  commit({
                                    ...data,
                                    words: [
                                      ...data.words,
                                      ...transfer(w, b, target, false).slice(1),
                                    ],
                                  });
                              }}
                            >
                              독립 복사
                            </button>
                          </>
                        ) : (
                          <>
                            {[false, true].map((move) => (
                              <button
                                key={String(move)}
                                disabled={!move && w.books.includes(name)}
                                onClick={() => {
                                  if (confirm("소속을 변경할까요?")) {
                                    save(
                                      transfer(w, b, target, move)[0]!,
                                      note,
                                    );
                                    location.hash = "list/" + name;
                                  }
                                }}
                              >
                                {move ? "이동" : "참조 추가"}
                              </button>
                            ))}
                          </>
                        ))}
                    </>
                  ) : (
                    <>
                      <Field label="이름" value={name} set={type} />
                      {popup === "단어장 생성" && (
                        <label>
                          <input
                            type="checkbox"
                            checked={shared}
                            onChange={() => share(!shared)}
                          />
                          공동 단어장
                        </label>
                      )}
                      <button
                        className="primary"
                        disabled={
                          !name.trim() ||
                          (popup.startsWith("태그") &&
                            data.tags.includes(name.trim()))
                        }
                        onClick={() =>
                          popup.startsWith("태그")
                            ? changeTag(popup.slice(6), name.trim())
                            : books(
                                b
                                  ? { ...b, name: name.trim() }
                                  : {
                                      id: crypto.randomUUID(),
                                      name: name.trim(),
                                      role: "Owner",
                                      members: [],
                                      shared,
                                    },
                              )
                        }
                      >
                        저장
                      </button>
                    </>
                  )}
                </Modal>
              )
            )}
          </>
        )}
      </main>
    </div>
  );
  function changeTag(old: string, next: string) {
    const replace = (tags: string[]) =>
      tags.map((t) => (t === old ? next : t)).filter(Boolean);
    commit({
      ...data,
      tags: old ? replace(data.tags) : [...data.tags, next],
      notes: Object.fromEntries(
        Object.entries(data.notes).map(([k, v]) => [
          k,
          { ...v, tags: replace(v.tags) },
        ]),
      ),
    });
  }
}

function Navigation({
  admin,
  current,
  dark,
  toggle,
  logout,
}: {
  admin: boolean;
  current: string;
  dark: boolean;
  toggle: () => void;
  logout: () => void;
}) {
  return (
    <aside>
      <strong>SinVocab</strong>
      <nav>
        {Object.entries(titles)
          .filter(([k]) => k !== "admin" || admin)
          .map(([k, t]) => (
            <a
              key={k}
              href={"#" + k}
              aria-current={current === k ? "page" : undefined}
            >
              {t}
            </a>
          ))}
      </nav>
      <div className="tools">
        <button onClick={toggle}>{dark ? "라이트" : "다크"} 모드</button>
        <button onClick={logout}>로그아웃</button>
      </div>
    </aside>
  );
}

function Home({ data }: { data: Data }) {
  return (
    <>
      {!data.books.length && <p>첫 단어장을 만들어 보세요.</p>}
      {[false, true].map((s) => (
        <section key={String(s)}>
          <h2>{s ? "공동" : "개인"} 단어장</h2>
          {data.books
            .filter((x) => x.shared === s)
            .map((x) => (
              <a className="deck" key={x.id} href={"#list/" + x.id}>
                <span
                  className={s ? "book shared" : "book"}
                  aria-hidden="true"
                />
                <strong>{x.name}</strong>
                <small>
                  {s && x.role + " · "}
                  {data.words.filter((y) => y.books.includes(x.id)).length}개
                </small>{" "}
                ›
              </a>
            ))}
        </section>
      ))}
    </>
  );
}

function Members({ b, books }: { b: Book; books: (b: Book) => void }) {
  const [role, assign] = useState("Viewer"),
    [name, type] = useState("");
  return (
    <>
      <p>나 · Owner</p>
      {b.members.map((m, i) => (
        <section key={m.name}>
          {m.name} · {m.pending ? "초대 대기" : "참여"}{" "}
          <Select
            label={m.name + " 역할"}
            options={["Editor", "Viewer"]}
            value={m.role}
            set={(r) =>
              books({
                ...b,
                members: b.members.map((a, j) =>
                  i === j ? { ...a, role: r as Role } : a,
                ),
              })
            }
          />
          <button
            onClick={() => {
              if (confirm("권한을 철회할까요?"))
                books({
                  ...b,
                  members: b.members.filter((a) => a !== m),
                });
            }}
          >
            철회
          </button>
        </section>
      ))}
      <Field label="모의 승인 회원 별칭" value={name} set={type} />
      <Select
        label="초대 역할"
        options={["Editor", "Viewer"]}
        value={role}
        set={assign}
      />
      <button
        disabled={!name.trim() || b.members.some((m) => m.name === name.trim())}
        onClick={() =>
          books({
            ...b,
            members: [
              ...b.members,
              {
                name: name.trim(),
                pending: true,
                role: role as Role,
              },
            ],
          })
        }
      >
        초대
      </button>
    </>
  );
}
