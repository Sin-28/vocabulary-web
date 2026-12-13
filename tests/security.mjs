import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initializeTestEnvironment,
  assertFails,
} from "@firebase/rules-unit-testing";
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  getDocs,
  collection,
  updateDoc,
} from "firebase/firestore";
const projectId = "demo-vocabulary";
test("demo Auth and SPA deep link", async () => {
  const res = await fetch(
    "http://127.0.0.1:9099/emulator/v1/projects/" + projectId + "/config",
  );
  assert.equal(res.status, 200);
  const page = await fetch("http://127.0.0.1:5002/deep/link");
  assert.equal(page.status, 200);
  assert.match(await page.text(), /<title>Vocabulary Web<\/title>/);
});
test("default deny", async (t) => {
  assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:8080");
  const env = await initializeTestEnvironment({
    projectId,
    firestore: { host: "127.0.0.1", port: 8080 },
  });
  t.after(() => env.cleanup());
  for (const actor of ["anonymous", "alice", "claimed-admin"]) {
    await t.test(actor, async () => {
      const db = (
        actor === "anonymous"
          ? env.unauthenticatedContext()
          : env.authenticatedContext(actor, {
              admin: actor === "claimed-admin",
            })
      ).firestore();
      for (const path of [
        "users/alice",
        "users/alice/learning_records/one",
        "decks/shared/words/one",
        "allowed_users/alice",
      ]) {
        const ref = doc(db, path);
        await assertFails(getDoc(ref));
        await assertFails(
          getDocs(collection(db, path.slice(0, path.lastIndexOf("/")))),
        );
        await assertFails(setDoc(ref, { role: "admin" }));
        await assertFails(updateDoc(ref, { role: "admin" }));
        await assertFails(deleteDoc(ref));
      }
    });
  }
});
