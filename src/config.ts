export function config(
  prod: boolean,
  mode: string,
  env: Record<string, string | undefined>,
) {
  const target = env.VITE_APP_MODE;
  if (prod && mode !== "production") throw Error("config");
  if (
    import.meta.env.DEV &&
    !prod &&
    (mode === "test" || target === "emulator" || mode === "emulator")
  )
    return {
      emulator: true,
      options: {
        projectId: "demo-vocabulary",
        apiKey: "demo-only",
        authDomain: "demo-vocabulary.firebaseapp.com",
      },
    };
  if (!prod && (!target || target === "prototype")) return null;
  const {
    VITE_PROJECT_ID: projectId,
    VITE_AUTH_DOMAIN: authDomain,
    VITE_WEB_KEY: apiKey,
    VITE_APP_ID: appId,
  } = env;
  if (
    !prod ||
    target !== "production" ||
    !projectId ||
    projectId.startsWith("demo-") ||
    !apiKey ||
    !appId ||
    authDomain !== projectId + ".firebaseapp.com"
  )
    throw Error("config");
  return { emulator: false, options: { projectId, authDomain, apiKey, appId } };
}
