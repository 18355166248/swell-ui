import { createContext, useContext, useSyncExternalStore } from "react";

export const MotionPreference = createContext<"user" | "always" | "never">(
  "user",
);

// Motion 的 useReducedMotion 只读挂载时的偏好，长驻组件也要响应系统设置切换。
const query = "(prefers-reduced-motion: reduce)";
function subscribe(notify: () => void) {
  const media = window.matchMedia?.(query);
  media?.addEventListener("change", notify);
  return () => media?.removeEventListener("change", notify);
}

export function useMotionPreference() {
  const preference = useContext(MotionPreference);
  const system = useSyncExternalStore(
    subscribe,
    () => window.matchMedia?.(query).matches ?? false,
    () => false,
  );
  return preference === "user" ? system : preference === "always";
}
