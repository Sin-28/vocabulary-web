export const messages = {
  initializing: ["인증 확인 중", "Initializing"],
  signedOut: ["로그인이 필요합니다", "Sign in required"],
  authenticating: ["로그인 중", "Signing in"],
  signingOut: ["로그아웃 중", "Signing out"],
  expired: ["세션이 만료되었습니다", "Session expired"],
  unregistered: ["이용 신청 중", "Registering"],
  pending: ["승인 대기 중", "Pending approval"],
  approved: ["승인된 사용자", "Approved"],
  rejected: ["승인이 거절되었습니다", "Rejected"],
  revoked: ["승인이 철회되었습니다", "Revoked"],
  suspended: ["이용이 정지되었습니다", "Suspended"],
  denied: ["접근 권한이 없습니다", "Permission denied"],
  missing: ["자료가 없습니다", "Not found"],
  invalid: ["데이터 형식을 확인하세요", "Invalid data"],
  conflict: ["변경 사항을 다시 확인하세요", "Version conflict"],
  offline: ["연결 끊김 · 변경 불가", "Offline · changes disabled"],
  quota: ["사용 한도에 도달했습니다", "Quota reached"],
  unknown: ["다시 시도하세요", "Try again"],
  cancelled: ["요청이 취소되었습니다", "Cancelled"],
  popup: ["팝업을 허용하세요", "Allow popups"],
  timeout: ["응답 시간 초과", "Timeout"],
  storage: ["기기 저장소를 확인하세요", "Check device storage"],
  auth: ["로그인 오류", "Sign-in failed"],
  database: ["데이터 요청 실패", "Database error"],
  online: ["연결됨", "Online"],
  checking: ["연결 확인 중", "Checking connection"],
  sync: ["동기화 중", "Synchronizing"],
  retry: ["다시 연결", "Reconnect"],
  login: ["Google로 로그인", "Sign in with Google"],
  logout: ["로그아웃", "Sign out"],
  home: ["전체 단어", "All words"],
  soon: ["개발 중", "Coming soon"],
  admin: ["서비스 관리", "Administration"],
  theme: ["테마 변경", "Toggle theme"],
};
export type Status = keyof typeof messages;
export function translate(key: Status, en: boolean) {
  return (
    messages[key]?.[en ? 1 : 0] ?? messages[key]?.[0] ?? messages.unknown[0]!
  );
}
export function formats(en: boolean) {
  const locale = en ? "en-US" : "ko-KR";
  return {
    date: new Intl.DateTimeFormat(locale),
    number: new Intl.NumberFormat(locale),
  };
}
const codes: Record<string, Status> = {
  "auth/popup-blocked": "popup",
  "auth/popup-closed-by-user": "cancelled",
  "auth/cancelled-popup-request": "cancelled",
  "auth/user-token-expired": "expired",
  "auth/invalid-user-token": "expired",
  "auth/network-request-failed": "offline",
  "permission-denied": "denied",
  "not-found": "missing",
  "resource-exhausted": "quota",
  "deadline-exceeded": "timeout",
  aborted: "conflict",
  unavailable: "offline",
  unauthenticated: "expired",
};
export function failure(e: unknown): Status {
  if (e instanceof Error) {
    if (e.name === "ZodError") return "invalid";
    if (e.name === "AbortError") return "cancelled";
    if ("code" in e && typeof e.code === "string")
      return (
        codes[e.code] ?? (e.code.startsWith("auth/") ? "auth" : "database")
      );
    if (
      ["storage", "timeout", "offline", "conflict", "invalid"].includes(
        e.message,
      )
    )
      return e.message as Status;
  }
  return "unknown";
}
