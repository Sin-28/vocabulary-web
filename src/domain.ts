export type Role = "Owner" | "Editor" | "Viewer";
export type Member = { name: string; role: Role; pending: boolean };
export type Book = {
  id: string;
  name: string;
  shared: boolean;
  role: Role;
  members: Member[];
};
export type Sense = {
  meaning: string;
  pos: string;
  example: string;
  translation: string;
};
export type Word = {
  id: string;
  books: string[];
  term: string;
  ipa: string;
  senses: Sense[];
  source: string;
};
export type Note = { tags: string[]; memo: string; star: boolean };
export type Data = {
  books: Book[];
  words: Word[];
  notes: Record<string, Note>;
  tags: string[];
  accounts: Record<string, string>;
};
export interface Repository {
  load(user: string): Data;
  save(user: string, data: Data): void;
}
export interface Provider {
  lookup(
    term: string,
    mode: string,
  ): Promise<{ message: string; items: Word[] }>;
}
export const emptyNote = (): Note => ({ tags: [], memo: "", star: false });
export const sense = (
  meaning = "",
  pos = "",
  example = "",
  translation = "",
): Sense => ({ meaning, pos, example, translation });
export const scope = (b: Book) => (b.shared ? b.id : "personal");
export function transfer(w: Word, a: Book, b: Book, move: boolean) {
  if (
    a.role === "Viewer" ||
    b.role === "Viewer" ||
    !w.books.includes(a.id) ||
    a.id === b.id
  )
    throw Error("권한 또는 대상 확인");
  if (move && scope(a) !== scope(b))
    throw Error("영역 간에는 독립 복사만 허용합니다");
  const books = w.books.filter((x) => !move || x !== a.id);
  if (scope(a) === scope(b))
    return [{ ...w, books: [...new Set([...books, b.id])] }];
  return [
    ...(books.length ? [{ ...w, books }] : []),
    { ...structuredClone(w), books: [b.id], id: crypto.randomUUID() },
  ];
}
export function search(
  data: Data,
  q: string,
  book: string,
  tag: string,
  star: boolean,
  order: string,
) {
  const rows = data.words.filter(
    (w) =>
      w.books.some(
        (id) => data.books.some((b) => b.id === id) && (!book || book === id),
      ) &&
      (!tag || data.notes[w.id]?.tags.includes(tag)) &&
      (!star || data.notes[w.id]?.star) &&
      [w.term, ...w.senses.map((s) => s.meaning)].some((t) =>
        t.toLowerCase().includes(q.trim().toLowerCase()),
      ),
  );
  if (order.startsWith("이름"))
    rows.sort((a, b) => a.term.localeCompare(b.term, "en"));
  return ["이름 역순", "최신순"].includes(order) ? rows.reverse() : rows;
}
