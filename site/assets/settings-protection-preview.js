(() => {
  "use strict";
  const source = new URL(document.currentScript?.src || "./assets/settings-protection-preview.js", document.baseURI);
  const base = new URL("settings-protection/", source);
  const sizes = [[106,364],[106,864],[129,540],[129,540],[240,492],[200,368],[254,528]];
  const languages = ["ko","en","zh-TW","th-TH","ja-JP","de-DE","fr-FR","es-ES","pt-BR","ru-RU","vi"];
  const units = ["ko","en","zh-TW","ru-RU","th-TH"];
  const memo = new Map();

  async function asset(file) {
    const response = await fetch(new URL(file + ".webp" + source.search, base), {
      credentials:"omit", cache:"force-cache", signal:AbortSignal.timeout(6000)
    });
    if (!response.ok) throw Error("Missing protection preview");
    const blob = await response.blob();
    if (!blob.size || blob.size > 1024 * 1024) throw Error("Invalid protection preview");
    return blob;
  }

  async function image(blob, width, height) {
    const bitmap = await createImageBitmap(blob);
    if (bitmap.width === width && bitmap.height === height) return bitmap;
    bitmap.close();
    throw Error("Invalid protection dimensions");
  }

  function encode(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => {
      if (!blob) return reject(Error("No protection pixels"));
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    }, "image/png"));
  }

  async function draw(theme, mode, language, skill) {
    const [wing, height] = sizes[theme], width = wing * 2 + Math.round(height * .3);
    const canvas = document.createElement("canvas");
    canvas.width = width * 2; canvas.height = height * 2;
    const context = canvas.getContext("2d");
    const locales = theme === 6 ? languages : units;
    const strip = 96;
    const extra = mode ? (locales.length - 1) * strip : 0;
    const [art, buff] = await Promise.all([asset(theme + mode), asset("skill-" + skill)]);
    const atlas = await image(art, canvas.width, canvas.height + extra);
    try {
      const w = canvas.width, h = canvas.height;
      context.drawImage(atlas, 0, 0, w, h, 0, 0, w, h);
      if (mode && language > 0) {
        const y = (h - strip) / 2;
        context.clearRect(0, y, w, strip);
        context.drawImage(atlas, 0, h + (language - 1) * strip, w, strip, 0, y, w, strip);
      }
    } finally { atlas.close(); }
    const icon = await image(buff, 128, 128);
    try {
      const unit = theme < 4 ? wing / 106 : 1;
      const x = theme < 4 ? wing / 2 - (mode ? 31 * unit : 0) :
        wing - 64 - (mode ? [109,114,62][theme-4] : 58);
      const y = height / 2 - (theme === 6 && mode ? 47 : 0);
      const side = mode ? 24 : 28;
      context.imageSmoothingQuality = "high";
      for (const center of [x, width - x]) {
        context.setTransform(2*unit, 0, 0, 2*unit, center*2, y*2);
        context.lineWidth = 1.25;
        context.strokeStyle = "#f5ddac";
        context.fillStyle = "#000";
        context.beginPath();
        context.roundRect(-side/2-1, -side/2-1, side+2, side+2, 2);
        context.fill(); context.stroke();
        context.drawImage(icon, -side/2, -side/2, side, side);
      }
    } finally { icon.close(); }
    return {width, height, src:await encode(canvas)};
  }

  async function render(options, locale) {
    if (!options || options.Enabled !== true) return "";
    const {Theme:theme = 0, RemainingTimeStyle:style = 0, ShowRemainingTime:timer = false,
      Scale:scale = 1, Opacity:opacity = 1, ShowSalvation:salvation = true,
      ShowBarrier:barrier = true, ShowTenacity:tenacity = true} = options;
    if (!Number.isInteger(theme) || !sizes[theme] || ![0,1].includes(style) ||
        ![timer,salvation,barrier,tenacity].every(flag => typeof flag === "boolean") ||
        !Number.isFinite(scale) || !Number.isFinite(opacity) || opacity <= 0) return "";
    const skill = salvation ? 172700001 : barrier ? 184400001 : tenacity ? 113800001 : 0;
    if (!skill) return "";
    const mode = timer ? (style ? "-hide" : "-dim") : "";
    if (locale === "th") locale = "th-TH";
    let language = theme === 6 ? languages.indexOf(locale) : units.indexOf(locale === "ja-JP" ? "zh-TW" : locale);
    language = !mode ? 0 : language < 0 ? 1 : language;
    const key = [theme, mode, language, skill].join("/");
    try {
      if (!memo.has(key)) {
        if (memo.size >= 6) memo.delete(memo.keys().next().value);
        memo.set(key, draw(theme, mode, language, skill));
      }
      const {width, height, src} = await memo.get(key);
      const factor = Math.max(.5, Math.min(1.25, scale));
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(width*factor)}" height="${Math.round(height*factor)}" viewBox="0 0 ${width} ${height}"><image width="${width}" height="${height}" opacity="${Math.min(1,opacity)}" href="${src}"/></svg>`;
    } catch {
      memo.delete(key);
      return "";
    }
  }

  globalThis.NotMeterProtectionPreview = Object.freeze({render});
})();
