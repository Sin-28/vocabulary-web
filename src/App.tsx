import { phaseLabel } from "./status";
export function App() {
  return (
    <main>
      <p>{phaseLabel(0)} · 개발 기반</p>
      <h1>Vocabulary Web</h1>
      <p role="status">개발 화면이 정상적으로 실행되었습니다.</p>
    </main>
  );
}
