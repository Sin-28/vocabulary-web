import type { RecordOf } from "./model";
export type Role = "Owner" | "Editor" | "Viewer";
export type Deck = RecordOf<"decks"> & { id: string };
export type Word = RecordOf<"words"> & { id: string };
export type Draft = Pick<Word, "term" | "senses">;
export type Action =
  | { type: "deck"; old?: Deck; name: string; description: string; id: string }
  | { type: "drop"; old: Deck }
  | { type: "save"; old?: Word; data: Draft; deck: string; id: string }
  | { type: "move" | "copy"; old: Word; deck: string; id: string }
  | { type: "remove"; old: Word };
export type SortedPage = { rows: Word[]; next: () => Promise<SortedPage> };
export interface Library {
  initial?: string;
  sorted(
    deck: string,
    sort: import("./search").Sort,
    size: number,
  ): Promise<SortedPage>;
  uid: string;
  watch(next: (decks: Deck[]) => void, error: (e: unknown) => void): () => void;
  page(
    deck: string,
    after?: string,
    normalized?: string,
    size?: number,
  ): Promise<Word[]>;
  commit(action: Action): Promise<void>;
}
