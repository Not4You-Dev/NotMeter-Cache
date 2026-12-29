(() => {
  "use strict";

  const countPairs = [[0,0], [1,1], [0,1], [1,0], [1,2], [1,3], [2,2]];
  const integer = n => Number.isSafeInteger(n) && n >= 0;
  function check(condition) {
    if (!condition) throw new Error("Invalid combat timeline");
  }

  function decode(encoded, player, duration) {
    if (encoded == null) return null;
    check(typeof encoded === "string" && encoded.length > 0 && encoded.length <= 174764 && encoded.length % 4 === 0);
    const bytes = atob(encoded);
    check(bytes.length <= 131072 && btoa(bytes) === encoded);
    let offset = 0;
    function uint() {
      let n = 0;
      for (let factor = 1; factor <= 2 ** 49; factor *= 128) {
        check(offset < bytes.length);
        const b = bytes.charCodeAt(offset++);
        n += (b & 127) * factor;
        if (b < 128) {
          check(integer(n) && (factor === 1 || b !== 0));
          return n;
        }
      }
      throw new Error("Invalid timeline integer");
    }

    const skills = player.skills;
    check(duration > 0 && duration <= 86400 && skills.length >= 1 && skills.length <= 192);
    check(uint() === 1 && uint() === skills.length && integer(player.totalDamage));
    const last = Math.min(86399, Math.ceil(duration));
    let meterLeft = player.totalDamage, any = false;
    const result = skills.map(skill => {
      const count = uint();
      check(count <= last + 1 && count * 2 <= bytes.length - offset && integer(skill.totalDamage));
      let second = -1, damageLeft = skill.totalDamage, uses = 0, hits = 0;
      const points = [];
      for (let j = 0; j < count; j++) {
        const header = uint();
        second += 1 + Math.floor(header / 16);
        check(second <= last);
        const [u, h] = countPairs[header & 7] ?? [uint(), uint()];
        const d = uint(), meter = header & 8 ? uint() : d;
        uses += u;
        hits += h;
        check(uses <= 2147483647 && hits <= 2147483647 && d <= damageLeft && meter <= d && meter <= meterLeft);
        damageLeft -= d;
        meterLeft -= meter;
        points.push([second, d, u, h, meter]);
      }
      check(damageLeft === 0);
      any ||= count > 0;
      return points;
    });
    check(offset === bytes.length && any && meterLeft === 0);
    return result;
  }

  function decodeBossHp(encoded, duration) {
    if (!encoded || !(duration > 0 && duration <= 86400)) return null;
    const count = Math.ceil(duration) + 1;
    if (encoded.length !== 4 * Math.ceil(count * 2 / 3)) return null;
    let bytes;
    try { bytes = atob(encoded); } catch { return null; }
    if (bytes.length !== count * 2 || btoa(bytes) !== encoded) return null;
    const samples = new Float32Array(count);
    let observed = false;
    for (let i = 0; i < count; i++) {
      const n = bytes.charCodeAt(i * 2) | bytes.charCodeAt(i * 2 + 1) << 8;
      if (n > 1000 && n !== 65535) return null;
      samples[i] = n === 65535 ? NaN : n / 10;
      observed ||= n !== 65535;
    }
    return observed ? samples : null;
  }

  async function timelineKey(payload) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(payload)));
    return Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2, "0")).join("");
  }

  const recent = new Map();
  async function timelines(record, fetchDetail, signal, onBossHp) {
    const key = record.dpsTimelineToken;
    if (!/^[0-9a-f]{64}$/.test(key ?? "")) return null;
    let entry = recent.get(key);
    if (!entry) {
      const doc = await fetchDetail(key, signal);
      signal.throwIfAborted();
      check(doc.dungeonKey === "dps-analysis" && doc.selectors?.[key] === 1);
      const lines = doc.record.players.map((p, i) => {
        check(p.actorId === i + 1 && (p.dpsTimeline == null || typeof p.dpsTimeline === "string"));
        return p.dpsTimeline ?? null;
      });
      check(lines.length === record.players.length && lines.reduce((n, s) => n + (s?.length || 0), 0) <= 1048576);
      const hp = doc.record.bossHpTimeline;
      if (typeof hp === "string" && hp.length <= 230404 && await timelineKey([lines, hp]) === key) {
        entry = { lines, hp };
      } else {
        check(await timelineKey(lines) === key);
        entry = { lines };
      }
      signal.throwIfAborted();
      recent.set(key, entry);
      if (recent.size > 8) recent.delete(recent.keys().next().value);
    }
    check(entry.lines.length === record.players.length);
    onBossHp?.(decodeBossHp(entry.hp, record.durationSeconds));
    return entry.lines.map((line, i) => {
      try { return decode(line, record.players[i], record.durationSeconds); }
      catch { return null; }
    });
  }

  const names = {
    ko: "DPS 분석", en: "DPS analysis", "zh-TW": "DPS 分析", "ja-JP": "DPS分析",
    "de-DE": "DPS-Analyse", "fr-FR": "Analyse DPS", "es-ES": "Análisis DPS",
    "pt-BR": "Análise de DPS", vi: "Phân tích DPS", "ru-RU": "Анализ DPS", th: "วิเคราะห์ DPS"
  };
  let current, abort, dispose, active = false;
  const get = id => document.getElementById(id);
  function updateNavigation() {
    const basic = get("detail-default-tab"), dps = get("detail-dps-tab");
    basic.hidden = !current || !active;
    dps.hidden = !current || active;
    if (!current) return;
    const analysis = names[current.locale === "th-TH" ? "th" : current.locale] || names.en;
    get("detail-title").textContent = active ? analysis : current.title;
    basic.querySelector("span").textContent = current.title;
    dps.querySelector("span").textContent = analysis;
  }
  function activate(show) {
    abort?.abort();
    dispose?.();
    abort = dispose = null;
    active = show;
    const pane = get("detail-dps-pane");
    pane.replaceChildren();
    const panel = pane.closest(".detail-panel");
    panel.classList.toggle("dps-active", active);
    panel.scrollTop = 0;
    updateNavigation();
    pane.hidden = !show;
    if (show) {
      pane.scrollTop = 0;
      abort = new AbortController();
      void open(current, pane, abort.signal);
    }
  }
  async function open(context, pane, signal) {
    pane.textContent = context.loading;
    pane.setAttribute("aria-busy", "true");
    try {
      let failed = false, bossHp = null;
      const [, timeline] = await Promise.all([
        import("./combat-dps.js?v=20261229-boss-hp"),
        timelines(context.record, context.fetchDetail, signal, samples => { bossHp = samples; }).catch(() => { failed = true; return null; })
      ]);
      if (signal.aborted) return;
      pane.replaceChildren();
      dispose = globalThis.NotMeterCombatDps.mount(pane, { ...context, timeline, bossHp,
        onRetry: failed ? () => activate(true) : null,
        onDetail(index) {
          activate(false);
          context.select(index);
          get("detail-dps-tab").focus({ preventScroll: true });
        }
      });
    } catch {
      if (!signal.aborted) pane.textContent = context.unavailable;
    } finally {
      if (!signal.aborted) pane.removeAttribute("aria-busy");
    }
  }
  function close() {
    if (!current) return;
    current = null;
    activate(false);
    const basic = get("detail-default-tab"), dps = get("detail-dps-tab");
    basic.onclick = dps.onclick = null;
  }
  function sync(context) {
    if (!get("detail-view-tabs")) return;
    const keep = active && current?.record === context?.record;
    const refresh = keep && current.locale !== context.locale;
    if (!keep) close();
    current = context;
    if (!context) return;
    updateNavigation();
    const basic = get("detail-default-tab"), dps = get("detail-dps-tab");
    basic.onclick = () => {
      if (!active) return;
      activate(false);
      context.fit();
      dps.focus({ preventScroll: true });
    };
    dps.onclick = () => {
      if (active) return;
      activate(true);
      basic.focus({ preventScroll: true });
    };
    if (refresh) activate(true);
  }
  globalThis.NotMeterDpsTab = Object.freeze({ sync, close, decode, timelines });
})();
