const PROFILES = {
  rtx50high: { label: "RTX 5070 Ti 이상 / 5080 / 5090", short: "RTX 5070 Ti+", vram: "12GB 이상", tier: 4 },
  rtx5060ti: { label: "RTX 5060 / 5060 Ti / 5070", short: "RTX 5060/5070", vram: "8GB~12GB", tier: 3 },
  rtx40high: { label: "RTX 4080 / 4080 SUPER / 4090", short: "RTX 4080/4090", vram: "16GB 이상", tier: 4 },
  rtx4070: { label: "RTX 4070 / 4070 SUPER / 4070 Ti", short: "RTX 4070", vram: "12GB 이상", tier: 3 },
  rtx40mid: { label: "RTX 4060 / 4060 Ti", short: "RTX 4060", vram: "8GB~16GB", tier: 2 },
  rtx4050mobile: { label: "RTX 4050 Laptop", short: "RTX 4050 Laptop", vram: "6GB", tier: 1 },
  rtx30high: { label: "RTX 3070 / 3070 Ti / 3080 / 3090", short: "RTX 3070+", vram: "8GB~24GB", tier: 4 },
  rtx3060ti: { label: "RTX 3060 Ti", short: "RTX 3060 Ti", vram: "8GB", tier: 2 },
  rtx3060: { label: "RTX 3060 12GB", short: "RTX 3060", vram: "12GB", tier: 3 },
  rtx3060mobile: { label: "RTX 3060 8GB / RTX 3060 Laptop", short: "RTX 3060 8GB", vram: "6GB~8GB", tier: 2 },
  rtx3050: { label: "RTX 3050", short: "RTX 3050", vram: "4GB~8GB", tier: 1 },
  rtx20mid: { label: "RTX 2060 / 2070 / 2080", short: "RTX 20", vram: "6GB~8GB", tier: 2 },
  gtx: { label: "GTX 1060 / 1650 / 1660", short: "GTX 10/16", vram: "4GB~6GB", tier: 1 },
  amd90high: { label: "Radeon RX 9070 / 9070 XT", short: "Radeon RX 9070", vram: "16GB", tier: 4 },
  amd90mid: { label: "Radeon RX 9060 XT", short: "Radeon RX 9060 XT", vram: "8GB~16GB", tier: 3 },
  amd7900: { label: "Radeon RX 7900 GRE / XT / XTX", short: "Radeon RX 7900", vram: "16GB~24GB", tier: 4 },
  amd7800: { label: "Radeon RX 7700 XT / 7800 XT", short: "Radeon RX 7700/7800", vram: "12GB~16GB", tier: 3 },
  amd6800: { label: "Radeon RX 6800 / 6900 / 6950 XT", short: "Radeon RX 6800/6900", vram: "16GB", tier: 4 },
  amd6700: { label: "Radeon RX 6700 XT / 6750 XT", short: "Radeon RX 6700/6750", vram: "12GB", tier: 3 },
  amdMid: {
    label: "Radeon RX 6600 / 6650 XT / 7600 / 7600 XT",
    short: "Radeon RX 6600/7600",
    vram: "8GB~16GB",
    tier: 2,
  },
  amd5000: { label: "Radeon RX 5600 XT / 5700 / 5700 XT", short: "Radeon RX 5600/5700", vram: "6GB~8GB", tier: 1 },
  amdLegacy: { label: "Radeon RX 580 / 590 / Vega", short: "Radeon RX 580/Vega", vram: "4GB~8GB", tier: 1 },
  low: { label: "저사양 / 노트북 / 내장 그래픽", short: "GPU ≤ 4 GB", vram: "4GB 이하", tier: 0 },
};

