import type { SyntheticEvent } from "react";

export function blockActivation(event: SyntheticEvent) {
  event.preventDefault();
  event.stopPropagation();
}

// inert 隔离用户交互，捕获阶段再拦截已排队的事件和脚本触发的 click()。
export const exitInteraction = {
  inert: true,
  onClickCapture: blockActivation,
  onKeyDownCapture: blockActivation,
  onPointerUpCapture: blockActivation,
  onSubmitCapture: blockActivation,
};
