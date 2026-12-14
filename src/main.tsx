import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { config } from "./config";
import "./style.css";
function Recovery() {
  return (
    <main role="alert">
      앱을 열 수 없습니다.{" "}
      <button onClick={() => location.reload()}>다시 시도 / Retry</button>
    </main>
  );
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <Recovery /> : this.props.children;
  }
}
async function start() {
  let settings;
  try {
    settings = config(import.meta.env.PROD, import.meta.env.MODE, {
      VITE_APP_MODE: import.meta.env.VITE_APP_MODE,
      VITE_PROJECT_ID: import.meta.env.VITE_PROJECT_ID,
      VITE_APP_ID: import.meta.env.VITE_APP_ID,
      VITE_WEB_KEY: import.meta.env.VITE_WEB_KEY,
      VITE_AUTH_DOMAIN: import.meta.env.VITE_AUTH_DOMAIN,
    });
  } catch {
    return (
      <>
        <App />
        <div role="alert" className="login">
          Firebase 설정을 확인하세요. 로그인은 비활성화되어 있습니다.
        </div>
      </>
    );
  }
  document.title = "SinVocab";
  if (import.meta.env.DEV && !settings) {
    const { Prototype } = await import("./Prototype");
    return <Prototype />;
  }
  if (!settings) return <Recovery />;
  const { Foundation } = await import("./Foundation");
  return <Foundation settings={settings} />;
}
if (import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker
    .register("/sw.js", { updateViaCache: "none" })
    .then((reg) => {
      const notify = () => {
        if (
          !navigator.serviceWorker.controller ||
          document.getElementById("update-notice")
        )
          return;
        const note = document.createElement("p");
        note.id = "update-notice";
        note.setAttribute("role", "status");
        note.textContent =
          document.documentElement.lang === "en"
            ? "Update ready. Save changes and close all app tabs to update."
            : "새 버전이 있습니다. 작업을 저장하고 모든 앱 탭을 닫은 뒤 다시 여세요.";
        document.body.append(note);
      };
      if (reg.waiting) notify();
      reg.addEventListener("updatefound", () => {
        const worker = reg.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed") notify();
        });
      });
    })
    .catch(() => {});
const root = createRoot(document.getElementById("root")!);
start()
  .then((view) => root.render(<Boundary>{view}</Boundary>))
  .catch(() => root.render(<Recovery />));