const EFFECTS = [
  ["r.Shadow.MaxResolution", [512, 1024, 2048, 4096, 4096], "px"],
  ["r.Shadow.DistanceScale", [0.75, 1, 1, 1, 1], "%"],
  ["r.ShadowQuality", [3, 3, 4, 4, 5]],
  ["r.Lumen.DiffuseIndirect.Allow", [0, 0, 1, 1, 1], "switch"],
  ["r.SSR.Quality", [1, 2, 2, 3, 3]],
  ["r.Water.SingleLayer.Reflection", [2, 3, 3, 3, 3], "reflection"],
  ["r.MaxAnisotropy", [0, 2, 4, 8, 8], "×"],
  ["r.Streaming.MipBias", [2, 2, 1, 0, 0]],
  ["r.Nanite.MaxPixelsPerEdge", [5, 4, 3, 2, 1], "px"],
  ["fx.Niagara.QualityLevel", [0, 1, 2, 3, 4], "quality"],
  ["r.RefractionQuality", [0, 0, 2, 2, 2], "switch"],
  ["r.TranslucencyLightingVolumeDim", [16, 24, 32, 48, 64]],
  ["r.FluidFlux.WaveUpdateFramerate", [15, 20, 30, 45, 60], "Hz"],
  ["r.AIS.Foliage.Toggle", [false, false, true, true, true], "switch"],
  ["r.FluidFlux.UseWetCausticsDecal", [0, 1, 1, 1, 1], "switch"],
  ["r.BloomQuality", [3, 4, 4, 5, 5]],
  ["r.LensFlareQuality", [0, 1, 2, 2, 2]],
  ["r.SceneColorFringeQuality", [0, 0, 1, 1, 1], "switch"],
  ["r.Shadow.CSM.MaxCascades", [3, 3, 4, 4, 4]],
  ["r.Shadow.RadiusThreshold", [0.04, 0.03, 0.02, 0.01, 0]],
  ["r.AmbientOcclusion.QualityLevel", [0, 1, 2, 3, 4], "quality"],
  ["r.Lumen.Reflections.Allow", [0, 0, 1, 1, 1], "switch"],
  ["r.Lumen.ScreenProbeGather.RadianceCache.ProbeResolution", [8, 8, 8, 16, 32], "px"],
  ["r.SSR.HalfResSceneColor", [1, 1, 1, 1, 0], "ssrResolution"],
  ["r.Streaming.Boost", [0.5, 1, 1, 1, 1], "×"],
  ["r.Streaming.PoolSize.AdjustBasedOnAvailableMem.Percentage", [0.4, 0.5, 0.6, 0.7, 0.8], "%"],
  ["r.Streaming.PoolSize.AdjustBasedOnAvailableMem.MinPoolSizeMB", [128, 256, 512, 1024, 1024], "MB"],
  ["foliage.CullDistanceScale", [0.6, 0.7, 0.8, 0.9, 1], "%"],
  ["r.SkeletalMeshLODRadiusScale", [0.5, 0.65, 0.75, 0.85, 1], "%"],
  ["r.LightMaxDrawDistanceScale", [0.3, 0.5, 0.7, 0.9, 1], "%"],
  ["r.LocalHeightFog", [0, 0, 0, 1, 1], "switch"],
  ["r.VolumetricFog.GridPixelSize", [16, 16, 16, 16, 8], "px"],
  ["r.VolumetricFog.GridSizeZ", [64, 64, 64, 96, 128]],
  ["r.VolumetricCloud", [0, 0, 1, 1, 1], "switch"],
  ["r.LightShaftQuality", [0, 0, 1, 1, 1], "switch"],
  ["r.SkyLight.RealTimeReflectionCapture", [0, 0, 1, 1, 1], "switch"],
].map(([key, levels, unit], id) => ({ id, key, levels, unit, choices: [...new Set(levels)] }));

const SCENES = [
  [
    "DaevaCitadel",
    [
      [0, 56, 62],
      [3, 35, 30],
      [6, 24, 65],
      [4, 84, 61],
      [8, 72, 32],
    ],
  ],
  [
    "FireTemple",
    [
      [9, 60, 42],
      [15, 26, 65],
      [10, 35, 16],
      [11, 74, 66],
      [16, 16, 43],
    ],
  ],
  [
    "BakronIsland",
    [
      [13, 34, 59],
      [1, 63, 62],
      [7, 78, 33],
      [2, 21, 29],
      [8, 50, 17],
    ],
  ],
  [
    "Arkanis",
    [
      [5, 37, 28],
      [12, 67, 38],
      [14, 55, 62],
      [17, 22, 63],
      [4, 80, 62],
    ],
  ],
];

const EXTRA_POINTS = [
  [
    [18, 56, 62],
    [19, 24, 65],
    [20, 35, 28],
    [28, 68, 33],
    [29, 83, 60],
  ],
  [
    [22, 60, 42],
    [21, 26, 65],
    [34, 35, 16],
    [23, 74, 64],
    [29, 16, 43],
  ],
  [
    [27, 34, 59],
    [30, 63, 62],
    [33, 50, 17],
    [35, 78, 33],
    [32, 20, 29],
  ],
  [
    [24, 37, 28],
    [25, 67, 38],
    [26, 55, 62],
    [31, 22, 63],
    [21, 82, 64],
  ],
];

const GOALS = ["balanced", "pvp", "quality", "fps", "clarity", "low"];
function preset(profile, goal) {
  const t = PROFILES[profile].tier;
  const groups = {
    balanced: [t, t, t, t, t, Math.min(2, t)],
    pvp: [0, 0, Math.min(3, t), Math.min(t, 2), 0, 0],
    quality: Array(6).fill(Math.min(4, t + 1)),
    fps: [0, 0, Math.max(0, t - 1), Math.min(t, 1), 0, 0],
    clarity: [t, Math.min(t, 2), Math.min(4, t + 1), Math.min(t, 2), t, 0],
    low: [0, 0, 0, 0, 0, 0],
  }[goal];
  const [shadows, lighting, textures, , environment] = groups;
  const tiers = [
    ...groups,
    shadows,
    lighting,
    Math.min(textures, t),
    Math.min(textures, environment),
    environment,
    Math.min(environment, lighting),
  ];
  return Object.fromEntries(EFFECTS.map(({ key, levels }, id) => [key, levels[tiers[Math.floor(id / 3)]]]));
}

