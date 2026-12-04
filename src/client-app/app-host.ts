type NativeWindow = Window & { webkit?: { messageHandlers?: { certainDiary?: { postMessage: (message: unknown) => void } } } };
const bridge = (window as NativeWindow).webkit?.messageHandlers?.certainDiary;
export const isEmbeddedClient = Boolean(bridge) && new URLSearchParams(window.location.search).get("native") === "1";

export function openNativeDiary(day: string) {
  if (!isEmbeddedClient || !bridge) return false;
  bridge.postMessage({ action: "open", day });
  return true;
}

export function publishNativeTargets(calories: number, protein: number) {
  if (isEmbeddedClient) bridge?.postMessage({ action: "targets", calories, protein });
}

export function publishNativeCoachWeek(monday: string | null) {
  if (isEmbeddedClient) bridge?.postMessage({ action: "coachWeek", monday });
}

export function shareNativePlan(name: string, text: string) {
  if (!isEmbeddedClient || !bridge) return false;
  bridge.postMessage({ action: "share", name, text });
  return true;
}
