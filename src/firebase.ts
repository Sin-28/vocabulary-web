import { loadPercent, loadUsage, type Usage, type Command } from "./usage";
import { client as aiClient } from "./dictionary";
import { updateProfile, type User } from "firebase/auth";
import { ensureDeck } from "./library";
import { shelf, forget, type Offline, type Shelf } from "./offline";
import { sharing, type Sharing } from "./sharing";
import { library } from "./library";
import { initializeApp, setLogLevel } from "firebase/app";
import {
  initializeAuth,
  setPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  inMemoryPersistence,
  GoogleAuthProvider,
  connectAuthEmulator,
  onIdTokenChanged,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import {
  initializeFirestore,
  connectFirestoreEmulator,
  disableNetwork,
  enableNetwork,
  onSnapshot,
  doc,
  memoryLocalCache,
} from "firebase/firestore";
import type { config } from "./config";
import { repository, converter } from "./repository";
import { id, type RecordOf } from "./model";
import { accountCache } from "./cache";
import { failure, type Status } from "./messages";
type Settings = NonNullable<ReturnType<typeof config>>;
function init({ options, emulator }: Settings) {
  setLogLevel("silent");
  const app = initializeApp(options, "foundation");
  const auth = initializeAuth(app, {
    persistence:
      sessionStorage.getItem("sin-tab") === "yes"
        ? browserSessionPersistence
        : inMemoryPersistence,
    popupRedirectResolver: browserPopupRedirectResolver,
  });
  // Safari repeatedly timed out waiting for streamed permission snapshots.
  // Close each response after data arrives. Other browsers retain SDK detection.
  const safari = /Version\/.*Safari\//.test(navigator.userAgent);
  const db = initializeFirestore(app, {
    localCache: memoryLocalCache(),
    ...(safari ? { experimentalForceLongPolling: true } : {}),
  });
  if (import.meta.env.DEV && emulator) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
  }
  return { auth, db };
}
const globalClient = globalThis as typeof globalThis & {
  sinClient?: ReturnType<typeof init>;
};
export type Session = {
  remaining?: () => Promise<number>;
  account?: {
    usage?: (action: Command) => Promise<Usage>;
    user: User;
    save: (displayName: string) => Promise<void>;
  };
  lookup?: ReturnType<typeof aiClient>;
  offline?: Offline;
  shelf?: Shelf | undefined;
  library?: ReturnType<typeof library>;
  status: Status;
  signed: boolean;
  admin?: boolean;
  sharing?: Sharing;
  profile?: RecordOf<"users">;
  connection?: Status;
};
export function connect(settings: Settings, emit: (s: Session) => void) {
  const { auth, db } = (globalClient.sinClient ??= init(settings));
  const channel = new BroadcastChannel("sinvocab-lock");
  let controller = new AbortController(),
    cache: ReturnType<typeof accountCache> | undefined;
  let busy = false,
    loggingOut = false,
    disposed = false;
  let profile: RecordOf<"users"> | undefined;
  let cacheOwner = "";
  let clearing = Promise.resolve();
  function reset(preserve = false) {
    controller.abort();
    controller = new AbortController();
    profile = undefined;
    if (!preserve) forget();
    if (cache && !preserve) {
      const previous = cache;
      clearing = clearing.then(() => previous.clear());
      void clearing.catch(() => {});
      cache = undefined;
    }
  }
  function show(status: Status, extra: Partial<Session> = {}) {
    if (!disposed) emit({ status, signed: !!auth.currentUser, ...extra });
  }
  function lock(status: Status) {
    reset();
    show(status);
  }
  async function refresh() {
    if (disposed || loggingOut) return;
    const user = auth.currentUser;
    const trusted = !!user && sessionStorage.getItem("sin-tab") === "yes";
    reset(trusted && (!cache || cacheOwner === user?.uid));
    cacheOwner = user?.uid ?? "";
    const { signal } = controller;
    let online = navigator.onLine;
    if (online && import.meta.env.PROD) {
      show("initializing", { connection: "checking" });
      // A cached shell can start with navigator.onLine true and no network.
      // HEAD bypasses the GET-only service worker without touching user data.
      try {
        const probe = await fetch("/icon.svg", {
          method: "HEAD",
          cache: "no-store",
          credentials: "omit",
          redirect: "error",
          signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
        });
        online = probe.ok;
      } catch {
        online = false;
      }
      if (signal.aborted) return;
    }
    if (!online) {
      show("offline");
      if (!trusted || !user) return;
      try {
        const saved = await shelf(
          user.uid,
          (cache ??= accountCache(user.uid, true)),
          signal,
        ).read();
        if (signal.aborted || !saved) return;
        const remaining = saved.at + 604800000 - Date.now();
        if (remaining <= 0) return;
        const started = performance.now();
        const expire = () => {
          if (
            Date.now() < saved.at ||
            Date.now() - saved.at >= 604800000 ||
            performance.now() - started >= remaining
          )
            lock("expired");
        };
        const timer = window.setInterval(expire, 1000);
        const end = window.setTimeout(() => lock("expired"), remaining);
        document.addEventListener("visibilitychange", expire);
        signal.addEventListener("abort", () => {
          clearInterval(timer);
          clearTimeout(end);
          document.removeEventListener("visibilitychange", expire);
        });
        show("offline", { offline: saved });
      } catch {
        if (!signal.aborted) show("storage");
      }
      return;
    }
    sessionStorage.removeItem("sin-offline-ready");
    if (!user) return show("signedOut");
    show("initializing", { connection: "checking" });
    const repo = repository(db, signal);
    let timer = window.setTimeout(() => lock("timeout"), 15000);
    signal.addEventListener("abort", () => clearTimeout(timer));
    try {
      await clearing;
      if (signal.aborted) return;
      const uid = id.parse(user.uid);
      const email = user.emailVerified ? (user.email?.toLowerCase() ?? "") : "";
      cache ??= accountCache(uid, trusted);
      const storage = trusted ? shelf(uid, cache, signal) : undefined;
      let registering = false,
        revision = 0;
      const watch = <K extends "approvals" | "admins">(
        kind: K,
        fn: (value: RecordOf<K> | null) => void,
      ) => {
        let verified = false;
        const stop = onSnapshot(
          doc(db, kind, uid),
          { includeMetadataChanges: true },
          (snap) => {
            if (signal.aborted) return;
            if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) {
              if (verified || !navigator.onLine) lock("offline");
              return;
            }
            verified = true;
            try {
              fn(converter(kind).fromFirestore(snap));
            } catch (e) {
              lock(failure(e));
            }
          },
          (e) => {
            if (!signal.aborted) lock(failure(e));
          },
        );
        signal.addEventListener("abort", stop);
      };
      watch("approvals", (approval) => {
        if (approval?.state === "approved" && profile) return;
        const current = ++revision;
        if (!approval) {
          if (profile) return lock("revoked");
          show("unregistered");
          if (!registering) {
            registering = true;
            repo
              .register(uid, email)
              .then(() => {
                if (!signal.aborted && revision === current) {
                  clearTimeout(timer);
                  show("pending", { connection: "online" });
                }
              })
              .catch((e) => {
                if (!signal.aborted && revision === current) lock(failure(e));
              });
          }
          return;
        }
        if (approval.state !== "approved") return lock(approval.state);
        clearTimeout(timer);
        timer = window.setTimeout(() => lock("timeout"), 15000);
        show("sync");
        void (async () => {
          let value = await repo.read({ kind: "users", key: uid });
          if (!value) {
            await repo.settings(uid, 0, "ko", "light");
            value = await repo.read({ kind: "users", key: uid });
          }
          if (signal.aborted || current !== revision) return;
          if (!value || value.deleted) return lock("invalid");
          const initial = await ensureDeck(
            db,
            uid,
            signal,
            value.locale === "en",
          );
          if (signal.aborted || current !== revision) return;
          profile = value;
          watch("admins", (admin) => {
            if (current !== revision || !profile) return;
            clearTimeout(timer);
            show("approved", {
              library: { ...library(db, uid, signal), initial },
              account: {
                ...(admin?.enabled === true
                  ? {
                      usage: (action: Command) => {
                        signal.throwIfAborted();
                        return loadUsage(
                          () => user.getIdToken(),
                          settings.emulator,
                          action,
                        );
                      },
                    }
                  : {}),
                user,
                save: async (displayName) => {
                  signal.throwIfAborted();
                  await updateProfile(user, { displayName });
                },
              },
              remaining: () => {
                signal.throwIfAborted();
                return loadPercent(
                  () => user.getIdToken(),
                  settings.emulator,
                  signal,
                );
              },
              lookup: aiClient(
                () => user.getIdToken(),
                settings.emulator,
                () => {
                  if (!signal.aborted)
                    window.dispatchEvent(new Event("sinvocab:usage"));
                },
              ),
              shelf: storage,
              sharing: sharing(db, uid, email, signal),
              profile,
              admin: admin?.enabled === true,
              connection: "online",
            });
          });
        })().catch((e) => {
          if (!signal.aborted) lock(failure(e));
        });
      });
    } catch (e) {
      if (!signal.aborted) lock(failure(e));
    }
  }
  const stop = onIdTokenChanged(
    auth,
    (user) => {
      if (!user && cache && !loggingOut) return lock("expired");
      void refresh();
    },
    () => lock("auth"),
  );
  async function logout(broadcast = true) {
    if (loggingOut) return;
    loggingOut = true;
    lock("signingOut");
    if (broadcast) channel.postMessage("logout");
    try {
      await signOut(auth);
      sessionStorage.removeItem("sin-tab");
      await clearing;
      show("signedOut");
    } catch (e) {
      show(failure(e));
    } finally {
      loggingOut = false;
    }
  }
  channel.onmessage = () => void logout(false);
  const offline = () => void refresh();
  async function reconnect() {
    if (disposed || loggingOut) return;
    if (navigator.onLine) {
      show("initializing", { connection: "checking" });
      try {
        await disableNetwork(db);
        await enableNetwork(db);
      } catch (e) {
        if (!disposed) lock(failure(e));
        return;
      }
    }
    await refresh();
  }
  window.addEventListener("online", refresh);
  window.addEventListener("offline", offline);
  return {
    refresh,
    reconnect,
    logout,
    async login(remember: boolean) {
      if (busy) return;
      if (!navigator.onLine) return lock("offline");
      busy = true;
      show("authenticating");
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      try {
        if (remember) sessionStorage.setItem("sin-tab", "yes");
        else sessionStorage.removeItem("sin-tab");
        await setPersistence(
          auth,
          remember ? browserSessionPersistence : inMemoryPersistence,
        );
        if (!disposed && !loggingOut) await signInWithPopup(auth, provider);
      } catch (e) {
        show(failure(e));
      } finally {
        busy = false;
      }
    },
    async save(en: boolean, dark: boolean) {
      if (!profile || busy || !auth.currentUser) return;
      busy = true;
      const { signal } = controller;
      const timeout = window.setTimeout(() => {
        if (!signal.aborted) lock("timeout");
      }, 15000);
      try {
        await repository(db, signal).settings(
          auth.currentUser.uid,
          profile.rev,
          en ? "en" : "ko",
          dark ? "dark" : "light",
        );
        if (!signal.aborted) await refresh();
      } catch (e) {
        if (!signal.aborted) lock(failure(e));
      } finally {
        clearTimeout(timeout);
        busy = false;
      }
    },
    dispose() {
      disposed = true;
      stop();
      reset(true);
      channel.close();
      window.removeEventListener("online", refresh);
      window.removeEventListener("offline", offline);
    },
  };
}
