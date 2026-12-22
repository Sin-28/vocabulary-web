import { sharing } from "../src/sharing.ts";
import { library, ensureDeck } from "../src/library.ts";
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
  updateDoc,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";
import { repository, converter } from "../src/repository.ts";
test("R04 C03 W04 contracts", async (t) => {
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
  const word = "words/w",
    deck = "decks/team";
  const team = {
    ...base,
    owner: "owner",
    readers: ["owner", "editor", "viewer"],
    editors: ["editor"],
    name: "Team",
    description: "",
    count: 1,
    closing: false,
    last: "w",
    lastRev: 1,
  };
  await seed({
    ...Object.fromEntries(
      ["owner", "editor", "viewer", "admin"].map((x) => [
        "approvals/" + x,
        { state: "approved" },
      ]),
    ),
    "admins/admin": { enabled: true },
    "approvals/reject": { state: "rejected" },
    [deck]: team,
    [word]: {
      ...base,
      term: "Test",
      normalized: "test",
      deck: "team",
      senses: [{ ko: "시험" }],
    },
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
    await assertFails(updateDoc(doc(editor, deck), { owner: "editor" }));
    await assertFails(updateDoc(doc(viewer, deck), { editors: ["viewer"] }));
    await assertFails(getDoc(doc(owner, deck + "/refs/w")));
    await assertFails(setDoc(doc(owner, deck + "/refs/w"), base));
    await assertFails(deleteDoc(doc(owner, word)));
  });
  const lib = (client) =>
    library(client, "owner", new globalThis.AbortController().signal);
  await t.test("W05 concurrent defaults and last owned deck", async () => {
    const signal = new globalThis.AbortController().signal;
    const ids = await Promise.all([
      ensureDeck(viewer, "viewer", signal, false),
      ensureDeck(viewer, "viewer", signal, false),
    ]);
    const key = ids.find(Boolean);
    assert.ok(key);
    assert.equal(await ensureDeck(viewer, "viewer", signal, false), "");
    const ref = doc(viewer, "decks", key);
    await assertFails(
      updateDoc(ref, { closing: true, rev: 2, updatedAt: serverTimestamp() }),
    );
    await assertFails(setDoc(doc(viewer, "anchors/viewer"), { deck: "team" }));
    const api = library(viewer, "viewer", signal);
    await api.commit({
      type: "deck",
      id: "extra",
      name: "Extra",
      description: "",
    });
    const drops = await Promise.allSettled(
      [key, "extra"].map(async (id) =>
        api.commit({
          type: "drop",
          old: {
            ...converter("decks").fromFirestore(
              await getDoc(doc(viewer, "decks", id)),
            ),
            id,
          },
        }),
      ),
    );
    assert.equal(drops.filter((x) => x.status === "fulfilled").length, 1);
  });
  const l = lib(owner);
  await t.test("roles and invalid writes", async () => {
    assert.ok((await getDoc(doc(viewer, word))).exists());
    await assertFails(edit(viewer, { term: "Changed", normalized: "changed" }));
    for (const fields of [
      { term: null },
      { term: 1 },
      { term: "" },
      { owner: "x" },
      { deck: "other" },
      { memo: "x" },
      { tags: [] },
      { ipa: "x" },
      { rev: 4 },
      { senses: [] },
      { senses: [{ ko: "뜻", origin: "https://example.org" }] },
      { senses: [{ ko: "English" }] },
      { senses: [{ ko: "뜻", example: 1 }] },
      { updatedAt: 1 },
      { createdAt: serverTimestamp() },
    ])
      await assertFails(edit(editor, fields));
    await edit(editor, { term: "Changed", normalized: "changed" });
    await assertFails(
      edit(owner, { term: "Concurrent", normalized: "concurrent" }),
    );
    for (const fields of [{ count: 2 }, { owner: "editor" }, { readers: [] }])
      await assertFails(
        updateDoc(doc(owner, deck), {
          ...fields,
          rev: 2,
          updatedAt: serverTimestamp(),
        }),
      );
    await assertFails(
      updateDoc(doc(editor, deck), {
        name: "Denied",
        rev: 2,
        updatedAt: serverTimestamp(),
      }),
    );
  });
  await t.test(
    "converter, cursor, settings transaction, cancellation",
    async () => {
      const control = new globalThis.AbortController(),
        repo = repository(owner, control.signal);
      const api = library(owner, "owner", control.signal);
      const [item] = await api.page("team");
      assert.equal(item.term, "Changed");
      assert.equal((await api.page("team", item.id)).length, 0);
      const { id, ...value } = item;
      assert.equal(id, "w");
      assert.ok(
        converter("words").toFirestore(value).updatedAt instanceof Timestamp,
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
        "users/owner": { ...base, updatedAt: 7, locale: "ko", theme: "dark" },
      });
      await assert.rejects(
        repo.read({ kind: "users", key: "owner" }),
        /invalid/,
      );
      const late = api.page("team");
      control.abort();
      await assert.rejects(late, { name: "AbortError" });
    },
  );
  await t.test(
    "W01–04 atomic CRUD, isolation, independent copy, race and cleanup",
    async () => {
      const read = async (key) => ({
        ...(await repository(
          owner,
          new globalThis.AbortController().signal,
        ).read({ kind: "decks", key })),
        id: key,
      });
      const privateDeck = {
        type: "deck",
        id: "mine",
        name: "Mine",
        description: "",
      };
      await l.commit(privateDeck);
      await l.commit({
        ...privateDeck,
        old: await read("mine"),
        name: "Private",
      });
      await assertFails(lib(editor).page("mine"));
      const original = (await l.page("team"))[0];
      const copy = { type: "copy", old: original, deck: "mine", id: "copy" };
      await assertFails(lib(editor).commit(copy));
      await assertFails(lib(editor).commit({ ...copy, type: "move" }));
      await l.commit(copy);
      await assert.rejects(l.commit(copy));
      const [clone] = await l.page("mine");
      assert.ok(clone.createdAt > original.createdAt);
      await assert.rejects(
        lib(editor).commit({ ...copy, id: "other", old: clone, deck: "team" }),
      );
      const save = {
        type: "save",
        data: {
          term: "New York",
          senses: [
            { ko: "뉴욕", example: "New York." },
            { ko: "도시", pos: "noun" },
          ],
        },
        id: "new",
        deck: "team",
      };
      await lib(editor).commit(save);
      const [added] = await l.page("team", undefined, "new york");
      await l.commit({ ...copy, type: "move", old: added });
      assert.equal(
        (await l.page("mine", undefined, "new york"))[0].createdAt,
        added.createdAt,
      );
      await assert.rejects(l.commit({ ...save, old: added }));
      const changes = await Promise.allSettled(
        [l, lib(editor)].map((client) =>
          client.commit({ ...save, old: original }),
        ),
      );
      assert.equal(changes.filter((x) => x.status === "fulfilled").length, 1);
      await assert.rejects(l.commit({ type: "remove", old: original }));
      await l.commit({ type: "remove", old: (await l.page("team"))[0] });
      assert.equal((await l.page("mine"))[0].term, "Changed");
      assert.equal((await read("mine")).count, 2);
      await l.commit({ type: "drop", old: await read("mine") });
      await assertFails(l.page("mine"));
      await l.commit({ ...save, id: "w" });
    },
  );
  await t.test(
    "W01 eight full senses, malformed tail, owner verification",
    async () => {
      const data = {
        term: "set",
        senses: Array.from({ length: 8 }, (_, i) => ({
          ko: "뜻" + i,
          pos: "verb",
          example: "Set it.",
          origin: "en-123",
        })),
      };
      const save = { type: "save", deck: "team", id: "many", data };
      await l.commit(save);
      const [old] = await l.page("team", undefined, "set");
      await l.commit({ ...save, old });
      await l.commit({
        type: "deck",
        id: "full",
        name: "Full",
        description: "",
      });
      const move = {
        type: "move",
        old: (await l.page("team", undefined, "set"))[0],
        deck: "full",
      };
      await l.commit(move);
      await l.commit({ ...move, old: (await l.page("full"))[0], deck: "team" });
      const ref = doc(owner, "words/many");
      await assertFails(
        updateDoc(ref, {
          rev: 5,
          updatedAt: serverTimestamp(),
          senses: [...data.senses.slice(0, 7), { ko: "" }],
        }),
      );
      await assertFails(
        setDoc(doc(editor, "decks/forged"), {
          ...team,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          count: 0,
          last: "",
          lastRev: 0,
          readers: ["owner"],
          editors: [],
        }),
      );
      await assertFails(lib(viewer).commit({ ...save, id: "denied" }));
      await assertFails(
        lib(viewer).commit({ type: "remove", old: (await l.page("team"))[0] }),
      );
    },
  );
  await t.test(
    "W04 concurrent move/delete, copy retry, recovery after closing lock",
    async () => {
      const target = {
        type: "deck",
        name: "Target",
        id: "target",
        description: "",
      };
      await l.commit(target);
      const original = (await l.page("team"))[0];
      const copy = {
        type: "copy",
        id: "repeat",
        old: original,
        deck: "target",
      };
      const once = async (actions) =>
        assert.equal(
          (await Promise.allSettled(actions.map((a) => l.commit(a)))).filter(
            (x) => x.status === "fulfilled",
          ).length,
          1,
        );
      await once([copy, copy]);
      await once([
        { ...copy, type: "move" },
        { type: "remove", old: original },
      ]);
      const ref = doc(owner, "decks/target");
      const snap = (await getDoc(ref)).data();
      assert.equal(snap.count, (await l.page("target")).length);
      await assertFails(
        updateDoc(ref, {
          closing: true,
          rev: snap.rev + 1,
          updatedAt: serverTimestamp(),
        }),
      );
      await setDoc(doc(owner, "anchors/owner"), { deck: "team" });
      await updateDoc(ref, {
        closing: true,
        rev: snap.rev + 1,
        updatedAt: serverTimestamp(),
      });
      await assertFails(
        l.commit({
          type: "save",
          deck: "target",
          id: "late",
          data: { term: "late", senses: [{ ko: "늦은" }] },
        }),
      );
      await l.commit({
        type: "drop",
        old: {
          ...converter("decks").fromFirestore(await getDoc(ref)),
          id: "target",
        },
      });
      await assertFails(getDoc(ref));
      await env.withSecurityRulesDisabled(async (c) => {
        assert.equal(
          (await getDoc(doc(c.firestore(), "words/repeat"))).exists(),
          false,
        );
      });
    },
  );
  await t.test("W01 required fields cannot be removed", async () => {
    const snap = (await getDoc(doc(owner, word))).data();
    for (const field of ["term", "senses", "normalized", "createdAt", "rev"]) {
      const next = { ...snap, rev: snap.rev + 1, updatedAt: serverTimestamp() };
      delete next[field];
      await assertFails(setDoc(doc(editor, word), next));
    }
  });
  await t.test("W04 edit races against deletion and movement", async () => {
    for (const type of ["move", "remove"]) {
      const data = { term: "race " + type, senses: [{ ko: "경합" }] };
      const a = { type: "save", deck: "team", id: "race" + type, data };
      await l.commit(a);
      const [old] = await l.page("team", undefined, data.term);
      const result = await Promise.allSettled([
        lib(editor).commit({ ...a, old }),
        l.commit({ type, old, deck: "full" }),
      ]);
      assert.equal(result.filter((x) => x.status === "fulfilled").length, 1);
      const copies =
        (await l.page("team", undefined, data.term)).length +
        (await l.page("full", undefined, data.term)).length;
      assert.equal(
        copies,
        type === "remove" && result[1].status === "fulfilled" ? 0 : 1,
      );
    }
  });
  await t.test("C03 role downgrade between read and write", async () => {
    const [old] = await l.page("team");
    const current = (await getDoc(doc(owner, deck))).data();
    await seed({ [deck]: { ...current, editors: [] } });
    await assertFails(
      lib(editor).commit({
        type: "save",
        old,
        data: old,
        id: old.id,
        deck: "team",
      }),
    );
    await assertFails(lib(editor).commit({ type: "remove", old }));
    await seed({ [deck]: current });
  });
  await t.test(
    "R04 C03 verified invite, roles, revocation and admin isolation",
    async () => {
      const email = "reader" + "@" + "example.invalid";
      const person = { uid: "guest", state: "pending" };
      await seed({
        "requests/guest": { state: "pending", email },
        [deck]: team,
      });
      const account = (name, verified = true) =>
        env
          .authenticatedContext(name, { email, email_verified: verified })
          .firestore();
      const guest = account("guest");
      const access = (client, name) =>
        sharing(client, name, email, new globalThis.AbortController().signal);
      const service = access(db("admin"), "admin");
      const host = access(owner, "owner");
      const reader = access(guest, "guest");
      await assertFails(host.decide(person, "approved"));
      await service.decide(person, "approved");
      assert.ok(
        (await service.people()).some(
          (x) => x.uid === "guest" && x.state === "approved",
        ),
      );
      const offer = { deck: "team", email, role: "Viewer", name: "Team" };
      const book = { ...team, id: "team" };
      await host.invite(book, email, "Viewer");
      await assertFails(getDoc(doc(guest, deck)));
      await assertFails(
        access(account("guest", false), "guest").respond(offer, true),
      );
      await assertFails(
        updateDoc(doc(guest, deck), {
          readers: [...team.readers, "guest"],
          updatedAt: serverTimestamp(),
          rev: 2,
        }),
      );
      await reader.respond(offer, true);
      const latest = async () => ({
        ...(await getDoc(doc(owner, deck))).data(),
        id: "team",
      });
      await assertFails(edit(guest, { term: "Other", normalized: "other" }));
      await host.member(await latest(), "guest", "Editor");
      assert.ok((await latest()).editors.includes("guest"));
      await reader.member(await latest(), "guest", "remove");
      await assertFails(getDoc(doc(guest, deck)));
      await host.invite(book, email, "Viewer");
      await host.respond(offer, false);
      await assert.rejects(reader.respond(offer, true));
      await service.decide({ ...person, state: "approved" }, "suspended");
      await assertFails(getDoc(doc(guest, deck)));
      await seed({ [deck]: team });
    },
  );
  await t.test("membership and approval revoked", async () => {
    await seed({
      [deck]: { ...team, readers: ["owner"], editors: [] },
      "approvals/owner": { state: "revoked" },
    });
    for (const actor of [editor, owner])
      await assertFails(getDoc(doc(actor, word)));
  });
});
