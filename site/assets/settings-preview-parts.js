(() => {
  "use strict";
  const ns = "http://www.w3.org/2000/svg";
  const jobs = ["Gladiator", "Templar", "Ranger", "Assassin", "Sorcerer", "Cleric", "Elementalist", "Chanter", "Brawler"];
  const korean = ["검성", "수호성", "궁성", "살성", "마도성", "치유성", "정령성", "호법성", "권성"];

  function matrix(node) {
    const raw = node.getAttribute("transform");
    if (!raw) return [1, 0, 0, 1, 0, 0];
    const values = /^matrix\(([^)]+)\)$/.exec(raw)?.[1].trim().split(/[ ,]+/).map(Number);
    if (values?.length !== 6 || !values.every(Number.isFinite)) throw Error("Unsupported preview transform");
    return values;
  }

  function rows(group) {
    const items = Array.from(group.children);
    let top = -1;
    for (const item of items) {
      if (item.localName !== "g") return [];
      const [sx, b, c, sy, , y] = matrix(item);
      if (sx <= 0 || sy <= 0 || b || c || y <= top) return [];
      top = y;
    }
    return items;
  }

  function labels(group) {
    const result = [];
    for (const item of group.querySelectorAll('g[id^="nml_"]')) {
      const value = /^nml_[a-zA-Z0-9]+_([a-zA-Z0-9_-]{1,16000})$/.exec(item.id)?.[1];
      if (!value) continue;
      try {
        const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(
          atob(value.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0))));
        if (data.v === 1 && !data.literal && typeof data.source === "string") result.push(data.source);
      } catch {}
    }
    return result;
  }

  function combatParts(node, meter) {
    const whole = [["combat", node]];
    const themeB = meter.CombatScreenTheme === 1;
    const groggy = meter.ShowPartyGroggy === true;
    const dps = !themeB && meter.ShowPartyDps !== false && meter.PartyDpsOffset == null;
    if (!dps && !groggy) return whole;
    let grid = node;
    if (themeB) {
      const background = node.firstElementChild;
      if (node.children.length !== 1 && !(node.children.length === 2 && background.children.length === 1 &&
          background.firstElementChild.getAttribute("fill-opacity") === "0")) return whole;
      grid = node.lastElementChild;
      if (grid.localName !== "g") return whole;
    }
    const children = Array.from(grid.children);
    if (children.length < 2 || children.length > 4 || children.some(child => child.localName !== "g")) return whole;
    const [body, badge] = children;
    const bodyTop = matrix(body)[5];
    const [,,,, x, y] = matrix(badge);
    const above = [30, 34, 68].includes(bodyTop) && y === 0;
    const below = bodyTop === 0 && y > 34;
    if (!above && !below) return whole;
    const parts = [["combat", body]];
    if (!groggy) {
      if (children.length !== 2 || x < 12 || badge.children.length !== 1 || badge.hasAttribute("clip-path") ||
          (meter.ShowPartyDps == null && !labels(badge).includes("파티 DPS"))) return whole;
      parts.push(["party-dps", badge]);
    } else {
      const paired = dps && meter.ShowPartyDps && children.length === 4;
      if (paired) parts.push(["party-dps", badge]);
      parts.push(["party-groggy", grid, children.slice(paired ? 2 : 1)]);
    }
    return parts;
  }

  function meterParts(scene, original, meter) {
    const result = [];
    let panel = original;
    function peel(id, predicate, stacked = true) {
      const items = stacked ? rows(panel) : Array.from(panel.children);
      if (items.length === 2 && items.every(node => node.localName === "g") && predicate(items[1])) {
        result.unshift([id, items[1]]);
        panel = items[0];
      }
    }
    const idle = scene === "idle";
    const alert = meter.AlertOverlay;
    if (alert?.Enabled && (idle || !alert.AutoHideMode)) {
      if (idle && meter.ShowMeterOnlyDuringCombat) return [["alert-overlay", panel]];
      peel("alert-overlay", () => true);
    }
    if (!idle) {
      peel("pvp", node => labels(node).some(value => /^(공격 통계|방어 통계|\[ (총사령관|1성장교|훈련병) \])$/.test(value)));
      peel("protection-screen", layer => {
        if (!layer.hasAttribute("clip-path") || layer.children.length !== 2 ||
            ![...layer.children].every(child => child.localName === "g")) return false;
        if (matrix(layer.lastElementChild)[0] < 0) return true;
        return meter.ProtectionScreen?.Enabled && meter.ProtectionScreen.Theme >= 4 &&
          [...layer.children].every(child => child.querySelector("path,image,use"));
      }, false);
    }
    const free = meter.AetherStatusPlacement === 1 &&
      ((meter.ShowAetherStatus !== false && (idle || meter.ShowCombatAetherStatus !== false)) ||
       (meter.ShowShugoKeyStatus !== false && (idle || meter.ShowCombatShugoKeyStatus !== false)));
    peel("resource", node => free || (meter.AetherStatusPlacement == null &&
      node.children.length === 1 && node.querySelectorAll("image").length >= 1 &&
      node.querySelectorAll("image").length <= 4 && !labels(node).length && labels(panel.firstElementChild).length > 0));

    if (idle) return [["idle", panel], ...result];
    const enabled = [];
    if (meter.BossHpOverlayEnabled && meter.ShowBossHeader !== false && meter.CombatScreenTheme !== 1) enabled.push("boss-hp");
    if (meter.SelfDebuff?.Enabled) enabled.push("self-debuff");
    if ((meter.SelfDebuff?.SelfBuff ?? meter.SelfBuff)?.Enabled) enabled.push("self-buff");
    if ((meter.SelfDebuff?.PartyStatus ?? meter.PartyStatus)?.Enabled) enabled.push("party-debuff");
    const vitals = meter.PersonalVitals;
    if (vitals?.Enabled && vitals.Opacity !== 0 &&
      (vitals.ShowHp !== false || vitals.ShowMp !== false || vitals.ShowSp !== false)) enabled.push("personal-vitals");
    if (meter.HiddenCube?.Enabled && meter.HiddenCube.Opacity !== 0) enabled.push("hidden-cube");
    if (meter.TargetOverlayEnabled || meter.TargetOverlayShowNpcs || meter.TargetOverlayShowGathering) enabled.push("boss-target");
    if (meter.PvpTarget?.Enabled) enabled.push("pvp-target");
    if (!meter.HideMeterDuringBossCombat) enabled.push("combat");
    const children = rows(panel);
    if (children.length !== enabled.length || !children.length) return [["combat", panel], ...result];
    return [...children.flatMap((child, index) =>
      enabled[index] === "combat" ? combatParts(child, meter) : [[enabled[index], child]]), ...result];
  }

  function assistParts(original, meter, job, region) {
    const result = [];
    let panel = original;
    const index = korean.includes(job) ? korean.indexOf(job) : jobs.indexOf(job);
    const name = jobs[index];
    const local = name === "Assassin" ? meter.ShowAssassinInsigniaOverlay :
      meter[(name === "Elementalist" ? "Spiritmaster" : name) + "Overlay"]?.Enabled;
    const global = meter.GlobalClassOverlays?.[name]?.Enabled;
    const regional = (domestic, world) => region === "WW" ? world : region === "KR" || region === "TW" ? domestic : domestic || world;
    const hasClass = !!(name && regional(local, global));
    const hasAssist = meter.ShowBuffUi || meter.CombatAssistBossTargetEnabled || meter.CombatAssistDirectionAlertEnabled;
    const floater = meter.DamageFloater;
    const mask = floater?.Jobs;
    if (floater?.Enabled && (!mask || (index >= 0 && regional(mask.KoreaTaiwan & (1 << index), mask.Global & (1 << index))))) {
      if (!hasAssist && !hasClass) return [["damage-floater", panel]];
      const stack = rows(panel);
      if (stack.length === 2) {
        result.unshift(["damage-floater", stack[1]]);
        panel = stack[0];
      }
    }
    if (hasClass) {
      if (!hasAssist) return [["class", panel], ...result];
      const stack = rows(panel);
      if (stack.length === 2) {
        result.unshift(["class", stack[1]]);
        panel = stack[0];
      }
    }
    const items = rows(panel);
    if (!items.length) return [["assist", panel], ...result];
    const describe = node => ({ node, text: labels(node), images: node.querySelectorAll("image").length });
    const direction = text => /^(?:× )?(전방|후방|전방·후방) 아님$/.test(text);
    const isTarget = item => item.images <= 1 && item.text.includes("현재 타겟");
    const isDirection = item => !item.images && item.text.some(direction);
    const isAlert = ({ node, text }) => text.some(t => /^(쿨타임 .+ 전|즉시 시전 가능|버프 시작|버프 종료 .+ 전|재사용 권장 시점|분노 [\d,]+ 이하)$/.test(t)) &&
      !text.includes("현재 타겟") && !text.includes("쿨") && !text.includes("파티원") &&
      [...node.children].every(child => matrix(child)[5] > 0);
    function attached(item, depth = 0) {
      if (depth >= 4 || !(item.text.includes("현재 타겟") || item.text.some(direction))) return [item];
      let stack = rows(item.node);
      while (stack.length === 1) stack = rows(stack[0]);
      if (stack.length !== 2) return [item];
      const [first, last] = stack.map(describe);
      if (isTarget(first) && (last.images || isDirection(last))) return [first, ...attached(last, depth + 1)];
      if (first.images && isDirection(last)) return [first, last];
      if (first.text.some(direction) && isAlert(last)) return [...attached(first, depth + 1), last];
      return [item];
    }
    const parts = items.flatMap(node => attached(describe(node)));
    const detected = parts.map(item => {
      if (isTarget(item)) return "boss-target-of-target";
      if (isDirection(item)) return "attack-direction";
      if (isAlert(item)) return "buff-alert";
      return "";
    });
    if (meter.CombatAssistDirectionAlertEnabled && !detected.includes("attack-direction") &&
        !parts.at(-1).images && (parts.length > 1 || !meter.ShowBuffUi)) detected[parts.length - 1] = "attack-direction";
    if (meter.CombatAssistBossTargetEnabled && !detected.includes("boss-target-of-target")) {
      const at = parts.length - (detected.at(-1) === "attack-direction" ? 2 : 1);
      if (at >= 0 && !detected[at] && parts[at].images <= 1 && (at > 0 || !meter.ShowBuffUi)) detected[at] = "boss-target-of-target";
    }
    if (meter.BuffAlertSplitModeEnabled && !detected.includes("buff-alert") && detected.filter(id => !id).length === 2) {
      detected[detected.lastIndexOf("")] = "buff-alert";
    }
    if (detected.filter(id => !id).length > 1) return [["assist", panel], ...result];
    const lists = [];
    for (const [i, item] of parts.entries()) {
      if (detected[i]) {
        lists.push([detected[i], item.node]);
        continue;
      }
      const split = meter.BuffSplitModeEnabled && meter.BuffUiTheme !== 2 && !meter.BuffDisplayMode;
      const children = split ? rows(item.node) : [];
      if (children.length === 2) lists.push(["buff", children[0]], ["cooldown", children[1]]);
      else {
        const buff = meter.BuffDisplayMode === 1 || (split && item.text.includes("버프"));
        const cooldown = meter.BuffDisplayMode === 2 || (split && item.text.includes("쿨"));
        lists.push([buff !== cooldown ? (buff ? "buff" : "cooldown") : "assist", item.node]);
      }
    }
    return [...lists, ...result];
  }

  function bounds(node, viewport) {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    const pathBoxes = new Map();
    function pathBox(path) {
      if (pathBoxes.has(path)) return pathBoxes.get(path);
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const tokens = (path.getAttribute("d") || "").match(/[MLCQAz]|-?\d*\.?\d+(?:[eE][+-]?\d+)?/g) || [];
      let arc = false;
      for (let i = 0; i < tokens.length;) {
        if (/^[MLCQAz]$/.test(tokens[i])) {
          arc = tokens[i++] === "A";
          continue;
        }
        const r = arc ? 2 * Math.max(+tokens[i], +tokens[i + 1]) : 0;
        if (arc) i += 5;
        const x = +tokens[i++], y = +tokens[i++];
        x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r);
        x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r);
      }
      const box = [x0, y0, x1, y1];
      pathBoxes.set(path, box);
      return box;
    }
    function visit(item, parent, depth, blur = 0) {
      if (depth > 64) throw Error("Invalid preview depth");
      const transform = item.hasAttribute("transform") ? parent.multiply(new DOMMatrix(matrix(item))) : parent;
      const kind = item.localName;
      if (kind === "g") {
        const filter = /^url\(#(\w+)\)$/.exec(item.getAttribute("filter"));
        const shadow = filter && item.ownerDocument.getElementById(filter[1])?.firstElementChild;
        if (shadow?.localName === "feDropShadow") {
          const radius = 3 * +shadow.getAttribute("stdDeviation") +
            Math.max(Math.abs(+shadow.getAttribute("dx")), Math.abs(+shadow.getAttribute("dy")));
          blur += radius * Math.max(Math.hypot(transform.a, transform.b), Math.hypot(transform.c, transform.d));
        }
        for (const child of item.children) visit(child, transform, depth + 1, blur);
        return;
      }
      let x0, x1, y0, y1;
      if (kind === "use" || kind === "path") {
        const source = kind === "use" ? item.ownerDocument.getElementById(item.getAttribute("href")?.slice(1)) : item;
        if (source?.localName !== "path") throw Error("Invalid preview path");
        [x0, y0, x1, y1] = pathBox(source);
        if (!Number.isFinite(x0)) return;
      } else if (kind === "image") {
        x0 = +item.getAttribute("x"); y0 = +item.getAttribute("y");
        x1 = x0 + +item.getAttribute("width"); y1 = y0 + +item.getAttribute("height");
      } else if (kind === "text") {
        const size = +item.getAttribute("font-size");
        const x = +item.getAttribute("x"), y = +item.getAttribute("y");
        const width = size * item.textContent.length;
        x0 = x - width; x1 = x + width; y0 = y - size; y1 = y + size;
      } else throw Error("Unsupported preview element");
      const stroke = +item.getAttribute("stroke-width") || 0;
      for (const x of [x0 - stroke, x1 + stroke]) for (const y of [y0 - stroke, y1 + stroke]) {
        const a = transform.a * x + transform.c * y + transform.e;
        const b = transform.b * x + transform.d * y + transform.f;
        left = Math.min(left, a - blur); right = Math.max(right, a + blur);
        top = Math.min(top, b - blur); bottom = Math.max(bottom, b + blur);
      }
    }
    visit(node, new DOMMatrix(), 0);
    left = Math.max(0, Math.floor(left - 4)); top = Math.max(0, Math.floor(top - 4));
    right = Math.min(viewport[2], Math.ceil(right + 4)); bottom = Math.min(viewport[3], Math.ceil(bottom + 4));
    if (!(right > left && bottom > top)) throw Error("Empty preview");
    return [left, top, +(right - left).toFixed(3), +(bottom - top).toFixed(3)];
  }

  function extract(root, node, id, children) {
    const viewport = root.getAttribute("viewBox").trim().split(/[ ,]+/).map(Number);
    if (viewport.length !== 4 || viewport[0] || viewport[1] || !viewport.every(Number.isFinite)) throw Error("Invalid preview size");
    const result = root.cloneNode(false);
    result.append(root.firstElementChild.cloneNode(true));
    let subtree = node.cloneNode(!children);
    if (children) for (const child of children) subtree.append(child.cloneNode(true));
    for (let parent = node.parentElement; parent !== root; parent = parent.parentElement) {
      const group = parent.cloneNode(false);
      group.append(subtree);
      subtree = group;
    }
    result.append(subtree);
    let rect;
    try { rect = bounds(subtree, viewport); }
    catch { rect = viewport; }
    result.setAttribute("viewBox", rect.join(" "));
    for (const [index, key] of ["width", "height"].entries()) {
      const size = +root.getAttribute(key) * rect[index + 2] / viewport[index + 2];
      if (!(size > 0 && Number.isFinite(size))) throw Error("Invalid preview extent");
      result.setAttribute(key, String(Math.max(1, Math.round(size * 1000) / 1000)));
    }
    return { id, svg: new XMLSerializer().serializeToString(result) };
  }

  function split(svgText, scene, meter, job, region) {
    if (!svgText) return [];
    const original = [{ id: scene, svg: svgText }];
    if (typeof svgText !== "string" || !["idle", "combat", "assist"].includes(scene) ||
        svgText.length > 8 * 1024 * 1024 || !/^<svg[\s>]/.test(svgText) || /<!DOCTYPE|<!ENTITY/i.test(svgText)) return original;
    try {
      const root = new DOMParser().parseFromString(svgText, "image/svg+xml").documentElement;
      if (root.namespaceURI !== ns || root.localName !== "svg" || root.querySelector("parsererror") ||
          root.children.length !== 2 || root.firstElementChild.localName !== "defs") return original;
      const outer = root.lastElementChild, inner = outer.firstElementChild, panel = inner?.firstElementChild;
      if (outer.children.length !== 1 || inner?.children.length !== 1 ||
          [outer, inner, panel].some(item => item?.localName !== "g")) return original;
      const layers = scene === "assist" ? assistParts(panel, meter || {}, job, region) : meterParts(scene, panel, meter || {});
      if (layers.length === 1) return [{ id: layers[0][0], svg: svgText }];
      if (new Set(layers.map(([id]) => id)).size !== layers.length) return original;
      return layers.map(([id, node, children]) => extract(root, node, id, children));
    } catch {
      return original;
    }
  }

  globalThis.NotMeterPreviewParts = Object.freeze({ split });
})();
