import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const url = "http://127.0.0.1:5175/";
function actions(p: Page) {
  const click = (name: string) =>
    p.getByRole("button", { name, exact: true }).click();
  const link = (name: string) =>
    p
      .getByRole("link", { name: new RegExp(name) })
      .first()
      .click();
  const snap = (name: string) =>
    p.screenshot({
      path: "test-results/review/" + name + ".png",
      fullPage: true,
    });
  const login = async () => {
    await p.goto(url);
    await click("Google 로그인 모의 실행");
    await expect(p.locator("aside")).toBeVisible();
  };
  return { click, link, snap, login };
}
async function axe(page: Page) {
  expect(
    (await new AxeBuilder({ page }).analyze()).violations.map((v) => [
      v.id,
      v.nodes.map((n) => n.target),
    ]),
  ).toEqual([]);
}
test("R01 C01 W01 W03 D01 D02 manual, candidates and recovery", async ({
  page: p,
}) => {
  const { click, login, link, snap } = actions(p);
  await login();
  await snap("home");
  await click("＋ 단어장 생성");
  await p.getByLabel("이름").fill("새 단어장");
  await click("저장");
  await link("새 단어장");
  await click("＋ 단어 추가");
  await snap("form");
  await click("저장");
  await expect(p.getByRole("alert")).toContainText("한국어");
  const input = p.getByLabel(/영어 단어 또는 표현/);
  await input.fill("lead");
  await expect(p.getByText(/중복 ·/).first()).toBeVisible();
  for (const mode of ["전체 실패", "일부 실패"]) {
    await p.getByLabel("조회 상황").selectOption(mode);
    await input.press("Enter");
    await expect(p.getByRole("dialog").getByRole("status")).toContainText(mode);
  }
  await snap("dictionary");
  await p.locator(".candidate").first().click();
  await click("＋ 의미 추가");
  await p
    .getByLabel(/한국어 뜻/)
    .last()
    .fill("인도하다");
  await snap("multiple");
  await p.getByLabel(/모의 저장/).check();
  await click("저장");
  await expect(p.getByRole("alert")).toContainText("저장 실패");
  p.on("dialog", (d) => d.accept());
  await click("저장");
  await link("lead");
  await expect(p.getByText("인도하다")).toBeVisible();
  await click("단어 수정");
  await p
    .getByLabel(/한국어 뜻/)
    .first()
    .fill("안내하다");
  await click("저장");
  await expect(p.getByText("안내하다")).toBeVisible();
  await click("단어 삭제");
  await expect(p.getByText("등록된 단어가 없습니다.")).toBeVisible();
  await click("＋ 단어 추가");
  await input.fill("sample");
  await p.getByLabel(/한국어 뜻/).fill("표본");
  await click("저장");
  await expect(p.getByText("표본")).toBeVisible();
});
test("W05 C03 O01 search, roles and access", async ({ page: p }) => {
  const { click, login, link, snap } = actions(p);
  await login();
  await link("전체 검색");
  await p.getByLabel("검색어").fill("APP");
  await p.getByLabel("태그 필터").selectOption("복습");
  await click("★ 즐겨찾기");
  await expect(p.locator("article")).toHaveCount(1);
  await snap("search");
  await link("읽고 쓰는 표현");
  await click("apple 즐겨찾기");
  await expect(p.getByLabel("apple 즐겨찾기")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await p.getByLabel("정렬").selectOption("이름 역순");
  await expect(p.locator("article strong").first()).toHaveText("subtle");
  await link("단어장");
  await expect(
    p.getByRole("heading", { name: "단어장", exact: true }),
  ).toBeVisible();
  await link("원서");
  await click("구성원");
  await snap("group");
  await p.keyboard.press("Escape");
  await link("단어장");
  await expect(
    p.getByRole("heading", { name: "단어장", exact: true }),
  ).toBeVisible();
  await link("회화 스터디");
  await expect(p.getByText("＋ 단어 추가")).toBeVisible();
  await expect(p.getByText("구성원")).toHaveCount(0);
  await link("단어장");
  await expect(
    p.getByRole("heading", { name: "단어장", exact: true }),
  ).toBeVisible();
  await link("함께 읽는");
  await expect(p.getByText("＋ 단어 추가")).toHaveCount(0);
  await link("단어장");
  await expect(
    p.getByRole("heading", { name: "단어장", exact: true }),
  ).toBeVisible();
  await link("일상의");
  await expect(p.getByLabel("검색어")).toBeVisible();
  await click("오프라인 전환");
  await snap("offline");
  await expect(p.getByText("＋ 단어 추가")).toHaveCount(0);
  await p.getByLabel("검색어").fill("선두");
  await expect(p.locator("article")).toHaveCount(1);
  await click("오프라인 · 온라인 복귀");
  await expect(p.getByText("＋ 단어 추가")).toBeVisible();
});
for (const [width, height] of [
  [320, 568],
  [375, 812],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
] as const)
  test("R03 responsive " + width, async ({ page: p }) => {
    const { click, login, link, snap } = actions(p);
    await p.setViewportSize({ width, height });
    await login();
    async function fit(name: string) {
      expect(
        await p.evaluate(() =>
          [
            document.documentElement,
            ...document.querySelectorAll("dialog"),
          ].every((e) => e.scrollWidth <= e.clientWidth + 1),
        ),
        name,
      ).toBe(true);
      if (width === 390 || width === 1280) await snap(width + "-" + name);
    }
    for (const theme of ["light", "dark"]) {
      await fit(theme);
      if (width === 390 || width === 1280) await axe(p);
      await link("일상의");
      await expect(p.getByLabel("검색어")).toBeVisible();
      await fit(theme + "list");
      await p.getByLabel("태그 필터").selectOption("복습");
      await expect(p.locator("article")).toHaveCount(1);
      await click("초기화");
      await p.getByLabel("검색어").fill("lea");
      await p.getByLabel("정렬").selectOption("최신순");
      await link("이끌다");
      await expect(p.getByRole("heading", { name: "lead" })).toBeVisible();
      await fit(theme + "detail");
      await link("일상의");
      await expect(p.getByLabel("검색어")).toBeVisible();
      await click("＋ 단어 추가");
      await p.getByLabel(/영어 단어 또는 표현/).fill("electroencephalography");
      await p.keyboard.press("Shift+Tab");
      await expect(p.getByRole("button", { name: "취소" })).toBeFocused();
      await p.keyboard.press("Tab");
      await expect(p.getByLabel(/영어 단어 또는 표현/)).toBeFocused();
      await fit(theme + "add");
      if (width === 390 || width === 1280) await axe(p);
      p.once("dialog", (d) => d.accept());
      await p.keyboard.press("Escape");
      await link("단어장");
      await expect(
        p.getByRole("heading", { name: "단어장", exact: true }),
      ).toBeVisible();
      await link("과학");
      await expect(
        p.getByRole("heading", { name: "과학과 기술" }),
      ).toBeVisible();
      await fit(theme + "long");
      await link("kinematics");
      await expect(
        p.getByRole("heading", { name: /물체에 작용/ }),
      ).toBeVisible();
      await fit(theme + "korean");
      await link("과학");
      await link("electro");
      await expect(
        p.getByRole("heading", { name: "electroencephalography" }),
      ).toBeVisible();
      await fit(theme + "example");
      await link("단어장");
      await expect(
        p.getByRole("heading", { name: "단어장", exact: true }),
      ).toBeVisible();
      if (theme === "light") await click("다크 모드");
    }
  });
test("W04 W05 C03 references, independent copy, tag and invitation", async ({
  page: p,
}) => {
  const { click, login, link } = actions(p);
  await login();
  p.on("dialog", (d) => d.accept());
  await link("태그 관리");
  await click("태그 생성");
  await p.getByLabel("이름").fill("과제");
  await click("저장");
  await p.getByText("#과제").getByText("수정").click();
  await p.getByLabel("이름").fill("과제물");
  await click("저장");
  await link("단어장");
  await link("일상의");
  await link("apple");
  await click("단어 수정");
  await p.getByLabel("#과제물").check();
  await p.getByLabel("개인 메모").fill("비공개 기록");
  await click("저장");
  await click("이동 및 참조");
  await p.getByLabel("대상").selectOption("3");
  await click("참조 추가");
  await expect(p.locator("article strong").getByText("apple")).toBeVisible();
  await link("apple");
  await click("참조 해제");
  await expect(p.getByText("apple")).toHaveCount(0);
  await link("단어장");
  await link("일상의");
  await link("apple");
  await click("이동 및 참조");
  await p.getByLabel("대상").selectOption("4");
  await expect(p.getByRole("dialog")).not.toContainText("비공개 기록");
  await click("독립 복사");
  await link("단어장");
  await link("원서");
  await link("apple");
  await expect(p.locator("main")).not.toContainText("비공개 기록");
  await link("원서");
  await click("구성원");
  await p.getByLabel("모의 승인 회원 별칭").fill("합성 회원");
  await click("초대");
  await click("구성원");
  await expect(p.getByText(/초대 대기/)).toBeVisible();
  await p.getByLabel("합성 회원 역할").selectOption("Editor");
  await click("구성원");
  await expect(p.getByLabel("합성 회원 역할")).toHaveValue("Editor");
  await p.getByRole("button", { name: "철회" }).last().click();
  await click("구성원");
  await expect(p.getByLabel("합성 회원 역할")).toHaveCount(0);
});
test("R01 R04 O01 denied, admin and shared device", async ({ page: p }) => {
  const { click, link } = actions(p);
  await p.goto(url + "#admin");
  await p.getByLabel("모의 계정").selectOption("승인 대기");
  await click("Google 로그인 모의 실행");
  await expect(p.getByRole("status")).toContainText("승인 대기");
  await p.getByLabel("모의 계정").selectOption("일반 사용자");
  await click("Google 로그인 모의 실행");
  await expect(p.getByText(/접근할 수 없습니다/)).toBeVisible();
  await click("로그아웃");
  await p.getByLabel("모의 계정").selectOption("서비스 관리자");
  await click("Google 로그인 모의 실행");
  await link("서비스 관리자");
  await p.getByRole("button", { name: "승인", exact: true }).first().click();
  await expect(p.getByText(/모의 회원 B · 승인/)).toBeVisible();
  await link("설정");
  await click("신뢰 기기 · 전환");
  await click("오프라인 전환");
  await expect(p.getByText(/저장된 데이터에 접근/)).toBeVisible();
});
test("R03 W04 keyboard, reuse, move and text enlargement", async ({
  page: p,
}) => {
  const { click, link, login } = actions(p);
  await login();
  await p.setViewportSize({ width: 375, height: 812 });
  await p.evaluate(() => (document.documentElement.style.fontSize = "200%"));
  await link("과학");
  await click("＋ 단어 추가");
  const term = p.getByLabel(/영어 단어 또는 표현/);
  await expect(term).toBeFocused();
  await term.fill("apple");
  expect(
    await p.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  p.on("dialog", (d) => d.accept());
  await click("기존 단어 재사용");
  await link("apple");
  await click("이동 및 참조");
  await p.getByLabel("대상").selectOption("1");
  await click("이동");
  await expect(p.getByRole("heading", { name: "일상의 영어" })).toBeVisible();
  await link("단어장");
  await link("과학");
  await expect(p.getByRole("heading", { name: "과학과 기술" })).toBeVisible();
  await expect(p.getByText("apple")).toHaveCount(0);
});
