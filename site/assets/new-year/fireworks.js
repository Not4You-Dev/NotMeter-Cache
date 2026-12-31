(() => {
  "use strict";
  const start = Date.parse("2027-01-01T00:00:00+09:00");
  const end = Date.parse("2027-01-03T00:00:00+09:00");
  if (Date.now() >= end) return;

  const host = document.getElementById("homepage-redesign");
  const root = host?.shadowRoot;
  const app = root?.querySelector(".nm-app");
  const intro = app?.querySelector(".nm-hero .hero-intro");
  if (!intro || host.dataset.shellView) return;

  const greetings = {
    ko: "새해 복 많이 받으세요",
    en: "Best wishes from NotMeter",
    "zh-TW": "祝大家新年快樂",
    "ja-JP": "あけましておめでとうございます",
    "de-DE": "Frohes neues Jahr!",
    "fr-FR": "Bonne année !",
    "es-ES": "¡Feliz Año Nuevo!",
    "pt-BR": "Feliz Ano Novo!",
    vi: "Chúc mừng năm mới!",
    "ru-RU": "С Новым годом!"
  };
  const stage = document.createElement("div");
  stage.className = "ny-stage";
  stage.innerHTML = `
    <div class="ny-art"></div>
    <div class="ny-inscription"><span lang="en">HAPPY NEW YEAR</span><strong>2027</strong><small></small></div>
    <canvas aria-hidden="true"></canvas>`;
  const greeting = stage.querySelector("small");
  const canvas = stage.querySelector("canvas");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const styles = [document.head, root].map(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "./assets/new-year/fireworks.css?v=20270101";
    return link;
  });
  let loaded = 0;
  let timeout = 0;
  let frame = 0;
  let last = 0;
  let visible = false;
  let width = 0;
  let height = 0;
  let context;

  const sparks = Array.from({ length: 41 }, (_, i) => ({
    phase: i * .61803,
    x: i * .735398 % 1,
    speed: .041 * (.88 + .5 * Math.sin(i * 578.72)),
    radius: .6 + .6 * Math.sin(i * 5)
  }));
  function burst(x, y, t, radius, color, seed) {
    if (t > 1) return;
    context.strokeStyle = color;
    context.globalAlpha = (1 - t) * .8;
    for (let i = 1; i <= 58; i++) {
      const angle = i * 2.39996 + seed;
      const speed = radius * (.68 + .32 * Math.sin(i * 7 + seed));
      const tail = Math.max(0, t - .075 - .06 * Math.sin(i));
      const far = speed * (1 - (1 - t) ** 3);
      const near = speed * (1 - (1 - tail) ** 3);
      const drop = .43 * radius;
      const dx = Math.cos(angle), dy = Math.sin(angle);
      context.lineWidth = .6 + .5 * Math.abs(Math.sin(i));
      context.beginPath();
      context.moveTo(x + near * dx, y + near * dy + drop * tail * tail);
      context.lineTo(x + far * dx, y + far * dy + drop * t * t);
      context.stroke();
    }
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    burst(.23 * width, .32 * height, (time + 1.2) % 6 / 1.6, height * .20, "#ffdda4", 2);
    burst(.83 * width, .46 * height, (time + 3) % 6 / 1.6, height * .19, "#ffdfa3", 3);
    burst(.565 * width, .25 * height, (time + 5.1) % 6 / 1.6, height * .136, "#a1cdfb", 4);
    context.fillStyle = "#a8dbff";
    for (const [i, spark] of sparks.entries()) {
      const v = (spark.phase + time * spark.speed) % 1;
      const x = (spark.x + Math.sin(time * .49 + i) * .026) * width;
      context.globalAlpha = (.15 + .65 * Math.cos(time * 1.04 + i) ** 2) * Math.min(1, v * 9, (1 - v) * 8);
      context.beginPath();
      context.arc(x, (1 - v) * height, spark.radius * (width < 560 ? .75 : 1) + .25, 0, 2 * Math.PI);
      context.fill();
    }
    context.globalAlpha = 1;
  }

  function tick(now) {
    if (now - last >= 33) {
      draw(now / 1000);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }

  function motion() {
    cancelAnimationFrame(frame);
    if (!context || !stage.isConnected || !visible || document.hidden) return;
    if (reduced.matches) draw(0);
    else frame = requestAnimationFrame(tick);
  }

  const resize = new ResizeObserver(() => {
    if (!stage.isConnected) return;
    width = stage.clientWidth;
    height = stage.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = width * scale;
    canvas.height = height * scale;
    context = canvas.getContext("2d");
    if (!context) return;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    draw(0);
    motion();
  });
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    motion();
  });
  const observer = new MutationObserver(update);

  function hide() {
    cancelAnimationFrame(frame);
    intersection.disconnect();
    resize.disconnect();
    visible = false;
    stage.remove();
    host.removeAttribute("data-new-year");
  }

  function update() {
    clearTimeout(timeout);
    const now = Date.now();
    if (now >= end) {
      hide();
      observer.disconnect();
      lifetime.abort();
      for (const link of styles) link.remove();
      return;
    }
    const boundary = now < start ? start : end;
    timeout = setTimeout(update, Math.min(3600000, boundary - now));
    if (now < start || !app.classList.contains("rank-home")) {
      if (stage.isConnected) hide();
      return;
    }
    if (!styles[0].isConnected) {
      document.head.append(styles[0]);
      root.append(styles[1]);
    }
    if (loaded !== styles.length) return;
    const locale = globalThis.NotMeterI18n.normalize(document.documentElement.lang) || "en";
    greeting.textContent = greetings[locale] || greetings.en;
    if (!stage.isConnected) {
      host.setAttribute("data-new-year", "2027");
      intro.before(stage);
      resize.observe(stage);
      intersection.observe(stage);
    }
    motion();
  }

  for (const link of styles) link.addEventListener("load", () => { loaded++; update(); }, { once: true, signal });
  observer.observe(app, { attributes: true, attributeFilter: ["class"] });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  reduced.addEventListener("change", motion, { signal });
  document.addEventListener("visibilitychange", update, { signal });
  window.addEventListener("pageshow", update, { signal });
  window.addEventListener("focus", update, { signal });
  update();
})();
