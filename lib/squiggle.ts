// One shared heartbeat for every ink drawing on the page.
import { FRAMES, FRAME_MS } from "./ink";

const listeners = new Set<(frame: number) => void>();
let timer: ReturnType<typeof setInterval> | undefined;
let frame = 0;
let still = false;

function update() {
  const run = !still && listeners.size > 0;
  if (run && !timer) {
    timer = setInterval(() => {
      if (document.hidden) return;
      frame = (frame + 1) % FRAMES;
      listeners.forEach((f) => f(frame));
    }, FRAME_MS);
  } else if (!run && timer) {
    clearInterval(timer);
    timer = undefined;
  }
}

export const currentFrame = () => frame;
export const isStill = () => still;

export function setStill(value: boolean) {
  still = value;
  update();
}

export function onSquiggle(listener: (frame: number) => void) {
  listeners.add(listener);
  update();
  return () => {
    listeners.delete(listener);
    update();
  };
}
