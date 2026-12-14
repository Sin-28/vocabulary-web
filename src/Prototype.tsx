import { Brand, Icon } from "./ui";
import { useState } from "react";
import { memory } from "./mock";
import { Workspace } from "./Workspace";
export function Prototype() {
  const [api] = useState(() => {
    const n = Number(new URLSearchParams(location.search).get("demoSize"));
    return memory([1000, 10000, 20000, 50000, 100000].includes(n) ? n : 3);
  });
  const [en, language] = useState(false);
  const [dark, theme] = useState(false);
  return (
    <div lang={en ? "en" : "ko"} className={"app" + (dark ? " dark" : "")}>
      <main className="workspace">
        <header>
          <Brand demo />
          <button onClick={() => language(!en)}>
            {en ? "한국어" : "English"}
          </button>
          <button
            className="theme"
            title={en ? "Toggle theme" : "테마 변경"}
            onClick={() => theme(!dark)}
          >
            <Icon name={dark ? "sun" : "moon"} />
            <span className="theme-label">
              {en ? "Toggle theme" : "테마 변경"}
            </span>
          </button>
        </header>
        <Workspace api={api} en={en} />
      </main>
    </div>
  );
}
