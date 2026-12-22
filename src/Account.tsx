import { UsagePanel } from "./UsagePanel";
import { useState } from "react";
import type { Session } from "./firebase";
export function Account({
  account,
  en,
}: {
  account: NonNullable<Session["account"]>;
  en: boolean;
}) {
  const { user } = account;
  const t = (a: string, b: string) => (en ? b : a);
  const [name, set] = useState(user.displayName || t("학습자", "Learner"));
  const [broken, fail] = useState(false);
  const [busy, wait] = useState(false);
  const [message, notify] = useState("");
  const photo = user.providerData.find(
    (x) => x.providerId === "google.com",
  )?.photoURL;
  const valid = /^[^\p{Cc}\p{Cf}]{1,32}$/u.test(name.trim());
  const date = (s?: string) =>
    s ? new Date(s).toLocaleString(en ? "en" : "ko") : "—";
  return (
    <section
      style={{ maxWidth: "34rem", margin: "auto", overflowWrap: "anywhere" }}
    >
      <h1>{t("계정", "Account")}</h1>
      {photo &&
      !broken &&
      /^https:\/\/([\w-]+\.)*googleusercontent\.com\//.test(photo) ? (
        <img
          src={photo}
          width="80"
          height="80"
          style={{ borderRadius: "50%", objectFit: "cover" }}
          referrerPolicy="no-referrer"
          alt=""
          onError={() => fail(true)}
        />
      ) : (
        <span aria-hidden style={{ fontSize: "3rem" }}>
          👤
        </span>
      )}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!valid || busy) return;
          wait(true);
          try {
            await account.save(name.trim());
            set(name.trim());
            notify(t("저장했습니다.", "Saved."));
          } catch {
            notify(t("저장 실패 · 다시 시도하세요.", "Save failed. Retry."));
          } finally {
            wait(false);
          }
        }}
      >
        <label>
          {t("닉네임", "Nickname")}
          <input
            disabled={busy}
            value={name}
            maxLength={32}
            onChange={(e) => {
              set(e.target.value);
              notify("");
            }}
          />
        </label>
        <button disabled={!valid || busy}>
          {busy ? "…" : t("저장", "Save")}
        </button>
        <p role="status">
          {valid ? message : t("닉네임을 확인하세요.", "Check nickname.")}
        </p>
      </form>
      <dl>
        <dt>{t("이메일", "Email")}</dt>
        <dd>{user.email ?? "—"}</dd>
        <dt>{t("로그인 방식", "Sign-in providers")}</dt>
        <dd>
          {user.providerData
            .map((x) =>
              x.providerId === "google.com"
                ? "Google"
                : x.providerId === "password"
                  ? t("이메일", "Email")
                  : x.providerId,
            )
            .join(", ") || "—"}
        </dd>
        <dt>{t("계정 생성일", "Created")}</dt>
        <dd>{date(user.metadata.creationTime)}</dd>
        <dt>{t("최근 로그인", "Last sign-in")}</dt>
        <dd>{date(user.metadata.lastSignInTime)}</dd>
      </dl>
      {account.usage && <UsagePanel load={account.usage} en={en} />}
      <a href="#home">{t("돌아가기", "Home")}</a>
    </section>
  );
}
