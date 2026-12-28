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
  const folds = new WeakMap();
  const setsById = new Map();
  const setsByItem = new Map();
  for (const [id, name, items] of [
    ["Set_Equip_Abyss_A_Atk1", "Guardian Centurion Tribulation",
      [115030027, 310130027, 310230027, 310330027, 210130027, 210230027, 210330027, 210430027, 210530027, 210630027, 210730027]],
    ["Set_Equip_Abyss_A_Atk2", "Guardian Tribunus Tribulation",
      [115030028, 310130028, 310230028, 310330028, 210130028, 210230028, 210330028, 210430028, 210530028, 210630028, 210730028]],
    ["Set_Equip_Abyss_A_Atk3", "Guardian High Commander Tribulation",
      [115020004, 310120004, 310220004, 310320004, 210120004, 210220004, 210320004, 210420004, 210520004, 210620004, 210720004]],
    ["Set_Equip_Abyss_A_Atk4", "Guardian Decanus Tribulation",
      [115030026, 310130026, 310230026, 310330026, 210130026, 210230026, 210330026, 210430026, 210530026, 210630026, 210730026]],
    ["Set_Equip_Abyss_A_Atk5", "Guardian Praetorian Captain Tribulation",
      [115020031, 210120031, 210220031, 210320031, 210420031, 210520031, 210620031, 210720031, 310120033, 310220033, 310320033]],
    ["Set_Equip_Abyss_A_Atk6", "[True] Guardian Praetorian Captain Tribulation",
      [115020043, 210120043, 210320043, 210520043, 210620043, 310320045]],
    ["Set_Equip_Abyss_A_AtkOnboarding", "Tribulation of Endless Bloodshed",
      [115030131, 210130159, 210230158, 210330158, 210430158, 210530158, 210630158, 210730158, 310130148, 310230150, 310330150]],
    ["Set_Equip_Abyss_D_Atk1", "Archon Centurion Tribulation",
      [115030031, 310130031, 310230031, 310330031, 210130031, 210230031, 210330031, 210430031, 210530031, 210630031, 210730031]],
    ["Set_Equip_Abyss_D_Atk2", "Archon Tribunus Tribulation",
      [115030032, 310130032, 310230032, 310330032, 210130032, 210230032, 210330032, 210430032, 210530032, 210630032, 210730032]],
    ["Set_Equip_Abyss_D_Atk3", "Archon High Commander Tribulation",
      [115020005, 310120005, 310220005, 310320005, 210120005, 210220005, 210320005, 210420005, 210520005, 210620005, 210720005]],
    ["Set_Equip_Abyss_D_Atk4", "Archon Decanus Tribulation",
      [115030030, 310130030, 310230030, 310330030, 210130030, 210230030, 210330030, 210430030, 210530030, 210630030, 210730030]],
    ["Set_Equip_Abyss_D_Atk5", "Archon Praetorian Captain Tribulation",
      [115020032, 210120032, 210220032, 210320032, 210420032, 210520032, 210620032, 210720032, 310120034, 310220034, 310320034]],
    ["Set_Equip_Abyss_D_Atk6", "[True] Archon Praetorian Captain Tribulation",
      [115020044, 210120044, 210320044, 210520044, 210620044, 310320046]],
    ["Arcana_A_set_001", "Primal Vigor",
      [810160001, 810150001, 810140001, 810130001, 810260001, 810250001, 810240001, 810230001, 810360001, 810350001, 810340001, 810330001, 810460001, 810450001, 810440001, 810430001, 810560001, 810550001, 810540001, 810530001]],
    ["Arcana_A_set_002", "Magic Armor",
      [810160002, 810150002, 810140002, 810130002, 810260002, 810250002, 810240002, 810230002, 810360002, 810350002, 810340002, 810330002, 810460002, 810450002, 810440002, 810430002, 810560002, 810550002, 810540002, 810530002]],
    ["Arcana_A_set_003", "Frenzy",
      [810160003, 810150003, 810140003, 810130003, 810260003, 810250003, 810240003, 810230003, 810360003, 810350003, 810340003, 810330003, 810460003, 810450003, 810440003, 810430003, 810560003, 810550003, 810540003, 810530003, 810660003, 810650003, 810640003, 810630003]],
    ["Arcana_A_set_004", "Pure Blood",
      [810160004, 810150004, 810140004, 810130004, 810260004, 810250004, 810240004, 810230004, 810360004, 810350004, 810340004, 810330004, 810460004, 810450004, 810440004, 810430004, 810560004, 810550004, 810540004, 810530004, 810660004, 810650004, 810640004, 810630004]],
    ["Arcana_A_set_005", "Punishing Overture",
      [810160005, 810150005, 810140005, 810130005, 810260005, 810250005, 810240005, 810230005, 810360005, 810350005, 810340005, 810330005, 810460005, 810450005, 810440005, 810430005, 810560005, 810550005, 810540005, 810530005, 810660005, 810650005, 810640005, 810630005, 810730005, 810830005, 810930005, 811030005]],
    ["Arcana_A_set_006", "Protected Soul",
      [810160006, 810150006, 810140006, 810130006, 810260006, 810250006, 810240006, 810230006, 810360006, 810350006, 810340006, 810330006, 810460006, 810450006, 810440006, 810430006, 810560006, 810550006, 810540006, 810530006, 810660006, 810650006, 810640006, 810630006, 810730006, 810830006, 810930006, 811030006]],
    ["Arcana_A_set_007", "Indomitable Dedication",
      [810160007, 810150007, 810140007, 810130007, 810260007, 810250007, 810240007, 810230007, 810360007, 810350007, 810340007, 810330007, 810460007, 810450007, 810440007, 810430007, 810560007, 810550007, 810540007, 810530007, 810660007, 810650007, 810640007, 810630007, 810730007, 810830007, 810930007, 811030007]],
  ]) {
    const set = { id, name };
    setsById.set(key(id), set);
    for (const item of items) setsByItem.set(item, set);
  }

  function resolveSet(id, name, itemId) {
    const code = text(id).trim();
    const raw = text(name).trim();
    const known = setsById.get(key(code));
    const match = known || setsByItem.get(Number(itemId)) || setsById.get(key(raw));
    const title = /^(?:[-–—]+$|(?:STR_)?SET_EQUIP_|(?:STR_)?ARCANA_A_SET_)/i.test(raw) ? "" : raw;
    return { id: known?.id || code || match?.id || "", name: title, fallback: match?.name || "" };
  }

  const defense = new Set(["ArmorDefense", "Block", "CriticalResist", "Evasion", "PvPEvasion", "PvPDamageDefense", "PvPBlock", "PvPCriticalResist", "DecreaseFrontBackAttack"]);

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
    for (const [order, [id, boost, names]] of labels.stones.entries()) {
      const option = { id, name: names[target] || names[1], boost, order, defense: defense.has(id) };
      for (const term of [id, ...names]) {
        if (term) stones.set(key(term), option);
      }
    }
    function table(domain) {
      if (tables.has(domain)) return tables.get(domain);
      const localized = new Map();
      const rows = terms[domain] || [];
      const extra = domain === "arcana" ? [["마력 갑옷", "Magic Armor", "魔力盔甲", "魔力鎧", "Magierüstung",
        "Armure magique", "Armadura mágica", "Armadura Mágica", "Магические доспехи"]] : [];
      for (const row of extra.length ? rows.concat(extra) : rows) {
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

  function stoneTotals(stones, { stone, amount }) {
    const grid = el("div", "totals");
    const entries = stones.map(entry => ({ entry, option: stone(entry) }));
    const order = (a, b) => (a.option.order ?? Infinity) - (b.option.order ?? Infinity);
    const boosts = entries.filter(x => x.option.boost).sort((a, b) => b.entry.Value - a.entry.Value || order(a, b));
    const other = entries.filter(x => !x.option.boost).sort(order);
    function column(rows, boost = false) {
      const col = el("div", boost ? "boosts" : "column");
      for (const { entry, option } of rows) {
        const line = el("div", "total");
        const value = amount.format(entry.Value) + (entry.Percent ? "%" : "");
        const label = el("span", "stat", option.name);
        if (entry.Count > 1) label.title = option.name + "  ×" + text(entry.Count);
        line.append(label, el("b", boost ? "gold" : "bonus", value));
        col.append(line);
      }
      return col;
    }
    if (boosts.length) grid.append(column(boosts, true));
    if (other.length) {
      const group = el("div", "regular");
      const left = other.filter(x => !x.option.defense);
      const right = other.filter(x => x.option.defense);
      if (left.length && right.length) group.append(column(left), column(right));
      else {
        const half = Math.ceil(other.length / 2);
        group.append(column(other.slice(0, half)));
        if (half < other.length) group.append(column(other.slice(half)));
      }
      grid.append(group);
    }
    return grid;
  }

  function profileSummary(profile, local, language) {
    const { ui, translate } = local;
    const fragment = document.createDocumentFragment();
    const fields = el("dl", "info");
    function field(name, items) {
      const value = el("dd", "values");
      if (!items.length) items.push(el("span", "muted", "—"));
      value.append(...items);
      fields.append(el("dt", "label", name), value);
    }
    field(ui.appearance, profile.AppearanceTitle ? [el("span", "display", translate(profile.AppearanceTitle, "title"))] : []);
    const titles = list(profile.Titles).map(title => translate(title, "title"));
    field(ui.titles, titles.length ? [el("span", "equipped", titles.join("   ·   "))] : []);
    field(ui.sets, list(profile.Sets).map(set => {
      const entry = resolveSet(set.Id, set.Name);
      const node = el("span", "set", translate(entry.name || entry.fallback, "set", "arcana"));
      node.title = node.textContent + "  ×" + text(set.Equipped);
      node.append(el("span", "active", ui.pieces.replace("{0}", text(set.Active))));
      return node;
    }));
    if (profile.Key?.Region === "KR" || profile.Key?.Region === "TW") {
      const stats = list(profile.DirectionalStats);
      for (const StatId of ["AmplifyFrontBackAttack", "DecreaseFrontBackAttack"]) {
        const entry = stats.find(stat => stat.StatId === StatId && text(stat.Value).trim());
        if (entry) field(local.stone(entry).name, [el("strong", "number", text(entry.Value).trim().replace(/(\d)$/, "$1%"))]);
      }
    }
    fragment.append(fields);
    const stones = list(profile.Stones);
    const unit = language === "ko" ? "종" : ["ja-JP","zh-TW"].includes(language) ? "種" : "";
    const { container, content } = fold(ui.totals, stones.length ? stones.length + unit : "", el("span", "rule"));
    const emblem = el("img", "stone-icon");
    emblem.alt = "";
    emblem.src = new URL("../superior-manastone.png", base).href;
    container.firstElementChild.prepend(emblem);
    content.append(stones.length ? stoneTotals(stones, local) : el("span", "muted", "—"));
    if (profile.MissingDetails > 0) content.append(el("p", "warn", ui.incomplete.replace("{0}", text(profile.MissingDetails))));
    fragment.append(container);
    return fragment;
  }

  function itemName(item, local) {
    return local.itemName(item.Id, item.Detail?.Arcana?.Name || item.Name) || "#" + text(item.Id);
  }

  function breakthrough(stage) {
    const badge = el("span", "breakthrough", stage);
    badge.classList.toggle("cqg-high", stage >= 6);
    badge.classList.toggle("cqg-seven", stage === 7);
    return badge;
  }

  function icon(item, name, thumb, local) {
    const frame = el("span", item.IsArcana ? "art" : "icon");
    frame.setAttribute("aria-hidden", "true");
    frame.append(el("span", "fallback", item.IsArcana && item.Detail?.Category ?
      local.translate(item.Detail.Category, "type", "arcana") : name));
    picture(frame, item.Icon, false, item.IsArcana ? { thumb, slot: item.Slot } : null);
    if (!thumb) {
      if (item.IsArcana) frame.append(el("span", "slot", String(Number(item.Slot) - 40).padStart(2, "0")));
      if (item.Exceed > 0) frame.append(breakthrough(item.Exceed));
      if (item.Enchant > 0 || item.IsArcana) frame.append(el("span", "enchant", "+" + text(item.Enchant)));
    }
    return frame;
  }

  function effects(parent, heading, entries, local, group) {
    const rows = list(entries);
    if (!rows.length) return;
    const { ui, translate, stone, description } = local;
    const block = el("div", group ? "block " + group : "block");
    if (heading) block.append(el("h4", "heading", heading));
    for (const entry of rows) {
      const option = group === "stones" && stone(entry);
      const highlighted = option?.boost && /^(?:\+)?100$/.test(text(entry.Value));
      const row = el("div", highlighted ? "line highlight" : "line");
      if (entry.Icon || option) picture(row, entry.Icon, !!option);
      const domain = group === "skills" ? "skill" : group === "godstones" ? "item" : "stat";
      const name = option ? option.name : translate(entry.Name, domain, "arcana");
      const label = el("span", "stat", name);
      if (entry.Added) label.append(el("small", "active", ui.added));
      const raw = text(entry.Value);
      const value = (option?.id === "AmplifyFrontBackAttack" || option?.id === "DecreaseFrontBackAttack") && /^[+-]?\d+$/.test(raw)
        ? (Number(raw) > 0 ? "+" : "") + Number(raw) / 100 + "%" : raw;
      const split = value.indexOf(" (");
      const amount = el("b", "amount", split > 0 ? value.slice(0, split) : value);
      if (split > 0) amount.append(el("span", "bonus", value.slice(split)));
      row.append(label, amount);
      block.append(row);
      if (entry.Description) block.append(el("p", "note", description(entry.Description)));
    }
    parent.append(block);
  }

  function setDetails(parent, detail, { translate, ui, description }, itemId) {
    const set = detail.Set;
    const bonuses = list(detail.Bonuses);
    if (!set && !bonuses.length) return;
    const block = el("div", "block");
    const title = el("h4", "heading", detail.Arcana && set ? "" : ui.sets);
    if (set) {
      const pieceCount = list(detail.Arcana?.Pieces).length;
      const count = pieceCount ? text(set.Equipped) + "/" + pieceCount : "×" + text(set.Equipped);
      const entry = resolveSet(set.Id, set.Name, itemId);
      title.append(el("span", "set-name", translate(entry.name || entry.fallback, "set", "arcana")), el("span", "quantity", count));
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

  function arcanaDetails(parent, arcana, { ui, translate }, item, rate) {
    const metrics = el("div", "metrics");
    if (arcana.Race) metrics.append(el("span", null, ui.race + " " + translate(arcana.Race, "arcana", "type")));
    metrics.append(el("span", null, ui.enchant + " " + (arcana.MaxEnchant ? text(item.Enchant) + "/" + text(arcana.MaxEnchant) : "+" + text(item.Enchant))));
    if (rate) metrics.append(el("span", null, ui.soul + " " + rate + "%"));
    parent.append(metrics);
    const flags = el("div", "flags");
    for (const [source, label] of Object.entries({
      Trade: ui.trade, PersonalTrade: ui.personalTrade, Storage: ui.storage,
      Enchant: ui.enchant, Breakthrough: ui.exceed, Extract: ui.extract
    })) {
      if (typeof arcana[source] === "boolean") flags.append(el("span", arcana[source] ? "available" : "unavailable", label));
    }
    if (flags.childElementCount) parent.append(flags);
    const pieces = list(arcana.Pieces);
    if (pieces.length) {
      const { container, content } = fold(ui.setPieces, pieces.filter(part => part.Equipped).length + "/" + pieces.length);
      container.open = false;
      for (const part of pieces) {
        content.append(el("div", part.Equipped ? "piece active" : "piece muted", translate(part.Name, "arcana", "item")));
      }
      container.ontoggle = () => {
        if (container.open) container.scrollIntoView({ block: "nearest" });
      };
      parent.append(container);
    }
  }

  function detailPanel(item, local) {
    const { ui, translate } = local;
    const detail = item.Detail;
    const arcana = detail?.Arcana;
    const name = itemName(item, local);
    const panel = document.createDocumentFragment();
    const header = el("div", "header");
    const title = el("div", "name");
    if (item.Exceed > 0) {
      const badge = breakthrough(item.Exceed);
      badge.title = ui.exceed + " " + text(item.Exceed);
      title.append(badge);
    }
    title.append(el("span", "item-name", name));
    if (item.Enchant > 0 || arcana) title.append(el("span", "gold", "+" + text(item.Enchant)));
    const rate = text(detail?.SoulRate).trim().replace(/%$/, "");
    const rateInHeader = rate && !arcana && !list(detail?.Soul).length && !list(detail?.Skills).length;
    const category = [
      translate(detail?.Grade || item.Grade, "type", "arcana"),
      translate(key(detail?.Category) === "boots" ? "Shoes" : detail?.Category, "type", "arcana")
    ].filter(Boolean).join(" · ");
    const metadata = [
      detail?.Level > 0 && ui.level + " " + text(detail.Level),
      detail?.EquipLevel > 0 && ui.required + " " + text(detail.EquipLevel),
      rateInHeader && ui.soul + " " + rate + "%"
    ];
    const info = el("div", "identity");
    if (!arcana) info.append(title);
    if (category) info.append(el("div", "category", category));
    if (arcana) info.append(title);
    if (metadata.some(Boolean)) info.append(el("div", "meta", metadata.filter(Boolean).join(" · ")));
    header.append(icon(item, name, true, local), info);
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
    effects(panel, arcana ? "" : ui.base, basic, local);
    effects(panel, ui.exceed, detail.Breakthrough, local, "extra");
    effects(panel, ui.extra, extra, local, "extra");
    effects(panel, ui.soul + (rate && !arcana ? " · " + rate + "%" : ""), detail.Soul, local, "soul");
    const skillsRate = rate && !rateInHeader && !list(detail.Soul).length ? " · " + rate + "%" : "";
    const count = arcana ? " · " + list(detail.Skills).length + (arcana.MaxSkills ? "/" + text(arcana.MaxSkills) : "") : skillsRate;
    effects(panel, ui.skills + count, detail.Skills, local, "skills");
    effects(panel, ui.stones, detail.Stones, local, "stones");
    effects(panel, ui.godstones, detail.GodStones, local, "godstones");
    setDetails(panel, detail, local, item.Id);
    if (arcana) arcanaDetails(panel, arcana, local, item, rate);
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
      card.classList.remove("cqg-fixed");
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
      if (event.target instanceof Node && card.contains(event.target)) return;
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
      card.classList.add("cqg-fixed");
      if (card.isConnected) place();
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
      card.classList.toggle("cqg-arcana-tip", !!item.IsArcana);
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
      button.addEventListener("wheel", event => {
        if (anchor !== button || card.scrollHeight <= card.clientHeight || event.ctrlKey) return;
        event.preventDefault();
        card.scrollTop += event.deltaY * (event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? card.clientHeight : 1);
      }, { passive: false });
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
    const fragment = profileSummary(profile, local, language);
    let selected;
    function tile(item) {
      const button = el("button", item.IsArcana ? "tile card" : "tile");
      const name = itemName(item, local);
      button.type = "button";
      if (!item.IsArcana) {
        button.dataset.grade = text(item.Grade);
        const select = () => {
          selected?.classList.remove("cqg-selected");
          selected = button;
          selected.classList.add("cqg-selected");
        };
        button.addEventListener("pointerenter", select);
        button.addEventListener("focus", select);
        if (!selected) select();
      }
      button.setAttribute("aria-label", [
        name, item.Exceed > 0 && ui.exceed + " " + text(item.Exceed),
        item.Enchant > 0 && ui.enchant + " +" + text(item.Enchant)
      ].filter(Boolean).join(" · "));
      button.append(icon(item, name, false, local));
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
    if (!folds.has(snapshot)) folds.set(snapshot, new Set());
    const collapsed = folds.get(snapshot);
    fragment.querySelectorAll(".cqg-fold").forEach((section, index) => {
      section.open = !collapsed.has(index);
      section.ontoggle = () => {
        if (!section.isConnected) return;
        if (section.open) collapsed.delete(index);
        else collapsed.add(index);
      };
    });
    root.replaceChildren(fragment);
  }

  window.NotMeterCharacterQrGear = Object.freeze({ render, translations, resolveSet });
})();
