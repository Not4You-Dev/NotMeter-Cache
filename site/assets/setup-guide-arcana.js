(() => {
  "use strict";

  const positions = ["Chalice", "Parchment", "Compass", "Bell", "Mirror", "Scales", "Key", "Hourglass", "Dice", "Lantern"];
  const pageSize = 6;
  let selectedSlot;

  function symbol(path, size) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    const shape = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    shape.setAttribute("d", path);
    svg.append(shape);
    return svg;
  }

  function cardsFor(slot, sample) {
    const cards = [];
    for (const entry of slot.choices || []) {
      const match = entry.id && cards.find(card =>
        card.id === entry.id && card.grade === entry.grade && card.medianEnchantLevel === entry.medianEnchantLevel &&
        card.name !== entry.name && Number.isFinite(entry.characterCount) && Number.isFinite(card.characterCount) &&
        card.characterCount + entry.characterCount <= sample && sample > 0);
      if (!match) {
        cards.push({ ...entry });
        continue;
      }
      match.characterCount += entry.characterCount;
      match.usageRatePercent = Math.round(1000 * match.characterCount / sample) / 10;
      if (/[가-힣]/.test(entry.name)) match.name = entry.name;
      if (!match.icon) match.icon = entry.icon;
    }
    return cards.sort((a, b) => b.usageRatePercent - a.usageRatePercent);
  }

  globalThis.NotMeterGuideArcana = function (ctx) {
    const { job, t, name, label, el, image, num, pct, empty } = ctx;
    const root = el("section", "gxa-root");
    const { slots = [], sets = [], skills = [] } = job?.arcana || {};
    if (!slots.length && !skills.length && !sets.length) {
      root.append(empty());
      return root;
    }

    const copy = {
      gallery: label(["{name} 도감", "{name} gallery", "{name}圖鑑", "{name}図鑑", "{name}-Galerie", "Galerie · {name}", "Galería · {name}", "Galeria · {name}", "Bộ sưu tập · {name}", "Галерея · {name}", "คลัง · {name}"]).replace("{name}", t("setupGuideArcanaTitle")),
      popular: label(["슬롯별 최다 사용 카드", "Most-used card per slot", "各欄位最常用的卡片", "各スロットで最も使われるカード", "Meistgenutzte Karte pro Platz", "Carte la plus utilisée par emplacement", "Carta más usada por ranura", "Carta mais usada por espaço", "Thẻ dùng nhiều nhất ở mỗi ô", "Самая популярная карта в каждой ячейке", "การ์ดที่ใช้มากที่สุดในแต่ละช่อง"]),
      previous: label(["이전 슬롯 묶음", "Previous slots", "上一組欄位", "前のスロット", "Vorherige Plätze", "Emplacements précédents", "Ranuras anteriores", "Espaços anteriores", "Nhóm ô trước", "Предыдущие ячейки", "ช่องก่อนหน้า"]),
      next: label(["다음 슬롯 묶음", "Next slots", "下一組欄位", "次のスロット", "Nächste Plätze", "Emplacements suivants", "Ranuras siguientes", "Próximos espaços", "Nhóm ô sau", "Следующие ячейки", "ช่องถัดไป"]),
      chosen: label(["{slot} 선택 카드", "{slot} cards", "{slot}所選卡片", "{slot}の選択カード", "Karten · {slot}", "Cartes · {slot}", "Cartas · {slot}", "Cartas · {slot}", "Thẻ · {slot}", "Карты · {slot}", "การ์ด · {slot}"]),
      sorted: label(["사용률 순", "By usage", "依使用率排序", "使用率順", "Nach Nutzung", "Par utilisation", "Por uso", "Por uso", "Theo tỷ lệ dùng", "По популярности", "เรียงตามการใช้"]),
      sets: label(["전체 세트 구성", "All sets", "全部套裝組合", "全セット構成", "Alle Sets", "Tous les ensembles", "Todos los conjuntos", "Todos os conjuntos", "Tất cả bộ", "Все комплекты", "เซ็ตทั้งหมด"]),
      all: label(["전체 슬롯", "All slots", "全部欄位", "全スロット", "Alle Plätze", "Tous les emplacements", "Todas las ranuras", "Todos os espaços", "Tất cả ô", "Все ячейки", "ทุกช่อง"]),
      card: label(["카드", "Card", "卡片", "カード", "Karte", "Carte", "Carta", "Carta", "Thẻ", "Карта", "การ์ด"]),
      skill: label(["부여 스킬", "Attached skills", "賦予技能", "付与スキル", "Gewährte Fertigkeiten", "Compétences conférées", "Habilidades otorgadas", "Habilidades concedidas", "Kỹ năng được cấp", "Доп. умения", "สกิลที่ได้รับ"]),
      set: label(["세트", "Set", "套裝", "セット", "Set", "Ensemble", "Conjunto", "Conjunto", "Bộ", "Комплект", "เซ็ต"]),
      count: ctx.text("people"),
      enhance: label(["강화 중앙값", "Median +", "強化中位數", "強化中央値", "Median +", "Médiane +", "Mediana +", "Mediana +", "Trung vị +", "Медиана +", "ค่ากลางตีบวก"]),
      level: label(["레벨 중앙값", "Median Lv.", "等級中位數", "Lv.中央値", "Median Lv.", "Niv. médian", "Nivel mediano", "Nível mediano", "Cấp trung vị", "Медиана ур.", "เลเวลมัธยฐาน"]),
      equipped: label(["장착 중앙값", "Median worn", "裝備中位數", "装着数中央値", "Median angelegt", "Médiane équipée", "Mediana en uso", "Mediana em uso", "Trung vị đã đeo", "Медиана карт", "ค่ากลางที่สวม"]),
      cards: label(["{n}장", "{n}", "{n}張", "{n}枚", "{n}", "{n}", "{n}", "{n}", "{n}", "{n}", "{n} ใบ"]),
    };
    const stats = {
      card: [copy.enhance, "medianEnchantLevel", value => "+" + value],
      skill: [copy.level, "medianLevel", value => t("setupGuideArcanaSkillLevel", { value })],
      set: [copy.equipped, "medianEquippedCount", value => copy.cards.replace("{n}", value)],
    };
    const skillNames = new Map();
    const soulSkills = (job.soulEngravings || []).flatMap(slot => slot.skills || []);
    for (const item of [...skills, ...slots.flatMap(s => s.skills || []), ...soulSkills, ...Object.values(job.skills || {}).flat()]) {
      if (item?.skillId && /[가-힣]/.test(item.name)) skillNames.set(item.skillId, item.name);
    }
    const entries = slots.map(slot => {
      const raw = Number(slot.slotPos);
      const pos = raw >= 41 && raw <= 50 ? raw - 40 : raw >= 21 && raw <= 30 ? raw - 20 : raw;
      const suffix = positions[pos - 1];
      return {
        pos,
        title: suffix ? t("setupGuideArcana" + suffix) : slot.slotName || "—",
        cards: cardsFor(slot, job.sampledCharacters),
        skills: slot.skills || [],
      };
    });

    function art(item, large = false) {
      function fallback() {
        const box = el("span", "gxa-miss");
        box.setAttribute("aria-hidden", "true");
        box.append(symbol("M7 2h10M5 6h14M5 10h14q2 0 2 2v8q0 2-2 2H5q-2 0-2-2v-8q0-2 2-2Z", large ? 44 : 20));
        return box;
      }
      const img = item?.icon && image(item.icon, "gxa-art");
      if (!img || img.tagName !== "IMG" || !img.getAttribute("src")) return fallback();
      img.addEventListener("error", () => img.replaceWith(fallback()), { once: true });
      if (large) {
        img.loading = "eager";
        img.addEventListener("load", () => img.classList.toggle("gxa-inclined", img.naturalWidth === 256), { once: true });
      }
      return img;
    }

    function rate(item) {
      return Number.isFinite(item?.usageRatePercent) ? pct(item.usageRatePercent) : "—";
    }

    function list(type, items) {
      if (!items.length) return empty();
      const table = el("div", "gxa-list gxa-" + type);
      table.setAttribute("role", "table");
      table.setAttribute("aria-label", copy[type]);
      const [heading, field, format] = stats[type];
      const header = el("div", "gxa-record gxa-caption");
      header.setAttribute("role", "row");
      for (const text of [copy[type], heading, copy.count, ctx.text("usage")]) {
        const cell = el("span", "", text);
        cell.setAttribute("role", "columnheader");
        header.append(cell);
      }
      table.append(header);
      for (const item of items) {
        const row = el("div", "gxa-record");
        row.setAttribute("role", "row");
        const title = el("span", "gxa-title");
        if (type !== "set") title.append(art(item));
        title.append(type === "skill" ? name(skillNames.get(item.skillId) || item.name, "skills") : name(item.name, "arcana"));
        const median = el("span", "gxa-mono", Number.isFinite(item[field]) ? format(num(item[field])) : "—");
        const count = el("span", "gxa-mono", Number.isFinite(item.characterCount) ? num(item.characterCount) : "—");
        if (job.sampledCharacters && Number.isFinite(item.characterCount)) {
          count.title = t("setupGuideCharacterCount", { count: count.textContent, total: num(job.sampledCharacters) });
        }
        const meter = el("span", "gxa-meter");
        const line = el("span", "gxa-line");
        line.setAttribute("aria-hidden", "true");
        const fill = el("i");
        fill.style.width = Math.max(0, Math.min(100, item.usageRatePercent || 0)) + "%";
        line.append(fill);
        meter.append(line, el("b", "gxa-mono", rate(item)));
        for (const cell of [title, median, count, meter]) {
          cell.setAttribute("role", "cell");
          row.append(cell);
        }
        table.append(row);
      }
      return table;
    }

    const gallery = el("section", "gxa-gallery");
    const head = el("div", "gxa-head");
    const heading = el("h3", "", copy.gallery);
    heading.prepend(symbol("M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12 M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17", 17));
    const page = el("div", "gxa-page");
    const cards = el("div", "gxa-cards");
    cards.setAttribute("role", "group");
    cards.setAttribute("aria-label", copy.popular);
    page.append(el("span", "", copy.popular));
    head.append(heading, page);
    gallery.append(head, cards);
    if (entries.length) root.append(gallery);

    const duo = el("div", "gxa-duo");
    const details = el("section", "gxa-panel");
    const skillsPanel = el("section", "gxa-panel");
    const cardHead = el("div", "gxa-head");
    const cardTitle = el("h3");
    cardTitle.setAttribute("aria-live", "polite");
    cardHead.append(cardTitle, el("span", "", copy.sorted));
    let cardList = el("div");
    if (entries.length) details.append(cardHead, cardList);
    const setHead = el("div", entries.length ? "gxa-head gxa-subhead" : "gxa-head");
    setHead.append(el("h3", "", copy.sets));
    if (sets.length || entries.length) {
      details.append(setHead, list("set", sets));
      duo.append(details);
    }
    const skillHead = el("div", "gxa-head");
    const toggle = el("div", "gxa-switch");
    toggle.setAttribute("role", "group");
    toggle.setAttribute("aria-label", copy.skill);
    const local = el("button");
    const all = el("button", "", copy.all);
    local.type = all.type = "button";
    toggle.append(local, all);
    skillHead.append(el("h3", "", copy.skill));
    if (entries.length) skillHead.append(toggle);
    let skillList = el("div");
    skillsPanel.append(skillHead, skillList);
    if (skills.length || entries.length) duo.append(skillsPanel);
    root.append(duo);

    let current;
    function showSkills(every) {
      local.setAttribute("aria-pressed", String(!every));
      all.setAttribute("aria-pressed", String(every));
      const nextList = list("skill", every ? skills : current.skills);
      skillList.replaceWith(nextList);
      skillList = nextList;
    }
    local.addEventListener("click", () => showSkills(false));
    all.addEventListener("click", () => showSkills(true));

    function select(entry) {
      current = entry;
      selectedSlot = entry.pos;
      for (const button of cards.children) {
        button.setAttribute("aria-pressed", String(button.dataset.setupSlot === String(entry.pos)));
      }
      cardTitle.textContent = copy.chosen.replace("{slot}", entry.title);
      const nextList = list("card", entry.cards);
      cardList.replaceWith(nextList);
      cardList = nextList;
      local.textContent = entry.title;
      showSkills(!entry.skills.length);
    }

    const previous = el("button");
    const next = el("button");
    const range = el("span", "gxa-mono");
    let offset = 0;
    if (entries.length > pageSize) {
      previous.type = next.type = "button";
      previous.setAttribute("aria-label", copy.previous);
      next.setAttribute("aria-label", copy.next);
      previous.append(symbol("m15 18-6-6 6-6", 16));
      next.append(symbol("m9 18 6-6-6-6", 16));
      previous.addEventListener("click", () => showPage(offset - pageSize, true));
      next.addEventListener("click", () => showPage(offset + pageSize, true));
      page.append(previous, range, next);
    }

    function showPage(index, focus = false) {
      offset = Math.floor(index / pageSize) * pageSize;
      const visible = entries.slice(offset, offset + pageSize);
      previous.disabled = offset === 0;
      next.disabled = offset + pageSize >= entries.length;
      range.textContent = num(offset + 1) + "–" + num(offset + visible.length) + " / " + num(entries.length);
      cards.style.setProperty("--n", visible.length);
      cards.replaceChildren();
      for (const entry of visible) {
        const top = entry.cards[0];
        const button = el("button");
        button.type = "button";
        button.dataset.setupSlot = entry.pos;
        const paint = el("span", "gxa-paint");
        paint.append(art(top, true));
        const title = top ? name(top.name, "arcana") : entry.title;
        button.append(paint, el("b", "", title), el("strong", "gxa-mono", rate(top)));
        button.setAttribute("aria-label", [entry.title, title, rate(top)].join(" · "));
        button.addEventListener("click", () => select(entry));
        cards.append(button);
      }
      select(entries[index]);
      if (focus) cards.firstElementChild.focus({ preventScroll: true });
    }
    if (entries.length) showPage(Math.max(0, entries.findIndex(entry => entry.pos === selectedSlot)));
    else showSkills(true);
    return root;
  };
})();
