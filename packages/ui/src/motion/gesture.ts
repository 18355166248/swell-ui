// 只看松手前 100ms 的轨迹，避免起步慢、末段加速或停住后松手时误判。
// pointerup 常与最后一次 move 同坐标，保留窗口内更早的样本。
export function trackVelocity(position: number, time: number) {
  const samples = [{ position, time }];
  return (position: number, time: number) => {
    while (samples.length && time - samples[0].time > 100) samples.shift();
    samples.push({ position, time });
    const first = samples[0];
    const elapsed = time - first.time;
    return elapsed > 0 ? ((position - first.position) * 1000) / elapsed : 0;
  };
}

export function rubberBand(distance: number) {
  return distance / (1 + Math.abs(distance) / 120);
}
