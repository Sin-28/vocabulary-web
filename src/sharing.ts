import {
  getDocsFromServer,
  doc,
  collection,
  where,
  query,
  onSnapshot,
  limit,
  getDocFromServer,
  runTransaction,
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove,
  type Firestore,
} from "firebase/firestore";
import type { Deck } from "./domain.ts";
import { id, type RecordOf } from "./model.ts";
export type Decision = RecordOf<"approvals">["state"];
export type Invite = {
  email: string;
  deck: string;
  name: string;
  role: "Editor" | "Viewer";
};
export type Person = {
  uid: string;
  email?: string;
  state: Decision | "pending";
};
export function sharing(
  db: Firestore,
  uid: string,
  email: string,
  signal: AbortSignal,
) {
  function check() {
    signal.throwIfAborted();
    if (globalThis.navigator?.onLine === false) throw Error("offline");
  }
  function inviteRef(d: Invite) {
    if (!/^[^/@\s]+@[^/@\s]+$/.test(d.email) || d.email.length > 254)
      throw Error("invalid");
    return doc(db, "invites", id.parse(d.deck) + ":" + d.email);
  }
  const bump = () => ({ rev: increment(1), updatedAt: serverTimestamp() });
  return {
    uid,
    email,
    invitations(
      deck: string,
      receive: (rows: Invite[]) => void,
      fail: () => void,
    ) {
      check();
      if (!deck && !email) return () => {};
      const q = query(
        collection(db, "invites"),
        deck ? where("deck", "==", deck) : where("email", "==", email),
        limit(50),
      );
      const stop = onSnapshot(
        q,
        { includeMetadataChanges: true },
        (snap) => {
          if (signal.aborted) return;
          receive(
            snap.metadata.fromCache
              ? []
              : snap.docs.map((d) => d.data() as Invite),
          );
        },
        fail,
      );
      signal.addEventListener("abort", stop, { once: true });
      return () => {
        signal.removeEventListener("abort", stop);
        stop();
      };
    },
    async people() {
      check();

      const list = await getDocsFromServer(
        query(collection(db, "requests"), limit(50)),
      );
      const result = await Promise.all(
        list.docs.map(async (d) => {
          check();
          const approval = await getDocFromServer(doc(db, "approvals", d.id));
          return {
            uid: d.id,
            email: d.data().email,
            state: approval.data()?.state ?? "pending",
          } as Person;
        }),
      );
      check();
      return result;
    },
    async decide(person: Person, state: Decision) {
      check();
      await runTransaction(db, async (tx) => {
        const ref = doc(db, "approvals", id.parse(person.uid));
        const current = await tx.get(ref);
        check();
        if ((current.data()?.state ?? "pending") !== person.state)
          throw Error("conflict");
        tx.set(ref, { state, decidedAt: serverTimestamp() });
      });
    },
    async invite(book: Deck, address: string, role: Invite["role"]) {
      check();
      const data = {
        deck: book.id,
        name: book.name,
        email: address.trim().toLowerCase(),
        role,
      };
      await runTransaction(db, async (tx) => {
        check();
        tx.set(inviteRef(data), { ...data, createdAt: serverTimestamp() });
      });
    },
    async respond(d: Invite, accept: boolean) {
      check();
      await runTransaction(db, async (tx) => {
        const ref = inviteRef(d);
        const invite = (await tx.get(ref)).data();
        check();
        if (!invite || invite.role !== d.role || invite.name !== d.name)
          throw Error("conflict");
        if (accept)
          tx.update(doc(db, "decks", d.deck), {
            ...bump(),
            readers: arrayUnion(uid),
            ...(d.role === "Editor" ? { editors: arrayUnion(uid) } : {}),
          });
        tx.delete(ref);
      });
    },
    async member(book: Deck, member: string, role: Invite["role"] | "remove") {
      check();
      await runTransaction(db, async (tx) => {
        const ref = doc(db, "decks", book.id);
        const current = await tx.get(ref);
        check();
        if (current.data()?.rev !== book.rev || member === book.owner)
          throw Error("conflict");
        tx.update(ref, {
          ...bump(),
          editors: role === "Editor" ? arrayUnion(member) : arrayRemove(member),
          ...(role === "remove" ? { readers: arrayRemove(member) } : {}),
        });
      });
    },
  };
}
export type Sharing = ReturnType<typeof sharing>;
