// 浏览器分别舍入触摸起止坐标，差值在阈值附近可能多出或少掉几个小数位。
export const gestureTolerance = 0.05;

// 优先看末段 100ms。事件稀疏或 pointerup 与最后一次 move 同时到达时，
// 至少保留一个更早的样本，避免把一次长距离快划算成静止。
export function trackVelocity(position: number, time: number) {
  const samples = [{ position, time }];
  return (position: number, time: number) => {
    while (
      samples.length > 1 &&
      samples[1].time < time &&
      time - samples[0].time > 100
    )
      samples.shift();
    samples.push({ position, time });
    const first = samples[0];
    const elapsed = time - first.time;
    return elapsed > 0 ? ((position - first.position) * 1000) / elapsed : 0;
  };
}

export function rubberBand(distance: number) {
  return distance / (1 + Math.abs(distance) / 120);
}
