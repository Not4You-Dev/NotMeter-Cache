(() => {
  "use strict";

  const base = new URL("./character-qr-gear/", document.currentScript.src);
  const version = new URL(document.currentScript.src).search;
  const imagePath = /^https:\/\/assets\.playnccdn\.com\/static-aion2-gamedata\/resources\/(?:[\w-]+\/)*[\w-]+\.png$/i;
  const stoneIcon = new URL("../character-stone.png", base).href;
  const list = values => Array.isArray(values) ? values.filter(Boolean) : [];
  const text = value => typeof value === "string" || typeof value === "number" ? String(value) : "";
  const key = value => text(value).normalize("NFKC").trim().replace(/[’‘ʼ`]/g, "'").replace(/\s+/g, " ").toLowerCase();
  let catalog;
  const languages = new Map();
  let sequence = 0;
  const sessions = new WeakMap();

  function el(tag, style, value) {
    const node = document.createElement(tag);
    if (style) node.className = style.split(" ").map(word => "cqg-" + word).join(" ");
    if (value != null) node.textContent = text(value);
    return node;
  }

  async function load(file) {
    const response = await fetch(new URL(file + ".json" + version, base), { credentials: "omit" });
    if (!response.ok) throw new Error("Missing character equipment catalog");
    return response.json();
  }

  function translations(language) {
    if (!languages.has(language)) {
      languages.set(language, buildTranslations(language).catch(error => {
        languages.delete(language);
        throw error;
      }));
    }
    return languages.get(language);
  }

  async function buildTranslations(language) {
    catalog ??= Promise.all([load("labels"), load("terms")]).catch(error => {
      catalog = null;
      throw error;
    });
    const [labels, terms] = await catalog;
    const index = labels.locales.indexOf(language);
    const target = index < 0 ? 1 : index;
    const ui = Object.hasOwn(labels.ui, language) ? labels.ui[language] : labels.ui.en;
    const tables = new Map();
    const stones = new Map();
    for (const [id, boost, names] of labels.stones) {
      for (const term of [id, ...names]) {
        if (term) stones.set(key(term), { name: names[target] || names[1], boost });
      }
    }
    function table(domain) {
      if (tables.has(domain)) return tables.get(domain);
      const localized = new Map();
      for (const row of terms[domain] || []) {
        const result = row[target] || row[1];
        for (const term of row) {
          if (!term) continue;
          const k = key(term);
          localized.set(k, localized.has(k) && localized.get(k) !== result ? null : result);
        }
      }
      for (const [alias, id] of terms[domain + "Aliases"] || []) {
        const row = terms[domain][id];
        if (!localized.has(key(alias))) localized.set(key(alias), row[target] || row[1]);
      }
      tables.set(domain, localized);
      return localized;
    }
    function translate(value, ...domains) {
      const k = key(value);
      if (!k) return "";
      for (const domain of domains) {
        const result = table(domain).get(k);
        if (result) return result;
      }
      return text(value);
    }
    const unit = ({ ko: "초", "zh-TW": "秒", "ja-JP": "秒", "ru-RU": " с" })[language] || "s";
    const amount = new Intl.NumberFormat(language, { signDisplay: "exceptZero", maximumFractionDigits: 2 });
    const templates = new Map();
    const pattern = value => key(value).replace(/\s+/g, "");
    for (const row of terms.effect) {
      for (const source of row) {
        if (!source) continue;
        const positions = [];
        const signature = source.replace(/\{(\d+)\}|\d+/g, (literal, index) => {
          positions.push(index == null ? { literal } : { index });
          return "#";
        });
        templates.set(pattern(signature), { positions, result:row[target] || row[1] });
      }
    }
    function statLine(line) {
      const prefix = line.match(/^([+-]\s*[\d.,]+%?)\s+(.+?)(?: when HP is ([\d.]+%) or (more|less))?$/i);
      if (prefix) {
        const label = translate(prefix[2], "stat", "arcana", "skill");
        if (label === prefix[2]) return line;
        const condition = prefix[3] ? "(" + translate("HP","stat") + (prefix[4].toLowerCase() === "more" ? " ≥ " : " ≤ ") + prefix[3] + ") " : "";
        return condition + label + " " + prefix[1];
      }
      const parts = line.match(/[+-]\s*\d+(?:[.,]\d+)?%?$/);
      if (!parts) return translate(line, "bonus", "stat", "arcana", "effect");
      const stat = line.slice(0, parts.index).trim();
      const label = translate(stat, "stat", "arcana", "skill");
      return label === stat ? line : label + " " + parts[0];
    }
    function description(value) {
      const raw = text(value).replace(/\r\n?/g, "\n").trim();
      if (!raw) return "";
      const exact = table("bonus").get(key(raw)) || table("arcana").get(key(raw));
      if (exact) return exact;
      const numbers = [];
      const signature = raw.replace(/(\d+(?:[.,]\d+)?)(?:[ \t]*(seconds?\b|s\b|초|秒|с(?![а-я])))?/gi, (_, number, time) => {
        numbers.push(number + (time ? unit : ""));
        return "#";
      });
      const template = templates.get(pattern(signature));
      if (template && template.positions.length === numbers.length &&
          template.positions.every(({literal},i) => literal == null || literal === numbers[i])) {
        const args = [];
        template.positions.forEach(({index},i) => { if (index != null) args[index] = numbers[i]; });
        return template.result.replace(/\{(\d+)\}/g, (_, i) => args[i]);
      }
      return raw.split("\n").map(line => line.split(/( · |, (?=[+-]))/).map(statLine).join("")).join("\n");
    }
    function stone(entry) {
      const option = stones.get(key(entry.StatId)) || stones.get(key(entry.Name));
      return option || {
        name: translate(entry.Name, "stat"),
        boost: /피해\s*(?:량\s*)?증폭|Damage\s*(?:Amplification|Boost)|傷害增幅/i.test(text(entry.Name))
      };
    }
    function itemName(id, name) {
      const code = text(id);
      const row = /^\d{9}$/.test(code) && terms.item[terms.itemIds[code]];
      return row?.[target] || row?.[1] || translate(name, "item", "arcana");
    }
    return { ui, translate, description, stone, itemName, amount };
  }

  function picture(host, icon, isStone = false, artwork = null) {
    const url = text(icon);
    const valid = url.length < 512 && imagePath.test(url);
    if (!valid && !isStone) return;
    const img = el("img", "image");
    img.referrerPolicy = "no-referrer";
    img.draggable = false;
    img.alt = "";
    img.decoding = "async";
    img.onload = () => {
      if (artwork && img.naturalWidth === 256) {
        img.classList.add("cqg-angled");
        const top = artwork.thumb ? 50 : ({ 41: 51, 43: 39, 44: 40, 45: 41, 46: 33 })[Number(artwork.slot)] || 43;
        img.style.top = top + "%";
      }
      host.classList.add("cqg-loaded");
    };
    img.onerror = () => {
      if (isStone && img.src !== stoneIcon) img.src = stoneIcon;
      else img.remove();
    };
    img.src = valid ? url : stoneIcon;
    host.append(img);
  }

  function fold(title, count, extra) {
    const container = el("details", "fold");
    container.open = true;
    const bar = el("summary", "bar");
    bar.append(el("span", "title", title), el("span", "number", count));
    if (extra) bar.append(extra);
    const content = el("div", "body");
    container.append(bar, content);
    return { container, content };
  }

  function profileSummary(profile, { ui, translate, stone, amount }) {
    const fragment = document.createDocumentFragment();
    const fields = el("dl", "info");
    function field(name, items) {
      if (!items.length) return;
      const value = el("dd", "values");
      value.append(...items);
      fields.append(el("dt", "label", name), value);
    }
    if (profile.AppearanceTitle) field(ui.appearance, [el("span", "display", translate(profile.AppearanceTitle, "title"))]);
    field(ui.titles, list(profile.Titles).map(title => el("span", "equipped", translate(title, "title"))));
    field(ui.sets, list(profile.Sets).map(set => {
      const node = el("span", "set", translate(set.Name, "set", "arcana"));
      node.append(el("b", "number", "×" + text(set.Equipped)));
      if (set.Active > 0) node.append(el("span", "active", ui.pieces.replace("{0}", text(set.Active))));
      return node;
    }));
    if (fields.childElementCount) fragment.append(fields);
    if (profile.MissingDetails > 0) fragment.append(el("p", "warn", ui.incomplete.replace("{0}", text(profile.MissingDetails))));
    const stones = list(profile.Stones);
    if (stones.length) {
      const { container, content } = fold(ui.totals, stones.length);
      const emblem = el("img", "stone-icon");
      emblem.alt = "";
      emblem.src = stoneIcon;
      container.firstElementChild.prepend(emblem);
      const grid = el("div", "totals");
      for (const entry of stones) {
        const option = stone(entry);
        const line = el("div", "total");
        const value = amount.format(entry.Value) + (entry.Percent ? "%" : "");
        line.append(el("span", "stat", option.name));
        if (entry.Count > 1) line.append(el("span", "count", "×" + text(entry.Count)));
        line.append(el("b", option.boost ? "gold" : "bonus", value));
        grid.append(line);
      }
      content.append(grid);
      fragment.append(container);
    }
    return fragment;
  }

  function itemName(item, local) {
    return local.itemName(item.Id, item.Detail?.Arcana?.Name || item.Name) || "#" + text(item.Id);
  }

  function icon(item, name, thumb) {
    const frame = el("span", item.IsArcana ? "art" : "icon");
    frame.setAttribute("aria-hidden", "true");
    frame.append(el("span", "fallback", name));
    picture(frame, item.Icon, false, item.IsArcana ? { thumb, slot: item.Slot } : null);
    if (!thumb) {
      if (item.IsArcana) frame.append(el("span", "slot", String(Number(item.Slot) - 40).padStart(2, "0")));
      if (item.Exceed > 0) frame.append(el("span", "breakthrough", item.Exceed));
      if (item.Enchant > 0 || item.IsArcana) frame.append(el("span", "enchant", "+" + text(item.Enchant)));
    }
    return frame;
  }

  function effects(parent, heading, entries, local, group) {
    const rows = list(entries);
    if (!rows.length) return;
    const { ui, translate, stone, description } = local;
    const block = el("div", "block");
    block.append(el("h4", "heading", heading));
    for (const entry of rows) {
      const option = group === "stones" && stone(entry);
      const highlighted = option?.boost && /^(?:\+)?100$/.test(text(entry.Value));
      const row = el("div", highlighted ? "line highlight" : "line");
      if (entry.Icon || option) picture(row, entry.Icon, !!option);
      const domain = group === "skills" ? "skill" : group === "godstones" ? "item" : "stat";
      const name = option ? option.name : translate(entry.Name, domain, "arcana");
      const label = el("span", "stat", name);
      if (entry.Added) label.append(el("small", "active", ui.added));
      row.append(label, el("b", "amount", entry.Value));
      block.append(row);
      if (entry.Description) block.append(el("p", "note", description(entry.Description)));
    }
    parent.append(block);
  }

  function setDetails(parent, detail, { translate, ui, description }) {
    const set = detail.Set;
    const bonuses = list(detail.Bonuses);
    if (!set && !bonuses.length) return;
    const block = el("div", "block");
    const title = el("h4", "heading", ui.sets);
    if (set) {
      const pieceCount = list(detail.Arcana?.Pieces).length;
      const count = pieceCount ? text(set.Equipped) + "/" + pieceCount : "×" + text(set.Equipped);
      title.append(el("span", "set-name", translate(set.Name, "set", "arcana") + " " + count));
    }
    block.append(title);
    for (const bonus of bonuses) {
      const active = set && Number(bonus.Name) > 0 && Number(bonus.Name) <= set.Equipped;
      const row = el("div", active ? "tier active" : "tier muted");
      row.append(el("b", "level", ui.pieces.replace("{0}", text(bonus.Name))), el("span", "effect", description(bonus.Value)));
      block.append(row);
      if (bonus.Description) block.append(el("p", "note", description(bonus.Description)));
    }
    parent.append(block);
  }

  function arcanaDetails(parent, arcana, { ui, translate }) {
    const pieces = list(arcana.Pieces);
    if (pieces.length) {
      const { container, content } = fold(ui.setPieces, pieces.filter(item => item.Equipped).length + "/" + pieces.length);
      container.open = false;
      for (const part of pieces) {
        content.append(el("div", part.Equipped ? "piece active" : "piece muted", translate(part.Name, "arcana", "item")));
      }
      parent.append(container);
    }
    const flags = el("div", "flags");
    for (const [source, label] of Object.entries({
      Trade: ui.trade, PersonalTrade: ui.personalTrade, Storage: ui.storage,
      Enchant: ui.enchant, Breakthrough: ui.exceed, Extract: ui.extract
    })) {
      if (typeof arcana[source] === "boolean") flags.append(el("span", arcana[source] ? "available" : "unavailable", label));
    }
    if (flags.childElementCount) parent.append(flags);
  }

  function detailPanel(item, local) {
    const { ui, translate } = local;
    const detail = item.Detail;
    const arcana = detail?.Arcana;
    const name = itemName(item, local);
    const panel = document.createDocumentFragment();
    const header = el("div", "header");
    const title = el("div", "name", name);
    if (item.Enchant > 0 || arcana) title.append(el("span", "gold", "+" + text(item.Enchant) + (arcana?.MaxEnchant ? "/" + text(arcana.MaxEnchant) : "")));
    if (item.Exceed > 0) title.append(el("span", "cyan", ui.exceed + " " + text(item.Exceed)));
    const rate = text(detail?.SoulRate).trim().replace(/%$/, "");
    const rateInHeader = rate && !list(detail?.Soul).length && (arcana || !list(detail?.Skills).length);
    const metadata = [
      translate(detail?.Grade || item.Grade, "type", "arcana"),
      translate(detail?.Category, "type", "arcana"),
      detail?.Level > 0 && ui.level + " " + text(detail.Level),
      detail?.EquipLevel > 0 && ui.required + " " + text(detail.EquipLevel),
      arcana?.Race && ui.race + " " + translate(arcana.Race, "arcana", "type"),
      rateInHeader && ui.soul + " " + rate + "%"
    ];
    const info = el("div", "identity");
    info.append(title, el("div", "meta", metadata.filter(Boolean).join(" · ")));
    header.append(icon(item, name, true), info);
    panel.append(header);
    if (!detail) {
      panel.append(el("p", "note", ui.missing));
      return panel;
    }
    const basic = list(detail.Base);
    const extra = list(detail.Additional);
    if (!list(detail.Soul).length && arcana?.ExtraStats > 0 && arcana.ExtraStats < basic.length) {
      extra.unshift(...basic.splice(-arcana.ExtraStats));
    }
    effects(panel, ui.base, basic, local);
    effects(panel, ui.exceed, detail.Breakthrough, local);
    effects(panel, ui.extra, extra, local);
    effects(panel, ui.soul + (rate ? " · " + rate + "%" : ""), detail.Soul, local);
    const skillsRate = rate && !rateInHeader && !list(detail.Soul).length ? " · " + rate + "%" : "";
    const count = arcana?.MaxSkills > 0 ? " · " + list(detail.Skills).length + "/" + text(arcana.MaxSkills) : skillsRate;
    effects(panel, ui.skills + count, detail.Skills, local, "skills");
    effects(panel, ui.stones, detail.Stones, local, "stones");
    effects(panel, ui.godstones, detail.GodStones, local, "godstones");
    setDetails(panel, detail, local);
    if (arcana) arcanaDetails(panel, arcana, local);
    return panel;
  }

  function createTooltip(root, local) {
    const card = el("section", "tooltip");
    card.id = "cqg-tip-" + ++sequence;
    card.popover = "manual";
    card.setAttribute("role", "dialog");
    card.tabIndex = -1;
    const dismiss = el("button", "dismiss");
    dismiss.type = "button";
    dismiss.setAttribute("aria-label", local.ui.close);
    const content = el("div", "details");
    card.append(dismiss, content);
    let anchor, pinned, controller, timer, frame;
    const observer = new MutationObserver(() => {
      if (!anchor?.isConnected || !card.isConnected || anchor.getClientRects().length === 0) hide();
    });

    function hide() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      controller?.abort();
      observer.disconnect();
      anchor?.setAttribute("aria-expanded", "false");
      anchor?.classList.remove("cqg-pinned");
      anchor = null;
      pinned = false;
      if (card.matches(":popover-open")) card.hidePopover();
      card.remove();
    }

    function place() {
      if (!anchor) return;
      const rect = anchor.getBoundingClientRect();
      const { width, height } = card.getBoundingClientRect();
      const x = rect.right + width + 24 <= innerWidth ? rect.right + 12 : rect.left - width - 12;
      const y = rect.top + rect.height / 2 - Math.min(height / 2, 120);
      card.style.left = Math.max(12, Math.min(innerWidth - width - 12, x)) + "px";
      card.style.top = Math.max(12, Math.min(innerHeight - height - 12, y)) + "px";
    }
    function reposition(event) {
      if (card.contains(event.target)) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    }
    function leave() {
      clearTimeout(timer);
      if (!pinned) timer = setTimeout(hide, 160);
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopImmediatePropagation();
      anchor?.focus({ preventScroll: true });
      hide();
    }
    function outside(event) {
      if (!card.contains(event.target) && !anchor?.contains(event.target)) hide();
    }
    function pin() {
      pinned = true;
      clearTimeout(timer);
      anchor?.classList.add("cqg-pinned");
    }
    function show(button, item, select) {
      clearTimeout(timer);
      if (anchor === button) {
        if (select) pinned ? hide() : pin();
        return;
      }
      if (pinned && !select) return;
      hide();
      anchor = button;
      if (select) pin();
      anchor.setAttribute("aria-expanded", "true");
      card.setAttribute("aria-label", itemName(item, local));
      content.replaceChildren(detailPanel(item, local));
      root.append(card);
      card.showPopover();
      card.scrollTop = 0;
      place();
      controller = new AbortController();
      const options = { capture: true, signal: controller.signal };
      window.addEventListener("keydown", escape, options);
      window.addEventListener("pointerdown", outside, options);
      window.addEventListener("scroll", reposition, options);
      window.addEventListener("resize", reposition, options);
      root.closest("dialog")?.addEventListener("close", hide, options);
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "open"] });
    }
    dismiss.onclick = hide;
    card.onpointerenter = () => clearTimeout(timer);
    card.onpointerleave = leave;
    card.onpointerdown = pin;
    card.onfocusin = pin;
    card.addEventListener("toggle", place, true);
    function attach(button, item) {
      button.setAttribute("aria-haspopup", "dialog");
      button.setAttribute("aria-expanded", "false");
      button.onpointerenter = () => show(button, item, false);
      button.onpointerleave = leave;
      button.onfocus = () => show(button, item, false);
      button.onblur = leave;
      button.onclick = () => show(button, item, true);
      button.onkeydown = event => {
        if (event.key !== "ArrowDown") return;
        event.preventDefault();
        if (anchor !== button) show(button, item, true);
        pin();
        card.focus({ preventScroll: true });
      };
    }
    return { hide, attach };
  }

  async function render(root, snapshot, language, skillsNode) {
    sessions.get(root)?.hide?.();
    const session = {};
    sessions.set(root, session);
    const local = await translations(language);
    if (sessions.get(root) !== session || !root.isConnected) return;
    const { ui } = local;
    const tooltip = createTooltip(root, local);
    session.hide = tooltip.hide;
    const profile = snapshot.Profile;
    const gear = list(profile.Gear);
    const arcana = list(profile.Arcana);
    const fragment = profileSummary(profile, local);
    function tile(item) {
      const button = el("button", item.IsArcana ? "tile card" : "tile");
      const name = itemName(item, local);
      button.type = "button";
      button.setAttribute("aria-label", [
        name, item.Exceed > 0 && ui.exceed + " " + text(item.Exceed),
        item.Enchant > 0 && ui.enchant + " +" + text(item.Enchant)
      ].filter(Boolean).join(" · "));
      button.append(icon(item, name, false));
      if (item.IsArcana) button.append(el("span", "caption", name));
      tooltip.attach(button, item);
      return button;
    }
    if (gear.length) {
      const legend = el("div", "legend");
      legend.append(el("span", "cyan", ui.exceed), el("span", "gold", ui.enchant));
      const { container, content } = fold(ui.gear, gear.length, legend);
      const groups = [[], [], []];
      for (const item of gear) {
        const slot = Number(item.Slot);
        groups[slot <= 8 || slot === 19 ? 0 : slot <= 17 ? 1 : 2].push(item);
      }
      for (const [i, group] of groups.entries()) {
        if (!group.length) continue;
        const row = el("div", "equipment");
        const grid = el("div", "items");
        grid.append(...group.map(tile));
        row.append(el("div", "label", [ui.weapons, ui.accessories, ui.other][i]), grid);
        content.append(row);
      }
      fragment.append(container);
    }
    if (skillsNode) fragment.append(skillsNode);
    if (arcana.length) {
      const { container, content } = fold(ui.arcana, arcana.length);
      const grid = el("div", "arcana");
      grid.append(...arcana.map(item => tile({ ...item, IsArcana: true })));
      content.append(grid);
      fragment.append(container);
    }
    root.replaceChildren(fragment);
  }

  window.NotMeterCharacterQrGear = Object.freeze({ render, translations });
})();
