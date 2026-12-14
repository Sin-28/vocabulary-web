import { useEffect, useState } from "react";
import type { Deck } from "./domain";
import type { Sharing, Person, Invite, Decision } from "./sharing";
function useOperation(en: boolean) {
  const [busy, wait] = useState(false);
  const [message, report] = useState("");
  const t = (a: string, b: string) => (en ? b : a);
  const fail = () =>
    report(
      t(
        "변경할 수 없습니다. 권한과 최신 상태를 확인하세요.",
        "Unavailable. Check permissions and refresh.",
      ),
    );
  async function run(task: () => Promise<void>) {
    if (busy) return;
    wait(true);
    report("");
    try {
      await task();
      report(t("완료했습니다.", "Done."));
    } catch {
      fail();
    } finally {
      wait(false);
    }
  }
  return { busy, message, t, run, fail };
}
type Props = { api: Sharing; en: boolean };
export function Administration({ api, en }: Props) {
  const [people, set] = useState<Person[]>([]);
  const { busy, t, message, run } = useOperation(en);
  const refresh = async () => set(await api.people());
  const labels: Record<Decision | "pending", string> = {
    pending: t("승인 대기", "Pending"),
    approved: t("승인", "Approve"),
    rejected: t("거절", "Reject"),
    suspended: t("정지", "Suspend"),
    revoked: t("철회", "Revoke"),
  };
  return (
    <>
      <a href="#home">{t("전체 단어", "All words")}</a>
      <fieldset disabled={busy}>
        <button onClick={() => void run(refresh)}>
          {t("승인 요청 조회", "Load requests")}
        </button>
        {people
          .filter((p) => p.uid !== api.uid)
          .map((person) => (
            <article key={person.uid}>
              <p>
                {person.email ?? person.uid} · {labels[person.state]}
              </p>
              {(["approved", "rejected", "suspended", "revoked"] as const)
                .filter((state) => state !== person.state)
                .map((state) => (
                  <button
                    key={state}
                    onClick={() => {
                      if (
                        window.confirm(
                          (person.email ?? person.uid) +
                            " · " +
                            labels[state] +
                            "?",
                        )
                      )
                        void run(async () => {
                          await api.decide(person, state);
                          await refresh();
                        });
                    }}
                  >
                    {labels[state]}
                  </button>
                ))}
            </article>
          ))}
      </fieldset>
      <p aria-live="polite">{message}</p>
    </>
  );
}
export function Community({ api, en, book }: Props & { book?: Deck }) {
  const owner = book?.owner === api.uid;
  const [rows, set] = useState<Invite[]>([]);
  const [address, change] = useState("");
  const [role, choose] = useState<Invite["role"]>("Viewer");
  const { busy, t, message, run } = useOperation(en);
  const [error, fail] = useState(false);
  useEffect(() => {
    if (book && !owner) return;
    return api.invitations(book?.id ?? "", set, () => {
      set([]);
      fail(true);
    });
  }, [api, owner, book?.id]);
  const label = (r: Invite["role"]) =>
    r === "Editor" ? t("편집자", "Editor") : t("열람자", "Viewer");
  if (!book && !rows.length && !error && !message) return null;
  return (
    <details className="community">
      <summary>
        {book
          ? t("공동 단어장 관리", "Manage sharing")
          : t("받은 초대", "Invitations")}{" "}
        {rows.length || ""}
      </summary>
      <fieldset disabled={busy}>
        {book && owner && (
          <>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void run(async () => {
                  await api.invite(book, address, role);
                  change("");
                });
              }}
            >
              <label>
                {t("초대할 Google 이메일", "Google email to invite")}
                <input
                  type="email"
                  required
                  value={address}
                  onChange={(e) => change(e.target.value)}
                />
              </label>
              <p>
                {t(
                  "이메일을 발송하지 않습니다. 상대가 로그인 후 초대를 수락합니다.",
                  "No email is sent. The recipient accepts after signing in.",
                )}
              </p>
              <label>
                {t("역할", "Role")}
                <select
                  value={role}
                  onChange={(e) =>
                    choose(e.target.value === "Editor" ? "Editor" : "Viewer")
                  }
                >
                  <option value="Viewer">{label("Viewer")}</option>
                  <option value="Editor">{label("Editor")}</option>
                </select>
              </label>
              <button>{t("초대", "Invite")}</button>
            </form>
            {book.readers
              .filter((x) => x !== api.uid)
              .map((member) => {
                const editor = book.editors.includes(member);
                const next = editor ? "Viewer" : "Editor";
                return (
                  <article key={member}>
                    <p>
                      {member} · {label(editor ? "Editor" : "Viewer")}
                    </p>
                    <button
                      onClick={() =>
                        void run(() => api.member(book, member, next))
                      }
                    >
                      {label(next)} {t("전환", "role")}
                    </button>
                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            member + " · " + t("제외할까요?", "Remove?"),
                          )
                        )
                          void run(() => api.member(book, member, "remove"));
                      }}
                    >
                      {t("구성원 제외", "Remove member")}
                    </button>
                  </article>
                );
              })}
          </>
        )}
        {book && !owner && (
          <button
            onClick={() => {
              if (window.confirm(book.name + " · " + t("나갈까요?", "Leave?")))
                void run(() => api.member(book, api.uid, "remove"));
            }}
          >
            {t("단어장 나가기", "Leave deck")}
          </button>
        )}
        {rows.map((row) => (
          <article key={row.deck + ":" + row.email}>
            <p>
              {owner ? row.email : row.name} · {label(row.role)}
            </p>
            {!owner && (
              <button onClick={() => void run(() => api.respond(row, true))}>
                {t("수락", "Accept")}
              </button>
            )}
            <button onClick={() => void run(() => api.respond(row, false))}>
              {owner
                ? t("초대 취소", "Cancel invitation")
                : t("거절", "Decline")}
            </button>
          </article>
        ))}
      </fieldset>
      <p aria-live="polite">
        {error
          ? t("초대를 불러올 수 없습니다.", "Invitations unavailable.")
          : message}
      </p>
    </details>
  );
}