const BOSS_EFFECTS = [
  "r.LocalHeightFog", "r.RefractionQuality", "r.LensFlareQuality", "r.SceneColorFringeQuality",
  "r.LightShaftQuality", "r.BloomQuality", "fx.Niagara.QualityLevel",
].map(key => EFFECTS.find(effect => effect.key === key));

function bossPlan(values) {
  const plan = [];
  for (const { id, key, levels } of BOSS_EFFECTS) {
    const optional = key === "fx.Niagara.QualityLevel";
    const target = levels[optional ? 2 : 0];
    if (optional && (values[key] == null || values[key] >= target)) continue;
    if (key === "r.BloomQuality" && values[key] == null) continue;
    plan.push({ id, key, target, optional });
  }
  return plan;
}

function allowed(values) {
  return Object.fromEntries(
    EFFECTS.filter(({ key, choices }) => choices.includes(values?.[key])).map(({ key }) => [key, values[key]]),
  );
}

(() => {
  const LOCALE_STORAGE_KEY = "notmeter-stats-locale";
  const SUPPORTED_LOCALES = globalThis.NotMeterI18n?.supported || ["ko", "en", "zh-TW"];
  function normalizeLocale(value) {
    if (globalThis.NotMeterI18n) return globalThis.NotMeterI18n.normalize(value) || globalThis.NotMeterI18n.read();
    const saved = String(value || "").trim();
    if (SUPPORTED_LOCALES.includes(saved)) return saved;
    const browserLocales = [...(Array.isArray(navigator.languages) ? navigator.languages : []), navigator.language]
      .map((item) =>
        String(item || "")
          .trim()
          .toLowerCase(),
      )
      .filter(Boolean);
    for (const browserLocale of browserLocales) {
      if (
        browserLocale.startsWith("zh-tw") ||
        browserLocale.startsWith("zh-hant") ||
        browserLocale.startsWith("zh-hk") ||
        browserLocale.startsWith("zh-mo") ||
        browserLocale === "zh"
      )
        return "zh-TW";
      if (browserLocale.startsWith("ko")) return "ko";
      if (browserLocale.startsWith("en")) return "en";
      if (browserLocale.startsWith("zh")) return "zh-TW";
    }
    return "en";
  }

  function readGameServer() {
    const query =
      typeof location === "undefined" ? null : new URLSearchParams(location.search).get("rankingRegion");
    if (["Global", "KR/TW"].includes(query)) return query;
    const saved = get(`notmeter-ranking-service:${locale}`);
    return ["Global", "KR/TW"].includes(saved) ? saved : ["ko", "zh-TW"].includes(locale) ? "KR/TW" : "Global";
  }

  function enginePath() {
    return `%LOCALAPPDATA%\\AION2\\${gameServer === "Global" ? "Saved_Steam" : "Saved"}\\Config\\Windows\\engine.ini`;
  }

  const app = document.getElementById("engineTuner");
  const language = document.getElementById("optimizationLanguage");
  const ini = window.NotMeterEngineIni;
  const storageKey = "notmeter-ue5-render-options";
  const get = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const put = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  };
  const json = (key) => {
    try {
      return JSON.parse(get(key)) || {};
    } catch {
      return {};
    }
  };
  let locale = normalizeLocale(get(LOCALE_STORAGE_KEY));
  let gameServer = readGameServer();
  let scene = 0,
    layer = 0,
    selected = 0,
    query = "",
    changedOnly = false;
  const saved = json(storageKey);
  const previous = json("notmeter-optimizer-settings-v2");
  const initialProfile = saved.profile || (previous.profile === "amdHigh" ? "amd6700" : previous.profile);
  let profile = Object.hasOwn(PROFILES, initialProfile) ? initialProfile : "rtx5060ti";
  let goal = GOALS.includes(saved.goal) ? saved.goal : GOALS.includes(previous.goal) ? previous.goal : "balanced";
  let values = saved.values ? allowed(saved.values) : preset(profile, goal);
  let issues = Array.isArray(saved.issues)
    ? [...new Set(saved.issues.filter((i) => [0, 1, 2, 3].includes(i)))]
    : [];
  let original = null,
    originalValues = {},
    beforeImport = null;
  let t, effects, extra, boss;
  const history = [];
  const counts = () => Object.keys(values).length;
  let baseline;
  const changed = (key) => values[key] !== baseline[key];
  const changeCount = () => EFFECTS.filter(({ key }) => changed(key)).length;
  const pathData = {
    arrow: "M4 12h16m-6-6 6 6-6 6",
    down: "m6 9 6 6 6-6",
    next: "m9 6 6 6-6 6",
    undo: "M9 5 3 11l6 6M3 11h12a5 5 0 0 1 0 10h-3",
    reset: "M3 11a9 9 0 1 1 2 7M3 4v7h7",
    upload: "M4 19V8h6l2 2h8v2M4 19h14l3-6H7zM9 8V5H4v3",
    close: "m6 6 12 12M6 18 18 6",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6",
    tick: "m4 12 5 5L20 6",
    gpu: "M2 3v17M2 6h19v11H2m5 0v3h7v-3M10 11.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm7 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
    tune: "M3 6h5m4 0h9M3 12h11m4 0h3M3 18h5m4 0h9M9 4v4m7 2v4m-7 2v4",
    focus: "M3 9V5h5m8 0h5v4M3 15v4h5m8 0h5v-4M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z",
    copy: "M8 8h12v13H8zM4 16V3h11",
    save: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
    g0: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 4v16m0-5 6-6m-6 10 8-8m-6 9 5-5",
    g1: "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
    g2: "m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
    g3: "m13 2-10 12h8l-1 8 11-13h-9z",
    g4: "M2 6q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 18q2-3 5 0t5 0 5 0 5 0",
    g6: "M3 5h18M3 12h18M3 19h18M8 5l-4 7m10-7-4 7m10-7-4 7m-7 0-4 7m10-7-4 7m10-7-4 7",
    g7: "M3 12h18M6 9l6-6 6 6M6 15l6 6 6-6",
    g8: "M4 6h16v12H4zM7 3v3m5-3v3m5-3v3M7 18v3m5-3v3m5-3v3M8 10h8v4H8z",
    g9: "M2 18l6-10 4 6 4-8 6 12H2ZM7 10l2 2 1-1m4-2 2 2 2-2",
    g10: "M3 7h11m3 0h4M6 12h15M3 17h6m3 0h6",
    g11: "M16 19H7a4 4 0 1 1 1-8 5 5 0 0 1 9 2 3 3 0 1 1-1 6ZM15 3v2m6 1-2 2M8 5l2 2",
    g5: "M9 3h6v5l5 3v7l-6 3h-4l-6-3v-7l5-3zM9 8h6m-7 6h8",
  };
  const icon = (id, size = 16) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${pathData[id]}"/></svg>`;
  const esc = (text) =>
    String(text).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const button = (action, body, cls = "", attrs = "") =>
    `<button type="button" class="${cls}" data-do="${action}" ${attrs}>${body}</button>`;
  const pressed = (active) => `aria-pressed="${active}"`;
  const hint = (title) => `aria-label="${esc(title)}" title="${esc(title)}"`;
  const pop = 'aria-haspopup="dialog"';
  const art = (name) => `./assets/ranking-maps/${name}.webp`;
  function display(id, v = values[EFFECTS[id].key]) {
    if (v == null) return t.keep;
    const { unit } = EFFECTS[id];
    if (unit === "switch") return v ? t.on : t.off;
    if (unit === "quality") return t.level[v];
    if (unit === "ssrResolution") return v ? "50%" : "100%";
    if (unit === "reflection") return v === 2 ? extra[6] : "SSR";
    if (unit === "%") return Math.round(100 * v) + "%";
    if (unit === "×") return v ? v + "×" : t.off;
    if (id === 16 && !v) return t.off;
    return String(v) + (unit ? " " + unit : "");
  }
  function current() {
    return { profile, goal, values, issues };
  }
  function commit(patch) {
    history.push(current());
    if (history.length > 30) history.shift();
    restore({ ...current(), ...patch });
  }
  function restore(state) {
    ({ profile, goal, values, issues } = state);
    if (original === null) put(storageKey, JSON.stringify({ profile, goal, values, issues }));
    render();
  }
  function setValue(id, value) {
    const next = { ...values };
    const d = EFFECTS[id];
    if (value == null) delete next[d.key];
    else if (d.choices.includes(value)) next[d.key] = value;
    else return;
    commit({ values: next, issues: [] });
  }
  function choose(p, g, symptoms = []) {
    const next = preset(p, g);
    const fixes = [
      [
        [6, 3],
        [7, 3],
        [17, 0],
      ],
      [
        [0, 1],
        [3, 0],
        [9, 1],
        [11, 1],
        [18, 1],
        [21, 0],
        [23, 0],
      ],
      [
        [15, 0],
        [16, 0],
        [34, 0],
      ],
      [
        [7, 1],
        [8, 1],
        [24, 0],
      ],
    ];
    for (const i of symptoms) for (const [id, level] of fixes[i]) next[EFFECTS[id].key] = EFFECTS[id].levels[level];
    commit({ profile: p, goal: g, issues: symptoms, values: next });
  }
  const activePoints = () => (layer === 1 ? EXTRA_POINTS[scene] : SCENES[scene][1]);
  function sceneMarkup() {
    const name = SCENES[scene][0];
    const points = activePoints();
    const layers = t.layers
      .map((label, index) => button("layer:" + index, label, "", pressed(layer === index)))
      .join("");
    const d = EFFECTS[selected];
    const [title, desc] = effects[selected];
    const hot = points
      .map(([id, x, y], i) =>
        button(
          "spot:" + id,
          `<i></i><span>${effects[id][0]}</span><b>${i + 1}</b>`,
          "spot",
          `style="left:${x}%;top:${y}%" ${pressed(selected === id)} ${hint(effects[id][0])}`,
        ),
      )
      .join("");
    const maps = SCENES.map(([key], i) =>
      button(
        "scene:" + i,
        `<img alt="" src="${art(key)}"><span>${t.scenes[i]}</span>`,
        "map",
        pressed(i === scene),
      ),
    ).join("");
    const related = points
      .map(([id], i) =>
        id === selected
          ? ""
          : button(
              "spot:" + id,
              `<i>${i + 1}</i><span>${effects[id][0]}</span><b>${display(id)}</b>${icon("next", 13)}`,
              "related",
            ),
      )
      .join("");
    const options = d.choices
      .map((v, i) => button("quick:" + i, display(selected, v), "", pressed(values[d.key] === v)))
      .join("");
    return `<div class="scene-box">
    <div class="scene-media"><div class="scene-image"><img alt="${t.scenes[scene]}" src="${art(name)}" fetchpriority="high">
    ${hot}<div class="legend">${icon("focus", 18)}${t.scenes[scene]}</div><div class="segments layers" role="group" aria-label="${t.related}">${layers}</div></div><div class="maps">${maps}</div></div>
    <section class="scene-panel"><div class="active-effect"><div class="effect-title"><h2>${title}</h2>${button("edit:" + selected, icon("tune", 18), "btn small", pop + " " + hint(t.adjust + " · " + title))}</div>
    <p>${desc}</p><div class="now"><span>${t.current}</span><b>${display(selected)}</b></div><div class="inline-edit"><div class="segments" role="group" aria-label="${title}">${options}</div>${button("keep", icon("reset", 15), "small", hint(t.keep))}</div></div>
    <div class="related-group"><h3>${t.related}</h3>${related}</div></section></div>`;
  }
  function renderList() {
    const q = query.trim().toLowerCase();
    const bossSearch = q && [boss.title, boss.skill, boss.transparency, boss.player].some(label =>
      label.toLowerCase().includes(q),
    );
    const groups = t.groups
      .map((name, group) => {
        const rows = EFFECTS.slice(group * 3, group * 3 + 3)
          .map(({ id, key }) => {
            if (changedOnly && !changed(key)) return "";
            if (!(bossSearch && BOSS_EFFECTS.includes(EFFECTS[id])) &&
                ![key, name, effects[id][0]].join(" ").toLowerCase().includes(q)) return "";
            return button(
              "edit:" + id,
              `<span>${effects[id][0]}</span><b>${display(id)}</b>${icon("next", 14)}`,
              "edit-row",
              pop + (key in values ? " data-set" : "") + (changed(key) ? " data-edited" : ""),
            );
          })
          .join("");
        return rows ? `<section><h3>${icon("g" + group, 18)}${name}</h3>${rows}</section>` : "";
      })
      .join("");
    app.querySelector(".groups").innerHTML = groups || `<p role="status">${t.noResults}</p>`;
  }
  function render() {
    const focus = document.activeElement?.dataset.do;
    t = window.NotMeterSceneCopy[locale] || window.NotMeterSceneCopy.en;
    effects = window.NotMeterEffects[locale] || window.NotMeterEffects.en;
    extra = window.NotMeterOptimizerText[locale] || window.NotMeterOptimizerText.en;
    boss = window.NotMeterBossVisibility[locale] || window.NotMeterBossVisibility.en;
    document.title = t.title + " | NotMeter";
    document.documentElement.lang = locale;
    if (language.options?.length !== SUPPORTED_LOCALES.length)
      globalThis.NotMeterI18n?.syncSelect?.(language, locale);
    language.value = locale;
    const recommended = preset(profile, goal);
    baseline = original === null ? recommended : originalValues;
    const customized = EFFECTS.some(({ key }) => values[key] !== recommended[key]);
    const goals = GOALS.map((id, i) =>
      button("goal:" + id, t.goals[i], "", pressed(!customized && goal === id)),
    ).join("");
    const ready = bossPlan(values).every(item => item.optional || values[item.key] === item.target);
    app.innerHTML = `<div class="tuner-heading"><div><h1>${t.title}</h1>
    <div class="tuner-intro"><p>${t.intro}</p>
      ${button("boss", icon(ready ? "tick" : "focus", 16) + boss.title + icon("next", 13), "boss-link", pop)}
    </div></div>
    <div class="actions">
      ${button("import", icon("upload", 17) + "<span>" + (original === null ? extra[0] : extra[5]) + "</span>", "btn", pop + " " + hint(extra[0]))}
      ${button("undo", icon("undo"), "btn small", hint(t.undo) + (history.length ? "" : " disabled"))}
      ${button("reset", icon("reset") + `<span>${t.reset}</span>`, "quiet", hint(t.reset))}
      ${button("export", t.export + `<b>${counts()}</b>` + icon("arrow"), "primary", pop)}
    </div></div>
    ${sceneMarkup()}
    <div class="tune-controls"><h2>${t.all}</h2>
      ${button("gpu", icon("gpu", 23) + esc(PROFILES[profile].short) + icon("down", 13), "gpu", `id="chooseGpu" ${pop} ${hint(t.gpu + " · " + PROFILES[profile].short)}`)}
      <div class="segments goals" role="group" aria-label="${t.preset}">${goals}</div>
      ${button("issues", icon("tune") + extra[7] + (issues.length ? " · " + issues.length : "") + icon("down", 13), "btn", pop)}</div>
    <div class="finder">
      <b>Engine.ini <small>${EFFECTS.length}</small></b>
      <label class="query">${icon("search")}<input type="search" placeholder="${t.search}" aria-label="${t.search}" value="${esc(query)}"></label>
      <label class="filter"><input type="checkbox" ${changedOnly ? "checked" : ""}>${t.changed} <strong>${changeCount()}</strong></label>
    </div><div class="groups"></div>`;
    renderList();
    if (focus) app.querySelector(`[data-do="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
    postEmbedHeight();
  }

  function openDialog(title, body, cls = "") {
    const dlg = document.createElement("dialog");
    dlg.className = "nm-tuner tuner-dialog " + cls;
    dlg.setAttribute("aria-labelledby", "tuner-title");
    dlg.innerHTML = `<div class="modal-head"><h2 id="tuner-title">${title}</h2>${button("close", icon("close", 18), "small", hint(t.close))}</div>${body}`;
    const previousFocus = document.activeElement?.dataset.do;
    const fromList = document.activeElement?.classList?.contains("edit-row");
    document.body.append(dlg);
    dlg.addEventListener(
      "close",
      () => {
        dlg.remove();
        if (previousFocus)
          app
            .querySelector(`${fromList ? ".edit-row" : ""}[data-do="${CSS.escape(previousFocus)}"]`)
            ?.focus({ preventScroll: true });
      },
      { once: true },
    );
    dlg.addEventListener("click", (event) => {
      const action = event.target.closest("button")?.dataset.do;
      const r = dlg.getBoundingClientRect();
      if (
        action === "close" ||
        (event.target === dlg &&
          (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom))
      )
        dlg.close();
    });
    dlg.showModal();
    return dlg;
  }
  function footer(primary) {
    return `<div class="modal-actions">${button("close", t.cancel, "quiet")}${button("apply", primary + icon("tick"), "primary")}</div>`;
  }
  function edit(id) {
    const { key, choices } = EFFECTS[id];
    let chosen = values[key];
    const [name, desc] = effects[id];
    const options = [null, ...choices].map((v, i) => {
      const label = v == null ? t.keep : display(id, v);
      return button(
        "value:" + i,
        `<span>${label}</span>${i && choices.length > 2 ? `<span class="bars" aria-hidden="true">${choices.map((_, j) => `<i class="${j < i ? "lit" : ""}"></i>`).join("")}</span>` : ""}${icon("tick", 17)}`,
        "choice",
        pressed((chosen ?? null) === v),
      );
    });
    const dlg = openDialog(name, `<p>${desc}</p><div class="choices">${options.join("")}</div>${footer(t.apply)}`);
    dlg.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    dlg.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn) return;
      if (btn.classList.contains("choice")) {
        const index = Number(btn.dataset.do.split(":")[1]);
        chosen = index === 0 ? originalValues[key] : choices[index - 1];
        dlg.querySelectorAll(".choice").forEach((node) => node.setAttribute("aria-pressed", String(node === btn)));
      }
      if (btn.dataset.do === "apply") {
        dlg.close();
        if (chosen !== values[key]) setValue(id, chosen);
      }
    });
  }
  function bossVisibility() {
    const plan = bossPlan(values);
    const rows = plan.map(({ id, key, target, optional }) => {
      const same = values[key] === target;
      const check = same ? icon("tick", 15) :
        `<input type="checkbox" data-key="${key}" ${optional ? "" : "checked"}>`;
      return `<label class="boss-effect${same ? " matched" : ""}">
        ${check}<span>${effects[id][0]}${optional ? `<small>${boss.optional}</small>` : ""}</span>
        ${same ? "" : `<span class="boss-current">${display(id)}${icon("arrow", 14)}</span>`}
        <b>${display(id, target)}</b></label>`;
    }).join("");
    const dlg = openDialog(boss.title, `
      <h3>${boss.game}</h3>
      <div class="boss-guide">
        <section><h4>${boss.rangePath}</h4>
          <div>${boss.skill}<strong>${t.on}</strong></div>
          <div>${boss.transparency}<strong>${boss.opacity}</strong></div>
        </section>
        <section><h4>${boss.particlePath}</h4>
          <div>${boss.player}<strong>${boss.self}</strong></div>
          <p>${boss.party}</p>
        </section>
        <section><h4>${boss.glarePath}</h4>
          <div>${boss.white}<strong>${boss.glare}</strong></div>
        </section>
      </div>
      <div class="boss-file"><h3>Engine.ini</h3>
        ${original === null ? button("import", icon("upload", 15) + extra[0], "boss-link", pop) :
          `<span>${icon("tick", 15)}${extra[5]}</span>`}
      </div>
      <p>${boss.description}</p>
      <div class="boss-effects">${rows}</div>
      <div class="modal-actions">
        ${button("apply", t.apply, "btn")}
        ${button("export", boss.save, "primary", pop)}
      </div>`, "boss-pane");
    const apply = dlg.querySelector('[data-do="apply"]');
    const save = dlg.querySelector('[data-do="export"]');
    const selectedKeys = () => new Set([...dlg.querySelectorAll("input:checked")].map(input => input.dataset.key));
    function sync() {
      const selected = selectedKeys().size;
      apply.disabled = !selected;
      save.disabled = !selected && !counts();
      save.textContent = selected ? boss.save : t.export;
    }
    sync();
    dlg.addEventListener("change", sync);
    dlg.addEventListener("click", (event) => {
      const action = event.target.closest("button")?.dataset.do;
      if (action === "import") {
        importFile().addEventListener("close", () => {
          if (original === null || !dlg.open) return;
          dlg.close();
          bossVisibility();
        }, { once: true });
        return;
      }
      if (action !== "apply" && action !== "export") return;
      const keys = selectedKeys();
      dlg.close();
      if (keys.size) {
        const next = { ...values };
        for (const { key, target } of plan) if (keys.has(key)) next[key] = target;
        commit({ values: next, issues: [] });
      }
      if (action === "export") exportFile();
    });
  }
  function pickIssues() {
    const checked = new Set(issues);
    const body = extra
      .slice(8, 12)
      .map((str, i) => button("fix:" + i, str + icon("tick"), "choice", pressed(checked.has(i))))
      .join("");
    const dlg = openDialog(
      extra[7],
      `<p>${PROFILES[profile].short} · ${t.goals[GOALS.indexOf(goal)]}</p><div class="choices">${body}</div>${footer(t.apply)}`,
    );
    dlg.addEventListener("click", (event) => {
      const btn = event.target.closest("button");
      if (!btn) return;
      const [action, raw] = btn.dataset.do.split(":");
      const id = Number(raw);
      if (action === "fix") {
        if (checked.has(id)) checked.delete(id);
        else {
          if (id === 0 || id === 3) {
            checked.delete(3 - id);
            dlg.querySelector(`[data-do="fix:${3 - id}"]`).setAttribute("aria-pressed", "false");
          }
          checked.add(id);
        }
        btn.setAttribute("aria-pressed", String(checked.has(id)));
      }
      if (action === "apply") {
        dlg.close();
        choose(profile, goal, [...checked]);
      }
    });
  }

  function importFile() {
    const dlg = openDialog(
      extra[0],
      `<p>${extra[4]}</p>
    <div class="file-path"><code>${enginePath()}</code></div>
    <label class="drop-file">${icon("upload", 26)}${extra[1]}<input type="file" accept=".ini" aria-label="Engine.ini"></label>
    <p role="status">${original !== null ? extra[13] : ""}</p>
    <div class="modal-actions">${original !== null ? button("forget", extra[12], "quiet") : ""}${button("close", t.cancel, "btn")}</div>`,
    );
    const input = dlg.querySelector("input");
    function assign(text, v) {
      history.length = 0;
      if (original === null) beforeImport = current();
      original = text;
      originalValues = v;
      values = { ...v };
      changedOnly = false;
      issues = [];
      query = "";
      dlg.close();
      render();
    }
    dlg.querySelector('[data-do="forget"]')?.addEventListener("click", () => {
      assign(null, {});
      restore(beforeImport);
      beforeImport = null;
    });
    input.addEventListener("change", async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        if (!/^engine\.ini$/i.test(file.name) || !file.size || file.size > 1048576) throw new Error();
        const source = new TextDecoder("utf-8", { ignoreBOM: true, fatal: true }).decode(await file.arrayBuffer());
        if (!dlg.open || file !== input.files[0]) return;
        const base = ini.read(EFFECTS, source);
        ini.patch(EFFECTS, source, preset(profile, goal));
        assign(source, base);
      } catch {
        input.value = "";
        dlg.querySelector('[role="status"]').textContent = extra[1];
      }
    });
    return dlg;
  }
  async function copyToClipboard(target, area) {
    const label = target.innerHTML;
    try {
      await navigator.clipboard.writeText(area.value);
      target.textContent = t.copied;
    } catch {
      area.focus();
      area.select();
      target.textContent = t.failed;
    }
    setTimeout(() => (target.innerHTML = label), 1600);
  }
  function exportFile() {
    const block = ini.generate(EFFECTS, values);
    const regions = ["KR/TW", "Global"]
      .map((r, i) => button("region:" + i, t.region[i], "", pressed(gameServer === r)))
      .join("");
    const dlg = openDialog(
      t.export,
      `<div class="regions"><strong>Engine.ini</strong><div class="segments">${regions}</div></div>
    <div class="file-path"><input readonly aria-label="Engine.ini" value="${enginePath()}">${button("path", icon("copy") + t.path, "btn")}</div>
    <ol>${t.steps.map((step) => `<li>${step}</li>`).join("")}</ol>
    ${block ? `<textarea spellcheck="false" readonly aria-label="Engine.ini">${esc(block)}</textarea>` : `<p>${t.noChanges}</p>`}
    <div class="modal-actions">${
      !block
        ? button("close", t.close, "btn")
        : button("download", icon("save") + (original === null ? t.download : extra[3]), "btn") +
          button("copy", icon("copy") + t.copy, "primary")
    }</div>`,
      "export-pane",
    );
    dlg.addEventListener("click", (event) => {
      const target = event.target.closest("button");
      if (!target) return;
      const [action, i] = target.dataset.do.split(":");
      if (action === "region") {
        gameServer = ["KR/TW", "Global"][i];
        const url = new URL(location.href);
        url.searchParams.set("rankingRegion", gameServer);
        try {
          window.history.replaceState(null, "", url);
        } catch {}
        dlg
          .querySelectorAll(".segments button")
          .forEach((node) => node.setAttribute("aria-pressed", String(node === target)));
        dlg.querySelector("input").value = enginePath();
      }
      if (action === "path" || action === "copy")
        copyToClipboard(target, dlg.querySelector(action === "path" ? "input" : "textarea"));
      if (action === "download" && block) {
        let merged;
        try {
          merged = original === null ? block : ini.patch(EFFECTS, original, values);
        } catch {
          target.textContent = t.failed;
          const text = dlg.querySelector("textarea");
          text.focus();
          text.select();
          return;
        }
        const link = document.createElement("a");
        link.href = URL.createObjectURL(new Blob([merged], { type: "text/plain;charset=utf-8" }));
        link.download = original === null ? "NotMeter-Engine.txt" : "Engine.ini";
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      }
    });
  }
  app.addEventListener("input", (e) => {
    if (e.target.type === "search") query = e.target.value;
    else if (e.target.type === "checkbox") changedOnly = e.target.checked;
    else return;
    renderList();
  });
  app.addEventListener("click", (event) => {
    const trigger = event.target.closest("button");
    if (!trigger) return;
    const [action, raw] = trigger.dataset.do.split(":");
    const id = Number(raw);
    switch (action) {
      case "layer":
      case "scene":
        if (action === "layer") layer = id;
        else scene = id;
        selected = activePoints()[0][0];
        render();
        break;
      case "spot":
        selected = id;
        render();
        break;
      case "quick":
        setValue(selected, EFFECTS[selected].choices[id]);
        break;
      case "keep":
        setValue(selected, originalValues[EFFECTS[selected].key]);
        break;
      case "gpu":
        window.openOptimizationGpu({
          profiles: PROFILES,
          selected: profile,
          locale,
          trigger,
          onSelect: (key) => {
            if (key !== profile) choose(key, goal, issues);
          },
        });
        break;
      case "goal":
        choose(profile, raw);
        break;
      case "boss":
        bossVisibility();
        break;
      case "issues":
        pickIssues();
        break;
      case "edit":
        edit(id);
        break;
      case "import":
        importFile();
        break;
      case "export":
        exportFile();
        break;
      case "reset":
        commit({ values: { ...originalValues }, issues: [] });
        break;
      case "undo":
        if (history.length) restore(history.pop());
        break;
    }
  });
  language.addEventListener("change", (event) => {
    locale = normalizeLocale(event.currentTarget.value);
    put(LOCALE_STORAGE_KEY, locale);
    gameServer = readGameServer();
    render();
  });

  const IS_EMBEDDED =
    typeof window !== "undefined" &&
    typeof URLSearchParams !== "undefined" &&
    new URLSearchParams(window.location.search).get("embed") === "1";
  let embedHeightFrame = 0;

  const postEmbedHeight = () => {
    if (!IS_EMBEDDED || window.parent === window) return;
    window.cancelAnimationFrame(embedHeightFrame);
    embedHeightFrame = window.requestAnimationFrame(() => {
      const height = Math.ceil(Math.max(document.body.scrollHeight, document.documentElement.scrollHeight));
      window.parent.postMessage(
        {
          type: "notmeter-optimizer-height",
          height,
        },
        window.location.origin,
      );
    });
  };

  if (IS_EMBEDDED) {
    window.addEventListener("message", (event) => {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      if (event.data?.type === "notmeter-optimizer-request-height") {
        postEmbedHeight();
        return;
      }
      if (event.data?.type !== "notmeter-optimizer-locale") return;
      const nextLocale = normalizeLocale(event.data.locale);
      if (nextLocale === locale) {
        postEmbedHeight();
        return;
      }
      locale = nextLocale;
      put(LOCALE_STORAGE_KEY, locale);
      gameServer = readGameServer();
      render();
      postEmbedHeight();
    });
    if (typeof ResizeObserver !== "undefined") {
      const resizeObserver = new ResizeObserver(postEmbedHeight);
      resizeObserver.observe(document.body);
    }
    window.addEventListener("load", postEmbedHeight);
    document.fonts?.ready?.then(postEmbedHeight);
  }

  render();
  if (location.hash === "#boss") bossVisibility();
})();
