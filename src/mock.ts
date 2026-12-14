import {
  sense,
  type Book,
  type Data,
  type Provider,
  type Repository,
  type Word,
} from "./domain";
export const accounts = [
  "일반 사용자",
  "첫 사용자",
  "서비스 관리자",
  "승인 대기",
  "승인 거부",
  "승인 철회",
  "인증 만료",
];
export const days = 7;
export const delay = () => new Promise<void>((r) => setTimeout(r, 450));
export const authenticate = async (user: string) => {
  await delay();
  return accounts.slice(0, 3).includes(user);
};
const books: Book[] = [
  "일상의 영어",
  "읽고 쓰는 표현",
  "과학과 기술",
  "원서 읽기 모임",
  "영어 회화 스터디",
  "함께 읽는 긴 영어 기사와 시사 표현 모음집",
].map((name, i) => ({
  name,
  id: String(i + 1),
  shared: i > 2,
  role: i === 4 ? "Editor" : i === 5 ? "Viewer" : "Owner",
  members:
    i === 3 ? [{ name: "모의 회원 A", role: "Editor", pending: false }] : [],
}));
function word(
  id: string,
  term: string,
  ipa: string,
  ...senses: Word["senses"]
): Word {
  return {
    id: encodeURIComponent(term + ipa),
    books: id.split(""),
    term,
    ipa,
    senses,
    source: "",
  };
}
const words = [
  word(
    "12",
    "apple",
    "/ˈæp.əl/",
    sense(
      "사과",
      "명사",
      "She sliced an apple for lunch.",
      "그녀는 점심으로 먹을 사과를 썰었다.",
    ),
  ),
  word("1", "equipment", "/ˈekwɪpmənt/", sense("장비, 장비 일체", "명사")),
  word(
    "12",
    "subtle",
    "/ˈsʌtəl/",
    sense("미묘한", "형용사"),
    sense("섬세한", "형용사"),
  ),
  word(
    "1",
    "lead",
    "/liːd/",
    sense(
      "이끌다",
      "동사",
      "Small steps lead to lasting change.",
      "작은 발걸음이 지속적인 변화를 이끈다.",
    ),
    sense("선두", "명사"),
  ),
  word("1", "lead", "/led/", sense("납", "명사")),
  word(
    "3",
    "kinematics",
    "/ˌkɪnəˈmætɪks/",
    sense(
      "물체에 작용하는 힘을 고려하지 않고 위치와 속도, 가속도 등의 변화를 연구하는 역학의 한 분야인 운동학",
      "명사",
    ),
  ),
  word(
    "3",
    "electroencephalography",
    "",
    sense(
      "뇌파 검사법",
      "명사",
      "During the extended observation period the team used electroencephalography to study changes in electrical activity across different stages of sleep.",
    ),
  ),
  word("1", "break the ice", "", sense("어색한 분위기를 풀다", "숙어")),
  word("1", "come across", "", sense("우연히 마주치다", "구동사")),
  word("4", "chapter", "", sense("장", "명사")),
  word("5", "get along", "", sense("잘 지내다")),
  word("6", "outlook", "", sense("전망")),
];
export function memory(): Repository {
  const cache = new Map<string, Data>();
  return {
    load(user) {
      const normal = user === accounts[0];
      return (
        cache.get(user) ??
        structuredClone({
          books: normal ? books : [],
          words: normal ? words : [],
          tags: normal ? ["회화", "복습"] : [],
          notes: normal
            ? { [words[0]!.id]: { memo: "", star: true, tags: ["복습"] } }
            : {},
          accounts: { "모의 회원 B": "대기", "모의 회원 C": "승인" },
        })
      );
    },
    save(user, data) {
      cache.set(user, data);
    },
  };
}
export const modes = [
  "정상",
  "뜻만",
  "IPA 없음",
  "품사 없음",
  "예문 없음",
  "번역 없음",
  "일부 실패",
  "전체 실패",
  "시간 초과",
  "출처 불명",
  "중복 후보",
  "연결 불확실",
];
export const dictionary: Provider = {
  async lookup(term, mode) {
    await delay();
    let items = words.filter((w) => w.term === term.toLowerCase().trim());
    if (["전체 실패", "시간 초과", "출처 불명"].includes(mode)) items = [];
    return {
      message:
        mode +
        " · " +
        (items.length
          ? (mode === "일부 실패" ? "번역 공급원 실패 · " : "") +
            "합성 후보를 검토하세요"
          : "사용 가능한 뜻이 없습니다. 직접 입력하거나 다시 조회하세요."),
      items: items.map((w) => ({
        ...w,
        ipa: ["뜻만", "IPA 없음"].includes(mode) ? "" : w.ipa,
        senses:
          mode === "뜻만"
            ? w.senses.map((s) => sense(s.meaning))
            : mode === "중복 후보"
              ? [...w.senses, w.senses[0]!]
              : w.senses.map((s) => ({
                  ...s,
                  pos: mode === "품사 없음" ? "" : s.pos,
                  example: mode === "예문 없음" ? "" : s.example,
                  translation: ["번역 없음", "예문 없음", "일부 실패"].includes(
                    mode,
                  )
                    ? ""
                    : s.translation,
                })),
      })),
    };
  },
};

export function previewReader(
  records: Map<string, unknown>,
): import("./model").Reader {
  return {
    async read(at) {
      const { decode } = await import("./model");
      const value = records.get(JSON.stringify(at));
      return value === undefined ? null : decode(at.kind, value);
    },
  };
}
