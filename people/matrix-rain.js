(() => {
  const stage = document.querySelector(".hero-stage");
  if (!stage) return;

  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ+=<>ｱｲｳｴｵｺｻｼｽｾｿﾂﾃﾅﾆﾈﾉ";
  const layers = [
    { name: "far", font: 12, gap: 15, tail: [12, 29], speed: [34, 104], trail: "#43db68", head: "#9bf1aa", opacity: .65 },
    { name: "near", font: 16, gap: 51, tail: [7, 17], speed: [88, 175], trail: "#48ed76", head: "#c5ffd0", opacity: .85 }
  ].flatMap((settings) => {
    const canvas = stage.querySelector(`canvas[data-rain="${settings.name}"]`);
    const context = canvas?.getContext("2d");
    if (!context) return [];
    return [{ ...settings, canvas, context, fadeTarget: canvas.closest(".hero-code") || canvas, drops: [] }];
  });
  if (!layers.length) return;

  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const title = stage.querySelector(".hero-copy");
  const portrait = stage.querySelector(".hero-portrait");
  let protectedAreas = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 0;
  let inView = false;
  let frameId = 0;
  let lastPaint = 0;

  const between = (min, max) => min + Math.random() * (max - min);
  const glyph = () => alphabet[Math.floor(Math.random() * alphabet.length)];

  function makeDrop(layer, x, y) {
    return {
      x,
      y,
      row: Math.floor(y / layer.step),
      speed: between(...layer.speed),
      glyphs: Array.from({ length: Math.round(between(...layer.tail)) }, glyph)
    };
  }

  function insideProtectedArea(x, y) {
    return protectedAreas.some(({ left, top, right, bottom }) => x > left && x < right && y > top && y < bottom);
  }

  function draw(elapsed) {
    for (const layer of layers) {
      const { context, step, name } = layer;
      context.clearRect(0, 0, width, height);
      layer.drops.forEach((drop, index) => {
        drop.y += drop.speed * elapsed;
        if (drop.y > height + drop.glyphs.length * step) {
          layer.drops[index] = makeDrop(layer, drop.x, -between(step, height * .5));
          return;
        }

        const row = Math.floor(drop.y / step);
        if (row !== drop.row) {
          drop.row = row;
          drop.glyphs.unshift(glyph());
          drop.glyphs.pop();
        }

        context.fillStyle = layer.trail;
        for (let tail = drop.glyphs.length - 1; tail >= 0; tail--) {
          const y = drop.y - tail * step;
          if (y < -step || y > height || (name === "near" && insideProtectedArea(drop.x, y))) continue;
          if (tail === 0) context.fillStyle = layer.head;
          context.globalAlpha = layer.opacity * (1 - tail / drop.glyphs.length) ** 1.7;
          context.fillText(drop.glyphs[tail], drop.x, y);
        }
      });
      context.globalAlpha = 1;
    }
  }

  function resize() {
    const nextWidth = stage.clientWidth;
    const nextHeight = stage.clientHeight;
    const nextRatio = Math.min(devicePixelRatio || 1, 1.5);
    if (!nextWidth || !nextHeight) return;
    if (nextWidth === width && nextHeight === height && nextRatio === pixelRatio) return;

    width = nextWidth;
    height = nextHeight;
    pixelRatio = nextRatio;
    const stageBox = stage.getBoundingClientRect();
    const copyBox = title?.getBoundingClientRect();
    const portraitBox = portrait?.getBoundingClientRect();
    protectedAreas = [];
    if (copyBox) {
      protectedAreas.push({
        left: copyBox.left - stageBox.left - 18,
        top: copyBox.top - stageBox.top - 18,
        right: copyBox.right - stageBox.left + 18,
        bottom: copyBox.bottom - stageBox.top + 18
      });
    }
    if (portraitBox) {
      // The face occupies this area within the opening portrait.
      protectedAreas.push({
        left: portraitBox.left - stageBox.left + portraitBox.width * .28,
        top: portraitBox.top - stageBox.top,
        right: portraitBox.left - stageBox.left + portraitBox.width * .69,
        bottom: portraitBox.top - stageBox.top + portraitBox.height * .51
      });
    }

    for (const layer of layers) {
      const { canvas, context } = layer;
      const narrow = width < 620;
      const font = layer.font - (narrow ? 2 : 0);
      const gap = layer.gap - (narrow ? 3 : 0);
      layer.step = font + 2;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      context.font = `${font}px Consolas, "MS Gothic", monospace`;
      context.textBaseline = "top";
      // Distribute the initial heads vertically so the first frame is already populated.
      layer.drops = Array.from({ length: Math.ceil(width / gap) }, (_, index) =>
        makeDrop(layer, index * gap + between(0, gap * .42), between(-height * .2, height * 1.2))
      );
    }
    draw(0);
  }

  function paint(timestamp) {
    if (!lastPaint || timestamp - lastPaint >= 1000 / 32) {
      draw(lastPaint ? Math.min((timestamp - lastPaint) / 1000, .08) : 0);
      lastPaint = timestamp;
    }
    frameId = requestAnimationFrame(paint);
  }

  function syncPlayback() {
    const visibleLayer = layers.some(({ fadeTarget }) => fadeTarget.style.visibility !== "hidden");
    const shouldPlay = inView && !document.hidden && !motion.matches && visibleLayer;
    if (shouldPlay && !frameId) frameId = requestAnimationFrame(paint);
    if (!shouldPlay && frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      lastPaint = 0;
    }
  }

  resize();
  new ResizeObserver(resize).observe(stage);
  window.addEventListener("resize", resize);
  // Observe the section outside the stage that ScrollTrigger pins.
  new IntersectionObserver((entries) => {
    inView = entries.at(-1).isIntersecting;
    syncPlayback();
  }).observe(stage.closest(".intro") || stage);

  const fadeObserver = new MutationObserver(syncPlayback);
  for (const target of new Set(layers.map(({ fadeTarget }) => fadeTarget))) {
    fadeObserver.observe(target, { attributes: true, attributeFilter: ["style"] });
  }
  document.addEventListener("visibilitychange", syncPlayback);
  motion.addEventListener("change", syncPlayback);
})();
