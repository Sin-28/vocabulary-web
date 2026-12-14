import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initializeTestEnvironment,
  assertFails,
} from "@firebase/rules-unit-testing";
import {
  Timestamp,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  updateDoc,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";
import { repository, converter } from "../src/repository.ts";
test("R04 C03 W04 W05 contracts", async (t) => {
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8080");
  const env = await initializeTestEnvironment({
    projectId: "demo-vocabulary",
    firestore: { host: "127.0.0.1", port: 8080 },
  });
  t.after(() => env.cleanup());
  const stamp = Timestamp.now(),
    base = { rev: 1, createdAt: stamp, updatedAt: stamp, deleted: false };
  const seed = (data) =>
    env.withSecurityRulesDisabled(async (c) => {
      const db = c.firestore();
      for (const [key, value] of Object.entries(data))
        await setDoc(doc(db, key), value);
    });
  const word = "spaces/team/words/w",
    deck = "spaces/team/decks/d",
    note = "users/owner/spaces/team/notes/w";
  await seed({
    "approvals/owner": { state: "approved" },
    "approvals/editor": { state: "approved" },
    "approvals/viewer": { state: "approved" },
    "approvals/reject": { state: "rejected" },
    "approvals/admin": { state: "approved" },
    "admins/admin": { enabled: true },
    "spaces/team": { ...base, owner: "owner", shared: true, epoch: 1 },
    "spaces/private": { ...base, owner: "owner", shared: false, epoch: 1 },
    "spaces/private/members/editor": { role: "editor" },
    "spaces/team/members/editor": { role: "editor" },
    "spaces/team/members/viewer": { role: "viewer" },
    [word]: {
      ...base,
      term: "Test",
      senses: [{ id: "s", ko: "시험" }],
      refCount: 1,
    },
    [deck]: { ...base, name: "Deck" },
    [deck + "/refs/w"]: { ...base, addedAt: stamp },
    [note]: { ...base, memo: "private", star: true, tags: ["t"] },
    "users/owner/tags/t": { ...base, name: "mine" },
  });
  const db = (uid) => env.authenticatedContext(uid).firestore();
  const owner = db("owner"),
    editor = db("editor"),
    viewer = db("viewer");
  const edit = (client, fields) =>
    updateDoc(doc(client, word), {
      rev: 2,
      updatedAt: serverTimestamp(),
      ...fields,
    });
  await t.test("denied by default including admin and rejected", async () => {
    for (const actor of [
      env.unauthenticatedContext().firestore(),
      db("new"),
      db("reject"),
      db("admin"),
    ])
      await assertFails(getDoc(doc(actor, word)));
    await assertFails(
      setDoc(doc(viewer, "approvals/viewer"), { state: "approved" }),
    );
    await assertFails(setDoc(doc(viewer, "admins/viewer"), { enabled: true }));
    await assertFails(
      setDoc(doc(viewer, "requests/other"), { state: "pending" }),
    );
    await assertFails(
      setDoc(doc(viewer, "spaces/team/members/viewer"), { role: "editor" }),
    );
    await assertFails(
      updateDoc(doc(editor, "spaces/team"), { owner: "editor" }),
    );
    await assertFails(getDoc(doc(editor, "spaces/private")));
    await assertFails(getDocs(collection(owner, "spaces/team/words")));
  });
  await t.test("personal isolation and referential boundaries", async () => {
    for (const key of [
      note,
      "users/owner/tags/t",
      "spaces/private",
      deck + "/refs/w",
    ]) {
      assert.ok((await getDoc(doc(owner, key))).exists());
      if (!key.includes("refs")) await assertFails(getDoc(doc(viewer, key)));
    }
    await assertFails(
      setDoc(doc(editor, deck + "/refs/foreign"), {
        ...base,
        addedAt: serverTimestamp(),
      }),
    );
    await assertFails(getDoc(doc(editor, deck + "/refs/foreign")));
    await assertFails(deleteDoc(doc(owner, word)));
  });
  await t.test("role matrix and field constraints", async () => {
    assert.ok((await getDoc(doc(viewer, word))).exists());
    await assertFails(edit(viewer, { term: "Changed" }));
    for (const fields of [
      { term: 1 },
      { term: "" },
      { owner: "editor" },
      { sid: "other" },
      { memo: "no" },
      { rev: 4 },
      { senses: [] },
      { updatedAt: 1 },
    ])
      await assertFails(edit(editor, fields));
    await edit(editor, { term: "Changed" });
    await assertFails(edit(owner, { term: "Concurrent" }));
    await updateDoc(doc(owner, deck), {
      name: "Renamed",
      rev: 2,
      updatedAt: serverTimestamp(),
    });
    await assertFails(
      updateDoc(doc(editor, deck), {
        name: "Denied",
        rev: 3,
        updatedAt: serverTimestamp(),
      }),
    );
  });
  await t.test(
    "converter, cursor, settings transaction, cancellation",
    async () => {
      const control = new globalThis.AbortController(),
        repo = repository(owner, control.signal);
      const page = await repo.page("team");
      assert.equal(page.items[0].value.term, "Changed");
      assert.equal((await repo.page("team", page.cursor)).items.length, 0);
      assert.ok(
        converter("words").toFirestore(page.items[0].value).updatedAt instanceof
          Timestamp,
      );
      await repo.settings("owner", 0, "ko", "light");
      const result = await Promise.allSettled([
        repo.settings("owner", 1, "en", "light"),
        repo.settings("owner", 1, "ko", "dark"),
      ]);
      assert.equal(result.filter((x) => x.status === "fulfilled").length, 1);
      await assert.rejects(
        repo.settings("owner", 1, "ko", "light"),
        /conflict/,
      );
      await assertFails(getDoc(doc(viewer, "users/owner")));
      await assertFails(setDoc(doc(editor, "users/editor"), { locale: "ko" }));
      await seed({
        "users/owner/tags/bad": { ...base, updatedAt: 7, name: "bad" },
      });
      await assert.rejects(
        repo.read({ kind: "tags", uid: "owner", key: "bad" }),
        /invalid/,
      );
      const late = repo.page("team");
      control.abort();
      await assert.rejects(late, { name: "AbortError" });
    },
  );
  await t.test("membership and approval revoked", async () => {
    await seed({
      "spaces/team/members/editor": { role: "revoked" },
      "approvals/owner": { state: "revoked" },
    });
    for (const actor of [editor, owner])
      await assertFails(getDoc(doc(actor, word)));
    await assertFails(getDoc(doc(owner, note)));
  });
});
