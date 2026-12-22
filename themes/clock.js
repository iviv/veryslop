"use strict";

// One slow clock for everything that moves behind the page: string lights, snow, bokeh, lava, block world's doodles.
// Left alone, each animation asks the browser for a new picture of the whole window on every screen refresh (60 or 120
// a second), all the time, which kept laptop fans spinning. Here the endless ones are paused and moved along together
// a few times a second instead (see gap below). Short scenes and anything outside the backdrop still run at full speed.
const ambientListeners = [];
const onAmbientTick = (listener) => ambientListeners.push(listener);

(() => {
  // Milliseconds to wait before asking for the next frame. With screen refreshes that is about 20 a second, or 12 in
  // block world, where chunky steps suit the pixel art and the busy sky costs the most to put together.
  const gap = () => root.dataset.festive === "pixel" ? 70 : 40;
  const backdrop = ".festive-layer, .festive-lights, .pixel-rare";
  const root = document.documentElement;
  const held = new Set();
  let running = false, last = null, stale = true;

  // Take over the endless animations that have started since the last look.
  function collect() {
    stale = false;
    for (const animation of document.getAnimations()) {
      if (held.has(animation) || animation.playState !== "running") continue;
      const { effect } = animation;
      if (effect?.getComputedTiming().iterations !== Infinity || !effect.target?.closest(backdrop)) continue;
      animation.pause();
      held.add(animation);
    }
  }

  function tick(now) {
    if (!root.dataset.festive) {
      running = false;
      last = null;
      return;
    }
    // A long gap (a hidden tab, a slow frame) counts as one short step.
    const elapsed = last === null ? 0 : Math.min(100, now - last);
    last = now;
    if (stale) collect();
    for (const animation of held) {
      // An animation whose element was hidden or removed is over; setting its time would start it again.
      if (animation.playState === "idle" || !animation.effect?.target?.isConnected) held.delete(animation);
      else animation.currentTime += elapsed;
    }
    for (const listener of ambientListeners) listener(elapsed / 1000);
    setTimeout(() => requestAnimationFrame(tick), gap());
  }

  function start() {
    stale = true;
    if (running || !root.dataset.festive) return;
    running = true;
    requestAnimationFrame(tick);
  }
  document.addEventListener("animationstart", (event) => { if (event.target.closest?.(backdrop)) stale = true; });
  new MutationObserver(start).observe(root, { attributes: true, attributeFilter: ["data-festive"] });
  start();
})();
