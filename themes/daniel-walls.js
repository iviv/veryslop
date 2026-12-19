"use strict";

// Block world's wallpapers: thirty painted scenes (ten landscapes, twenty famous places) behind everything, one at a time. Every few minutes the next one
// fades in over the last. The pictures are small pixel art (themes/wallpapers, made by make-walls.py and make-landmarks.py) scaled up
// whole. The night and cave ones are marked dark so dark mode doesn't dim them further.
(() => {
  const layers = [...document.querySelectorAll(".pixel-wall")];
  if (layers.length < 2) return;
  const walls = ["day", "winter", "morning", "cave", "forest", "beach", "desert", "sunset", "night", "cherry",
    // Famous places (make-landmarks.py)
    "eiffel", "towerbridge", "kremlin", "fuji", "bigben", "liberty", "giza", "taj", "colosseum", "pisa", "greatwall",
    "sydney", "goldengate", "rio", "machu", "stonehenge", "moai", "parthenon", "empire", "angkor"];
  const dark = new Set(["cave", "night", "empire"]);
  const every = 3 * 60 * 1000;
  const order = walls.slice();
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  let index = 0, front = 0;
  const url = (name) => new URL(`themes/wallpapers/${name}.png?v=202612191500`, document.baseURI).href;

  function paint(layer, name) {
    layer.style.setProperty("--wall", `url("${url(name)}")`);
    layer.classList.toggle("dark", dark.has(name));
    layer.dataset.wall = name;
  }
  // Load the picture first, so the fade never shows a half-drawn one.
  function show(name) {
    const picture = new Image();
    picture.onload = () => {
      const next = layers[1 - front];
      paint(next, name);
      next.classList.add("shown");
      layers[front].classList.remove("shown");
      front = 1 - front;
    };
    picture.src = url(name);
  }
  paint(layers[0], order[0]);
  layers[0].classList.add("shown");
  setInterval(() => {
    if (document.hidden || document.documentElement.dataset.festive !== "pixel") return;
    index = (index + 1) % order.length;
    show(order[index]);
  }, every);
  // For trying them out from the console: pixelWallpaper("beach").
  window.pixelWallpaper = (name) => walls.includes(name) && show(name);
})();
