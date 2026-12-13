import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  initializeTestEnvironment,
  assertFails,
} from "@firebase/rules-unit-testing";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  getDocs,
  collection,
  writeBatch,
} from "firebase/firestore";
test("R01 R04 C03 W01 W04 W05 demo", async (t) => {
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8080");
  const env = await initializeTestEnvironment({
    projectId: "demo-vocabulary",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: readFileSync("poc/model.rules", "utf8"),
    },
  });
  t.after(() => env.cleanup());
  const shared = "spaces/team/",
    privatePath = "spaces/home/",
    word = shared + "words/w",
    note = "users/a/notes/w";
  const sample = { term: "sample", first: "가", second: "나", rev: 1 };
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    for (const uid of ["a", "b", "c", "admin", "other"])
      await setDoc(doc(db, "approvals/" + uid), { state: "approved" });
    for (const path of [shared, privatePath]) {
      await setDoc(doc(db, path.slice(0, -1)), {
        owner: "a",
        shared: path === shared,
      });
      for (const d of ["one", "two"])
        await setDoc(doc(db, path + "decks/" + d), { name: d });
    }
    await setDoc(doc(db, shared + "members/b"), { role: "editor" });
    await setDoc(doc(db, shared + "members/c"), { role: "viewer" });
  });
  const [a, b, c, no, admin, other] = [
    "a",
    "b",
    "c",
    "pending",
    "admin",
    "other",
  ].map((u) =>
    env.authenticatedContext(u, { admin: u === "admin" }).firestore(),
  );
  const get = (db, p) => getDoc(doc(db, p));
  const put = (db, p, x) => setDoc(doc(db, p), x);
  await put(a, privatePath + "words/secret", sample);
  await put(a, note, { memo: "private", tag: "private", star: true });
  await put(b, word, sample);
  for (const db of [env.unauthenticatedContext().firestore(), no, admin, other])
    await assertFails(get(db, word));
  for (const db of [b, c, admin, other]) {
    await assertFails(get(db, privatePath + "words/secret"));
    await assertFails(get(db, note));
    await assertFails(getDocs(collection(db, "users/a/notes")));
  }
  await assertFails(
    put(b, privatePath + "words/secret", { ...sample, rev: 2 }),
  );
  await assertFails(put(b, shared + "members/b", { role: "owner" }));
  await assertFails(put(c, shared + "members/c", { role: "editor" }));
  await assertFails(put(no, "approvals/pending", { state: "approved" }));
  await assertFails(updateDoc(doc(b, "spaces/team"), { owner: "b" }));
  await assertFails(put(c, word, { ...sample, rev: 2 }));
  await assertFails(put(b, word, { ...sample, rev: 2, memo: "x" }));
  assert.equal((await get(c, word)).data().second, "나");
  assert.equal((await getDocs(collection(b, shared + "words"))).size, 1);
  const ref = shared + "decks/one/refs/";
  await assertFails(put(b, ref + "secret", { added: serverTimestamp() }));
  await put(b, ref + "w", { added: serverTimestamp() });
  const move = writeBatch(b);
  move.delete(doc(b, ref + "w"));
  move.set(doc(b, shared + "decks/missing/refs/w"), {
    added: serverTimestamp(),
  });
  await assertFails(move.commit());
  assert.ok((await get(a, ref + "w")).exists());
  await put(b, shared + "decks/two/refs/w", { added: serverTimestamp() });
  await deleteDoc(doc(b, ref + "w"));
  await assertFails(deleteDoc(doc(a, word)));
  const attempts = await Promise.allSettled(
    [a, b].map((db, i) =>
      updateDoc(doc(db, word), { rev: 2, first: "가" + i }),
    ),
  );
  assert.equal(attempts.filter((x) => x.status === "fulfilled").length, 1);
  assert.equal(
    attempts.find((x) => x.status === "rejected").reason.code,
    "permission-denied",
  );
  await put(a, shared + "members/b", { role: "viewer" });
  assert.ok((await get(b, word)).exists());
  await assertFails(updateDoc(doc(b, word), { rev: 3, first: "다" }));
  await put(a, shared + "members/b", { role: "editor" });
  await put(a, shared + "words/copy", sample);
  await updateDoc(doc(b, shared + "words/copy"), { rev: 2, first: "다" });
  assert.equal((await get(a, privatePath + "words/secret")).data().first, "가");
  await assertFails(put(b, shared + "members/c", { role: "editor" }));
  await assertFails(put(b, shared + "words/bad", { ...sample, first: 42 }));
  await assertFails(put(b, shared + "words/bad", { ...sample, first: "" }));
  await assertFails(
    put(b, ref + "w", { added: serverTimestamp(), path: privatePath }),
  );
  await put(a, shared + "members/b", { role: "revoked" });
  await assertFails(get(b, word));
  await env.withSecurityRulesDisabled((ctx) =>
    updateDoc(doc(ctx.firestore(), "approvals/c"), { state: "revoked" }),
  );
  await assertFails(get(c, word));
  const res = await fetch(
    "http://127.0.0.1:8080/v1/projects/demo-vocabulary/databases/(default)/documents/" +
      word,
  );
  assert.equal(res.status, 403);
});
