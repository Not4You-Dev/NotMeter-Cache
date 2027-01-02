(() => {
  "use strict";
  const base = new URL("./", document.currentScript.src);
  const pinned = new URL("../", new URL(window.NotMeterI18n?.catalogBase || "./assets/locales/", document.baseURI));
  const languages = {
    ko: ["ko-KR", "스탯 정보", "종족 이해도", "만신전", "잠금", "잠금 해제"],
    en: ["en-US", "Stat Info", "Genus Insight", "Pantheon", "Locked", "Unlocked"],
    "zh-TW": ["zh-TW", "能力值資訊", "種族理解度", "萬神殿", "已鎖定", "未鎖定"],
    "ja-JP": ["ja-JP", "ステータス情報", "種族理解度", "万神殿", "ロック中", "未ロック"],
    "de-DE": ["de-DE", "Attribut-Details", "Spezieskenntnis", "Pantheon", "Gesperrt", "Nicht gesperrt"],
    "fr-FR": ["fr-FR", "Infos sur les stats", "Perception d'espèce", "Panthéon", "Verrouillé", "Déverrouillé"],
    "es-ES": ["es-ES", "Información de estadísticas", "Comprensión de raza", "Panteón", "Bloqueado", "Desbloqueado"],
    "pt-BR": ["pt-BR", "Informação de Atributos", "Compreensão do Tipo", "Panteão", "Bloqueado", "Desbloqueado"],
    "ru-RU": ["ru-RU", "Показатели персонажа", "Знание о видах", "Пантеон", "Заблокировано", "Не заблокировано"],
    "vi-VN": ["vi-VN", "Thông tin chỉ số", "Hiểu biết chủng loài", "Điện Vạn Thần", "Đã khóa", "Chưa khóa"]
  };
  const phrases = lang => Object.hasOwn(languages, lang) ? languages[lang] : languages.en;
  const wingTitles = { ko: "날개", en: "Wings", "zh-TW": "翅膀", "ja-JP": "翼", "de-DE": "Flügel",
    "fr-FR": "Ailes", "es-ES": "Alas", "pt-BR": "Asas", "ru-RU": "Крылья", "vi-VN": "Cánh" };
  const label = (tab, lang) => tab === "wings" ? wingTitles[lang] || wingTitles.en
    : phrases(lang)[["stats", "insight", "pantheon"].indexOf(tab) + 1];
  const list = values => Array.isArray(values) ? values : [];
  const cache = new Map();
  const selections = new WeakMap();

  function state(snapshot) {
    if (!selections.has(snapshot)) selections.set(snapshot, { closed: new Set() });
    return selections.get(snapshot);
  }

  function available(tab, snapshot) {
    if (tab === "stats") return !!snapshot?.Sheet?.Values;
    if (tab === "insight") return !!snapshot?.Insight?.Families && list(snapshot.Insight.Pages).length > 0;
    if (tab === "pantheon") return Array.isArray(snapshot?.Pantheon?.Pages);
    if (tab === "wings") return Array.isArray(snapshot?.Wings?.Entries);
    return false;
  }

  function load(file) {
    if (!cache.has(file)) {
      const version = file === "icons/buff-icons" ? "?v=20270102-salvation"
        : file === "character-qr-details/catalog" ? "?v=20261230-client"
        : file.startsWith("character-qr-details/") ? "?v=20261223-pantheon-wings" : "";
      const url = new URL(file + ".json" + version, file.startsWith("global-details/") ? pinned : base);
      cache.set(file, fetch(url, { credentials: "omit", referrerPolicy: "no-referrer" })
        .then(response => {
          if (!response.ok) throw new Error("Missing character details catalog");
          return response.json();
        }).catch(error => { cache.delete(file); throw error; }));
    }
    return cache.get(file);
  }

  function el(tag, style, text) {
    const node = document.createElement(tag);
    if (style) node.className = "cqd-" + style;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(style, text, click) {
    const b = el("button", style, text);
    b.type = "button";
    b.addEventListener("click", click);
    return b;
  }

  function selected(group, index) {
    Array.from(group.children).forEach((node, i) => node.setAttribute("aria-pressed", i === index));
  }

  function position(node, x, y, size) {
    node.style.left = (100 * x / size) + "%";
    node.style.top = (100 * y / size) + "%";
  }

  function tile(style, index, columns, rows) {
    const icon = el("span", style);
    icon.style.backgroundSize = columns * 100 + "% " + rows * 100 + "%";
    icon.style.backgroundPosition = 100 * (index % columns) / (columns - 1) + "% " +
      100 * Math.floor(index / columns) / Math.max(1, rows - 1) + "%";
    return icon;
  }

  function row(name, value) {
    const cell = el("div", "pair");
    cell.append(el("span", "name", name), el("strong", "value", value));
    return cell;
  }

  function pages(numbers, active, current, text, change, presets) {
    const strip = el("div", "pages");
    const group = el("div", "segments");
    if (!presets && active > 0 && numbers.includes(active)) strip.append(el("span", "current", text + " " + active));
    numbers.forEach((page, i) => {
      const b = button("page", page || text, () => {
        selected(group, i);
        change(page);
      });
      if (page === active) {
        b.setAttribute("aria-current", "true");
        if (presets && page) b.title = text + " " + page;
      }
      if (presets && !presets.some(p => p.Page === page)) b.classList.add("cqd-unpopulated");
      if (!page) b.classList.add("cqd-unnumbered");
      group.append(b);
    });
    selected(group, Math.max(0, numbers.indexOf(current)));
    strip.append(group);
    return strip;
  }

  function domesticOption(data, locale, region, entry, family, slot) {
    if (region !== "KR" && region !== "TW" || family < 2 || family > 6 ||
        entry?.Active !== true || !Number.isInteger(entry.Stat) || entry.Stat <= 592 || data.Locales[locale].Stats[entry.Stat] ||
        !Number.isInteger(entry.Grade) || entry.Grade < (family === 6 ? 1 : 4) || entry.Grade > 5 ||
        !Number.isInteger(entry.Value)) return;
    return data.DomesticOptions?.find(candidate => {
      const [min, max] = candidate.Ranges[entry.Grade - 1];
      return candidate.Slots.includes(slot + 1) && entry.Value >= min && entry.Value <= max;
    });
  }

  function renderInsight(root, data, snapshot, lang) {
    const [locale, , , , locked, unlocked] = phrases(lang);
    const t = data.Locales[locale];
    const { ActivePage, Pages, Families } = snapshot.Insight;
    const limits = data.Experience[snapshot.Profile.Key.Region === "WW" ? "WW" : "KR"];
    const percentage = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const familyBar = el("div", "families");
    const panel = el("section", "insight");
    const memory = state(snapshot);
    let page = memory.insight ?? (Pages.includes(ActivePage) ? ActivePage : Pages[0]);
    let family = memory.family ?? 2;
    const slots = id => list(Families[id]?.Panels?.[page]);
    const grade = n => Number.isInteger(n) && n >= 1 && n <= 6 ? String(n) : "0";

    function show() {
      selected(familyBar, family - 2);
      const { Level: level, Experience: exp } = Families[family] || {};
      const required = limits[level - 1];
      const number = value => Number(value).toLocaleString(locale);
      const progress = level === 10 ? "LV10 (MAX)" : required ? "LV" + level + "   " + number(exp) + " / " + number(required) : "—";
      const title = row(t.Heading.replace("{0}", t.Families[family - 2]), progress);
      const track = el("div", "track");
      const fill = el("div", "fill");
      const percent = level === 10 ? 100 : required ? Math.max(0, Math.min(100, exp / required * 100)) : 0;
      fill.style.width = percent + "%";
      track.append(fill);
      panel.replaceChildren(title, track, el("h4", "section", t.Effects));
      const effects = slots(family);
      for (let i = 0; i < 9; i++) {
        const entry = effects[i];
        const active = entry?.Active && entry.Stat > 0;
        const option = domesticOption(data, locale, snapshot.Profile.Key.Region, entry, family, i);
        const value = !active ? "—" : option || data.Percent.includes(entry.Stat) ? percentage.format(entry.Value / 100) + "%" : entry.Value;
        const pair = row(active ? t.Stats[entry.Stat] || option?.Names?.[locale] || "—" : "—", value);
        pair.dataset.grade = grade(active && entry.Grade);
        const lock = el("span", "lock");
        if (entry?.Locked) lock.classList.add("cqd-locked");
        lock.setAttribute("role", "img");
        lock.setAttribute("aria-label", entry?.Locked ? locked : unlocked);
        pair.prepend(lock);
        panel.append(pair);
      }
    }

    function drawFamilies() {
      familyBar.replaceChildren();
      t.Families.forEach((name, index) => {
        const id = index + 2;
        const choice = button("family", null, () => { memory.family = family = id; show(); });
        const emblem = el("span", "medallion");
        emblem.append(tile("emblem", index, 5, 1));
        slots(id).slice(0, 9).forEach((entry, slot) => {
          if (!entry?.Active || !entry.Grade) return;
          const gem = el("i", "gem");
          const angle = (-60 - 30 * slot) * Math.PI / 180;
          position(gem, 33.1 + 22.2 * Math.cos(angle), 34.5 + 23 * Math.sin(angle), 68);
          gem.dataset.grade = grade(entry.Grade);
          emblem.append(gem);
        });
        choice.append(emblem, el("span", "family-name", name));
        familyBar.append(choice);
      });
      show();
    }

    const content = el("div", "insight-content");
    content.append(familyBar, panel);
    root.append(pages(Pages, ActivePage, page, t.Using, n => { memory.insight = page = n; drawFamilies(); }), content);
    drawFamilies();
  }

  function renderPantheon(root, data, snapshot, lang, format) {
    const locale = phrases(lang)[0];
    const catalog = data.pantheon;
    const t = catalog.labels[locale];
    const stats = data.sheet.Labels[locale].Stats;
    const using = data.insight.Locales[locale].Using;
    const { ActivePage, Pages } = snapshot.Pantheon;
    const memory = state(snapshot);
    const id = snapshot.Profile.Key.Region === "WW" ? "GlobalId" : "RegionalId";
    const items = new Map(catalog.items.filter(item => item[id]).map(item => [item[id], item]));
    const effects = data.sheet.Groups.find(g => g.Key === "Conqueror").Rows;
    const centers = [[777,157],[867,247],[952,457],[952,572],[867,777],[772,872],
      [247,872],[152,777],[72,572],[72,452],[157,247],[247,157],[347,342],[347,682],[677,682],[677,342],[512,512]];
    const layout = el("div", "split");
    const stage = el("div", "stage");
    const board = el("div", "pantheon");
    const totals = el("section", "totals");
    const effectsList = el("div", "effects");
    const artwork = item => tile("art", item.Tile, catalog.columns, catalog.rows);
    const tip = el("div", "tip");
    tip.setAttribute("role", "tooltip");
    tip.hidden = true;
    let hovered = null;

    function hide() {
      hovered = null;
      tip.hidden = true;
    }

    function appendEffects(container, values) {
      for (const [key, value] of values) {
        const effect = effects.find(e => e.Id === key);
        container.append(row(stats[key], format(value, effect.Percent)));
      }
    }

    function attach(cell, item, values) {
      const name = item.Names[locale] || item.Names["en-US"];
      cell.setAttribute("aria-label", [name, ...Array.from(values, ([k, v]) => stats[k] + " " + v)].join(", "));
      function open() {
        if (cell === hovered) return;
        hovered = cell;
        const header = el("div", "item");
        header.append(artwork(item), el("strong", "item-name", name));
        tip.dataset.grade = item.Grade;
        tip.replaceChildren(header, el("h4", "section", t.EffectTab));
        if (values.size) appendEffects(tip, values);
        else tip.append(el("p", "note", t.EmptyItemEffects));
        tip.hidden = false;
        const target = cell.getBoundingClientRect();
        const parent = root.getBoundingClientRect();
        const bounds = (root.closest(".cqr-content") || root.closest("dialog") || root).getBoundingClientRect();
        const x = target.right + 12 + tip.offsetWidth < bounds.right ? target.right + 12 : target.left - 12 - tip.offsetWidth;
        const y = target.top + (target.height - tip.offsetHeight) / 2;
        tip.style.left = Math.max(bounds.left + 8, Math.min(x, bounds.right - 8 - tip.offsetWidth)) - parent.left + "px";
        tip.style.top = Math.max(Math.max(0, bounds.top) + 8, Math.min(y, Math.min(innerHeight, bounds.bottom) - 8 - tip.offsetHeight)) - parent.top + "px";
      }
      cell.addEventListener("pointerenter", open);
      cell.addEventListener("pointerleave", hide);
      cell.addEventListener("focus", open);
      cell.addEventListener("blur", hide);
      cell.addEventListener("keydown", event => {
        if (event.key === "Escape" && !tip.hidden) {
          event.preventDefault();
          event.stopPropagation();
          hide();
        }
      });
    }

    function show(page) {
      memory.pantheon = page;
      hide();
      board.replaceChildren();
      const slots = list(Pages.find(p => p.Page === page)?.Slots);
      const sums = new Map();
      centers.forEach(([x, y], index) => {
        const type = index < 12 ? "Frame" : index === 16 ? "Large" : "Small";
        const entry = slots.find(slot => slot.Slot === index + 1);
        const item = items.get(entry?.ItemId);
        const valid = item?.Type === type;
        const cell = el(valid ? "button" : "span", "slot");
        cell.dataset.type = type;
        position(cell, x, y, 1024);
        if (valid) {
          cell.type = "button";
          cell.dataset.grade = item.Grade;
          cell.append(artwork(item));
          const values = new Map();
          for (const { Id: key } of effects) {
            const amount = item.Effects[key];
            if (!Number.isFinite(amount)) continue;
            values.set(key, amount);
            sums.set(key, (sums.get(key) || 0) + amount);
          }
          attach(cell, item, values);
        } else if (entry?.ItemId) cell.textContent = "?";
        board.append(cell);
      });
      effectsList.replaceChildren();
      if (!sums.size) effectsList.append(el("p", "note", t.EmptyEffects));
      appendEffects(effectsList, sums);
    }

    const numbers = ActivePage === 0 ? [0, 1, 2, 3, 4, 5] : [1, 2, 3, 4, 5];
    const current = memory.pantheon ?? ActivePage;
    totals.append(pages(numbers, ActivePage, current, using, show, Pages), el("h3", "section", t.EffectTitle), effectsList);
    stage.append(board);
    layout.append(stage, totals);
    root.append(layout, tip);
    show(current);
  }

  function renderWings(root, data, snapshot, locale) {
    const local = names => names[locale] || names["en-US"];
    const text = Object.fromEntries(Object.entries(data.labels).map(([key, names]) => [key, local(names)]));
    const { EquippedId, AppearanceId, Entries } = snapshot.Wings;
    const catalog = snapshot.Profile.Key.Region === "WW" ? data.ww : data.kr;
    const grades = ["Common", "Rare", "Legend", "Unique", "Special"];
    const items = new Map();
    const sums = new Map();
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
    let complete = true;
    for (const { Id, Level } of Entries) {
      if (items.has(Id)) continue;
      const record = catalog[Id];
      const wing = data.items[record?.style];
      const owned = wing?.owned[Level];
      if (!owned) complete = false;
      for (const [key, amount] of Object.entries(owned || {})) sums.set(key, (sums.get(key) || 0) + amount);
      const equipped = Id === EquippedId;
      const appearance = !equipped && Id === AppearanceId;
      items.set(Id, {
        id: Id, level: Level, order: record?.order ?? Infinity, grade: wing?.grade || "",
        tile: wing?.tile, name: wing ? local(wing.names) : text.Unknown,
        equip: wing?.equip, owned, equipped, appearance
      });
    }

    const layout = el("div", "wings");
    const left = el("section", "wing-panel");
    const right = el("section", "wing-panel");
    const heading = el("h3", "section", text.Wings);
    heading.append(el("span", "value", number.format(items.size)));
    const collection = el("div", "wing-list");
    const totals = el("div", "wing-totals");
    totals.tabIndex = 0;
    totals.setAttribute("aria-label", text.TotalOwnedEffects);
    left.append(heading, collection);
    right.append(el("h3", "section", text.TotalOwnedEffects), totals);
    layout.append(left, right);
    const tip = el("div", "tip");
    tip.classList.add("cqd-wing-tip");
    tip.id = "cqd-wing-tip";
    tip.setAttribute("role", "tooltip");
    const floating = typeof tip.showPopover === "function";
    if (floating) tip.popover = "auto";
    tip.hidden = true;
    root.append(layout, tip);

    function title(node, item) {
      node.dataset.grade = item.grade;
      if (item.equipped) node.dataset.equipped = "true";
      if (item.tile >= 0) node.append(tile("wing-icon", item.tile, data.columns, data.rows));
      const details = el("span", "wing-description");
      if (item.equipped || item.appearance)
        details.append(el("span", "wing-status", item.equipped ? text.Equipped : text.Appearance));
      const name = el("strong", "wing-name", item.name);
      if (item.level > 0) name.prepend(el("span", "value", "+" + number.format(item.level) + " "));
      details.append(name);
      node.append(details);
    }

    function effects(node, entries, empty) {
      if (!entries.length) node.append(el("p", "note", empty));
      for (const [key, value] of entries) {
        const { Names, Percent } = data.stats[key];
        node.append(row(local(Names), Percent ? number.format(value / 100) + "%" : number.format(value)));
      }
    }

    let active;
    function close() {
      if (!active) return;
      active.removeAttribute("aria-describedby");
      active = null;
      if (floating && tip.matches(":popover-open")) tip.hidePopover();
      tip.hidden = true;
    }
    function show(cell, item) {
      if (active === cell || !root.isConnected) return;
      close();
      active = cell;
      const header = el("div", "wing-header");
      title(header, item);
      tip.dataset.grade = item.grade;
      tip.replaceChildren(header, el("h4", "section", text.EquipEffects));
      effects(tip, Object.entries(item.equip || {}), item.equip ? text.NoEquipEffects : "—");
      tip.append(el("h4", "section", text.OwnedEffects));
      effects(tip, Object.entries(item.owned || {}), item.owned ? text.NoOwnedEffects : "—");
      cell.setAttribute("aria-describedby", tip.id);
      tip.hidden = false;
      if (floating) tip.showPopover();
      positionTip();
    }
    function positionTip() {
      const rect = active.getBoundingClientRect();
      const listBounds = collection.getBoundingClientRect();
      if (rect.bottom <= listBounds.top || rect.top >= listBounds.bottom) return close();
      const parent = root.getBoundingClientRect();
      const bounds = floating ? (root.closest("dialog") || root).getBoundingClientRect() : parent;
      const x = Math.min(rect.right + 12, Math.min(innerWidth, bounds.right) - tip.offsetWidth - 8);
      const upper = Math.max(8, parent.top);
      const lower = Math.min(innerHeight - 8, parent.bottom) - tip.offsetHeight;
      const y = upper <= lower ? Math.max(upper, Math.min(rect.top, lower))
        : rect.top + (rect.height - tip.offsetHeight) / 2;
      tip.style.left = Math.max(8, x) - (floating ? 0 : parent.left) + "px";
      tip.style.top = Math.max(8, Math.min(y, innerHeight - tip.offsetHeight - 8)) - (floating ? 0 : parent.top) + "px";
    }

    if (floating) tip.addEventListener("beforetoggle", event => {
      if (event.newState === "closed" && active) {
        active.removeAttribute("aria-describedby");
        active = null;
      }
    });
    const grade = item => item.grade ? grades.indexOf(item.grade) : grades.length;
    const sorted = [...items.values()].sort((a, b) => b.equipped - a.equipped || b.appearance - a.appearance ||
      b.level - a.level || grade(a) - grade(b) || a.order - b.order || a.id - b.id);
    for (const item of sorted) {
      const cell = button("wing", null, () => show(cell, item));
      title(cell, item);
      cell.addEventListener("pointerenter", () => show(cell, item));
      cell.addEventListener("pointerleave", () => { if (active === cell) close(); });
      cell.addEventListener("focus", () => show(cell, item));
      cell.addEventListener("blur", () => { if (active === cell) close(); });
      collection.append(cell);
    }
    collection.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !active) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    });
    collection.addEventListener("scroll", () => {
      if (!active) return;
      if (active.matches(":focus-visible, :hover")) positionTip();
      else close();
    }, { passive: true });
    const values = [...sums].sort(([a], [b]) => data.stats[a].Order - data.stats[b].Order);
    effects(totals, complete ? values : [], complete ? text.NoOwnedEffects : text.Unknown);
  }

  async function buffs(root, data, ids, lang, global) {
    const locale = Object.hasOwn(languages, lang) && lang !== "vi-VN" ? lang : "en";
    const icons = await load(global ? "global-details/icons" : "icons/buff-icons");
    const translated = global || !["ko", "en", "zh-TW"].includes(locale)
      ? await load("global-details/" + locale).catch(() => null) : null;
    const includes = new Set(global ? data.global : data.codes);
    const nameKey = locale === "ko" ? "namesKo" : locale === "zh-TW" ? "namesZhTw" : "namesEn";
    const nameIndex = locale === "ko" ? 0 : locale === "zh-TW" ? 2 : 1;
    for (const id of ids) {
      if (!includes.has(id) || id === 11021) continue;
      const extra = global ? null : data.supplements[id];
      const index = global ? icons.buffs[id] : icons.icons[extra?.[3]?.replace(/\.png$/, "") || icons.codes[id]];
      if (!Number.isInteger(index)) continue;
      const icon = tile(global ? "global-buff" : "buff", index, icons.columns, icons.rows);
      const image = new URL(global ? "global-details/icons.webp" : "icons/buff-atlas.png?v=20261223-client-141", pinned);
      icon.style.backgroundImage = 'url("' + image.href + '")';
      const name = extra?.[nameIndex] || translated?.buffs?.[id] || icons[nameKey]?.[id] || String(id);
      icon.setAttribute("role", "img");
      icon.setAttribute("aria-label", name);
      icon.title = name;
      root.append(icon);
    }
  }

  function dial(rows, names, statValue) {
    const diagram = el("div", "dial");
    const inner = [[348,202],[462,260],[234,364],[234,260],[462,364],[348,419]];
    const outer = [[225,92],[141,179],[108,302],[141,421],[225,513]];
    for (const { Id: id } of rows) {
      const basic = id <= 6;
      const mirror = id > 12;
      const [x, y] = basic ? inner[id - 1] : outer[id - (mirror ? 13 : 7)];
      const mark = el("div", basic ? "basic" : "divine");
      mark.style.left = 100 * (mirror ? 696 - x : x) / 696 + "%";
      mark.style.top = 100 * y / 609 + "%";
      mark.append(tile("glyph", id - (mirror ? 2 : 1), 4, 4));
      const value = statValue(id);
      if (basic) mark.append(el("span", "name", names[id]));
      mark.append(el("strong", "value", value));
      mark.setAttribute("role", "img");
      mark.setAttribute("aria-label", names[id] + " " + value);
      diagram.append(mark);
    }
    return diagram;
  }

  function directionalRows(data, snapshot, locale) {
    const region = snapshot.Profile.Key.Region;
    const insight = snapshot.Insight;
    if (region !== "KR" && region !== "TW" || !insight?.Families) return [];
    const idsByStat = new Map();
    for (let family = 2; family <= 6; family++) {
      const panels = insight.Families[family]?.Panels;
      if (!panels) continue;
      for (const page of list(insight.Pages)) {
        list(panels[page]).forEach((entry, slot) => {
          const option = domesticOption(data.insight, locale, region, entry, family, slot);
          if (!option || !["AmplifyFrontBackAttack", "DecreaseFrontBackAttack"].includes(option.Stat)) return;
          if (!idsByStat.has(option.Stat)) idsByStat.set(option.Stat, new Set());
          idsByStat.get(option.Stat).add(entry.Stat);
        });
      }
    }
    const rows = [];
    for (const option of list(data.insight.DomesticOptions)) {
      const ids = idsByStat.get(option.Stat);
      if (ids?.size !== 1) continue;
      const [id] = ids;
      if (Array.from(idsByStat.values()).some(other => other !== ids && other.has(id))) continue;
      if (data.sheet.Labels[locale].Stats[id] || !Number.isFinite(snapshot.Sheet.Values[id])) continue;
      rows.push({ Id: id, Name: option.Names[locale], Percent: true });
    }
    return rows;
  }

  async function renderStats(root, data, snapshot, lang, format) {
    const memory = state(snapshot);
    const locale = phrases(lang)[0];
    const t = data.sheet.Labels[locale];
    const { Buffs, Values, Complete } = snapshot.Sheet;
    const global = snapshot.Profile.Key.Region === "WW";
    const fighter = snapshot.Profile.Key.Job === "권성" || Object.hasOwn(Values, 575);
    const groups = data.sheet.Groups.map(group => ({
      key: group.Key,
      rows: group.Rows.filter(r => (!r.RegionalOnly || !global) && (!r.FighterOnly || fighter))
    }));
    groups.find(group => group.key === "Attack")?.rows.push(...directionalRows(data, snapshot, locale));
    const strip = el("div", "buffs");
    const tabs = el("div", "segments");
    const bar = el("div", "stat-bar");
    const primary = el("div", "main");
    const content = el("div", "stat-content");
    const advanced = el("div", "advanced");
    const label = el("label", "filter");
    const filter = el("input", "effective");
    filter.type = "checkbox";
    filter.checked = !!memory.effective;
    label.append(filter, document.createTextNode(t.EffectiveOnly));
    function show(detail) {
      memory.detail = detail;
      selected(tabs, Number(detail));
      primary.hidden = detail;
      label.hidden = advanced.hidden = !detail;
      content.scrollTop = 0;
    }
    tabs.append(button("mode", t.MainStat, () => show(false)), button("mode", t.Detail, () => show(true)));
    bar.append(tabs, label);
    root.append(strip, bar);
    const count = Object.keys(Values).length;
    const partial = !Complete || groups.some(g => g.rows.some(r => !Number.isFinite(Values[r.Id])));
    if (!count || partial) root.append(el("p", "note", count ? t.Partial : t.Missing));
    const statValue = (id, percent) => format(Values[id], percent);
    const statRow = stat => stat.Name ? row(stat.Name, statValue(stat.Id, false) + "%")
      : row(t.Stats[stat.Id], statValue(stat.Id, stat.Percent));
    const summary = el("section", "rows");
    summary.setAttribute("aria-label", t.BookMark);
    summary.append(...groups[2].rows.map(statRow));
    const frame = el("div", "dial-frame");
    frame.append(dial(groups[0].rows.concat(groups[1].rows), t.Stats, statValue));
    primary.append(frame, summary);
    const sections = groups.slice(3).map(group => {
      const section = el("details", "group");
      const rows = el("div", "rows");
      section.open = !memory.closed.has(group.key);
      section.addEventListener("toggle", () => {
        if (section.open) memory.closed.delete(group.key);
        else memory.closed.add(group.key);
      });
      section.append(el("summary", "section", t[group.key]), rows);
      const cells = group.rows.map(statRow);
      rows.append(...cells);
      advanced.append(section);
      return () => {
        cells.forEach((cell, index) => { cell.hidden = filter.checked && !Values[group.rows[index].Id]; });
        section.hidden = cells.every(cell => cell.hidden);
      };
    });
    function refreshRows() {
      memory.effective = filter.checked;
      sections.forEach(refresh => refresh());
    }
    filter.addEventListener("change", refreshRows);
    refreshRows();
    content.append(primary, advanced);
    root.append(content);
    show(!!memory.detail);
    if (list(Buffs).length) await buffs(strip, data, Buffs, lang, global).catch(() => {});
  }

  async function render(root, tab, snapshot, lang) {
    const content = el("div", "content");
    root.replaceChildren(content);
    if (!available(tab, snapshot)) return;
    const data = await load(tab === "wings" ? "character-qr-details/wings" : "character-qr-details/catalog");
    if (content.parentNode !== root) return;
    const locale = phrases(lang)[0];
    if (tab === "wings") return renderWings(content, data, snapshot, locale);
    const numbers = [2, 1].map(maximumFractionDigits =>
      new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits }));
    const format = (value, percent) => Number.isFinite(value)
      ? numbers[percent ? 1 : 0].format(value) + (percent ? "%" : "") : "—";
    if (tab === "insight") renderInsight(content, data.insight, snapshot, lang);
    if (tab === "pantheon") renderPantheon(content, data, snapshot, lang, format);
    if (tab === "stats") await renderStats(content, data, snapshot, lang, format);
  }

  window.NotMeterCharacterQrDetails = Object.freeze({
    render, label, available,
    using: async lang => (await load("character-qr-details/catalog")).insight.Locales[phrases(lang)[0]].Using
  });
})();
