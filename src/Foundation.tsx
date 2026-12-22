import { Account } from "./Account";
import { Lookup } from "./LookupPanel";
import { Administration } from "./Community";
import { Brand, Icon } from "./ui";
import { Workspace, OfflineList } from "./Workspace";
import { useState, useEffect, useRef } from "react";
import { connect, type Session } from "./firebase";
import { permitted } from "./model";
import { translate, type Status } from "./messages";

function Remaining({ read, en }: { read: () => Promise<number>; en: boolean }) {
  const [percent, set] = useState<number | null | undefined>();
  useEffect(() => {
    let version = 0,
      last = 0;
    function update() {
      const current = ++version;
      last = Date.now();
      void Promise.resolve()
        .then(read)
        .then(
          (n) => {
            if (current === version) set(n);
          },
          () => {
            if (current === version) set(null);
          },
        );
    }
    function resume() {
      if (!document.hidden && Date.now() - last >= 60000) update();
    }
    update();
    window.addEventListener("sinvocab:usage", update);
    document.addEventListener("visibilitychange", resume);
    return () => {
      version++;
      window.removeEventListener("sinvocab:usage", update);
      document.removeEventListener("visibilitychange", resume);
    };
  }, [read]);
  const value =
    percent == null ? (percent === null ? "—" : "…") : percent + "%";
  const label = en ? "AI left" : "AI 잔여";
  return (
    <span
      className="ai-remaining"
      title={
        en
          ? "Estimated combined Gemini and Groq search allowance"
          : "Gemini와 Groq의 검색 가능 횟수를 합산한 추정 잔여율"
      }
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          opacity=".18"
        />
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          pathLength="100"
          strokeDasharray={String(percent ?? 0) + " 100"}
          transform="rotate(-90 12 12)"
        />
      </svg>
      {label} <b>{value}</b>
    </span>
  );
}
export function Foundation({
  settings,
}: {
  settings: Parameters<typeof connect>[0];
}) {
  const client = useRef<ReturnType<typeof connect> | null>(null);
  const [state, set] = useState<Session>({
    status: "initializing",
    signed: false,
  });
  const [route, navigate] = useState(
    location.hash.slice(1) || location.pathname.slice(1),
  );
  const [home, resetHome] = useState(0);
  const [english, language] = useState(false);
  const [remember, rememberTab] = useState(false);
  const [night, theme] = useState(false);
  useEffect(() => {
    const change = () =>
      navigate(location.hash.slice(1) || location.pathname.slice(1));
    window.addEventListener("hashchange", change);
    client.current = connect(settings, (s) => {
      if (s.signed) rememberTab(false);
      if (s.signed || s.status === "signedOut") {
        language(false);
        theme(false);
      }
      set(s);
    });
    return () => {
      client.current?.dispose();
      window.removeEventListener("hashchange", change);
    };
  }, [settings]);
  const { status, signed, profile, admin, connection } = state;
  const en = state.offline?.en ?? (profile ? profile.locale === "en" : english);
  const dark =
    state.offline?.dark ?? (profile ? profile.theme === "dark" : night);
  useEffect(() => {
    document.documentElement.lang = en ? "en" : "ko";
  }, [en]);
  const t = (key: Status) => translate(key, en);
  const allowed = permitted(
    status === "approved",
    !!admin,
    null,
    route,
    connection === "online",
  );
  const waiting = [
    "initializing",
    "signingOut",
    "authenticating",
    "sync",
    "unregistered",
  ].includes(status);
  return (
    <div lang={en ? "en" : "ko"} className={"app" + (dark ? " dark" : "")}>
      <main className={allowed || state.offline ? "workspace" : "login"}>
        <header>
          {allowed ? (
            <a
              className="home"
              title={t("home")}
              href="#home"
              onClick={() => resetHome((x) => x + 1)}
            >
              <Brand />
            </a>
          ) : (
            <Brand />
          )}
          <button
            disabled={waiting || !!state.offline}
            onClick={() =>
              profile ? client.current?.save(!en, dark) : language(!en)
            }
          >
            {en ? "한국어" : "English"}
          </button>
          <button
            className="theme"
            title={t("theme")}
            disabled={waiting || !!state.offline}
            onClick={() =>
              profile ? client.current?.save(en, !dark) : theme(!dark)
            }
          >
            <Icon name={dark ? "sun" : "moon"} />
            <span className="theme-label">{t("theme")}</span>
          </button>
          {!waiting && signed && (
            <details>
              <summary>{en ? "Account" : "계정"}</summary>
              {state.account && (
                <a
                  href="#account"
                  onClick={(e) =>
                    e.currentTarget.closest("details")?.removeAttribute("open")
                  }
                >
                  {en ? "Profile" : "프로필"}
                </a>
              )}
              <button onClick={() => client.current?.logout()}>
                {t("logout")}
              </button>
            </details>
          )}
        </header>
        <p className="session" role="status">
          <span>
            {t(status)}
            {connection && " · " + t(connection)}
          </span>
          {allowed && (route === "" || route === "home") && state.remaining && (
            <Remaining
              read={state.remaining}
              en={en}
              key={state.account?.user.uid}
            />
          )}
        </p>
        {state.offline ? (
          <OfflineList data={state.offline} />
        ) : allowed ? (
          <>
            {admin && (
              <nav>
                <a
                  aria-current={route === "admin" ? "page" : undefined}
                  href="#admin"
                >
                  {t("admin")}
                </a>
              </nav>
            )}
            {route === "account" && state.account ? (
              <Account
                account={state.account}
                en={en}
                key={state.account.user.uid}
              />
            ) : route === "admin" ? (
              <>
                <h1>{t("admin")}</h1>
                {state.sharing && (
                  <Administration
                    api={state.sharing}
                    en={en}
                    key={state.sharing.uid}
                  />
                )}
              </>
            ) : (
              state.library && (
                <Lookup.Provider value={state.lookup!}>
                  <Workspace
                    api={state.library}
                    sharing={state.sharing}
                    shelf={state.shelf}
                    dark={dark}
                    en={en}
                    key={state.library.uid + ":" + home}
                  />
                </Lookup.Provider>
              )
            )}
          </>
        ) : (
          status === "approved" && (
            <>
              <h1>{t("denied")}</h1>
              <a
                aria-current={route !== "admin" ? "page" : undefined}
                href="#home"
                onClick={() => resetHome((x) => x + 1)}
              >
                {t("home")}
              </a>
            </>
          )
        )}
        {!waiting && !signed && (
          <>
            <label className="session-option">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => rememberTab(e.target.checked)}
              />
              {en
                ? "Restore in this tab on a trusted device"
                : "신뢰 기기에서 이 탭의 로그인 유지"}
            </label>
            <button
              className="primary"
              disabled={status === "offline"}
              onClick={() => client.current?.login(remember)}
            >
              {t("login")}
            </button>
          </>
        )}
        {!waiting && !["approved", "pending", "signedOut"].includes(status) && (
          <button onClick={() => client.current?.reconnect()}>
            {t("retry")}
          </button>
        )}
      </main>
    </div>
  );
}
