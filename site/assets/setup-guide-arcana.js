(() => {
  "use strict";

  const positions = ["Chalice", "Parchment", "Compass", "Bell", "Mirror", "Scales", "Key", "Hourglass", "Dice", "Lantern"];
  const arcanaTerms = [
    ["불굴의 주사위","不屈骰子"], ["불굴의 등불","不屈燈火"], ["수호의 주사위","守護骰子"],
    ["수호의 등불","守護燈火"], ["징벌의 주사위","懲罰骰子"], ["징벌의 등불","懲罰燈火"],
    ["성배","聖杯"], ["양피지","羊皮紙"], ["나침반","指南針"], ["종","鐘"],
    ["거울","鏡子"], ["천칭","天秤"], ["열쇠","鑰匙"], ["모래시계","沙漏"],
    ["주사위","骰子"], ["등불","燈火"], ["태초의 활력","太初活力"], ["징벌 서곡","懲罰序曲"],
    ["불굴의 집념","不屈執念"], ["수호받는 영혼","被守護的靈魂"], ["순수한 피","純淨的血"], ["신비로운 결정","神祕結晶"],
    ["고결한 결정","高潔結晶"], ["광분","狂奔"], ["방어력","防禦力"], ["치명타","暴擊"],
    ["치명타 저항","暴擊抵抗"], ["생명력","生命力"], ["정신력","精神力"], ["비행력","飛行力"],
    ["생명력 자연 회복","生命力自然恢復"], ["정신력 자연 회복","精神力自然恢復"], ["비행력 자연 회복","飛行力自然恢復"], ["받는 치유량","所受治癒量"],
    ["피해 증폭","傷害增幅"], ["피해 내성","傷害耐性"], ["후방 피해 증폭","後方傷害增幅"], ["후방 피해 내성","後方傷害耐性"],
    ["치명타 피해 증폭","暴擊傷害增幅"], ["치명타 피해 내성","暴擊傷害耐性"], ["재생","再生"], ["무기 피해 내성","武器傷害耐性"],
    ["무기 피해 증폭","武器傷害增幅"], ["상태이상 적중","異常狀態擊中"], ["정신계 적중","精神系擊中"], ["육체계 적중","肉體系擊中"],
    ["완벽","完美"], ["완벽 저항","完美抵抗"], ["강타","強擊"], ["강타 저항","強擊抵抗"],
    ["철벽","鐵壁"], ["철벽 관통","鐵壁貫穿"], ["PVE 공격력","PVE攻擊力"], ["PVE 명중","PVE命中"],
    ["PVE 방어력","PVE防禦力"], ["PVE 피해 내성","PVE傷害耐性"], ["PVE 피해 증폭","PVE傷害增幅"], ["PVE 회피","PVE迴避"],
    ["PVP 공격력","PVP攻擊力"], ["PVP 막기","PVP格擋"], ["PVP 명중","PVP命中"], ["PVP 방어력","PVP防禦力"],
    ["PVP 치명타","PVP暴擊"], ["PVP 치명타 저항","PVP暴擊抵抗"], ["PVP 피해 내성","PVP傷害耐性"], ["PVP 피해 증폭","PVP傷害增幅"],
    ["PVP 회피","PVP迴避"], ["광분의 거울","狂奔鏡子"], ["광분의 나침반","狂奔指南針"], ["광분의 성배","狂奔聖杯"],
    ["광분의 양피지","狂奔羊皮紙"], ["광분의 종","狂奔鐘"], ["광분의 천칭","狂奔天秤"], ["마력의 거울","魔力鏡子"],
    ["마력의 나침반","魔力指南針"], ["마력의 성배","魔力聖杯"], ["마력의 양피지","魔力羊皮紙"], ["마력의 종","魔力鐘"],
    ["보스 공격력","首領攻擊力"], ["보스 방어력","首領防禦力"], ["보스 피해 내성","首領傷害耐性"], ["보스 피해 증폭","首領傷害增幅"],
    ["불굴의 거울","不屈鏡子"], ["불굴의 나침반","不屈指南針"], ["불굴의 모래시계","不屈沙漏"], ["불굴의 성배","不屈聖杯"],
    ["불굴의 양피지","不屈羊皮紙"], ["불굴의 열쇠","不屈鑰匙"], ["불굴의 종","不屈鐘"], ["불굴의 천칭","不屈天秤"],
    ["수호의 거울","守護鏡子"], ["수호의 나침반","守護指南針"], ["수호의 모래시계","守護沙漏"], ["수호의 성배","守護聖杯"],
    ["수호의 양피지","守護羊皮紙"], ["수호의 열쇠","守護鑰匙"], ["수호의 종","守護鐘"], ["수호의 천칭","守護天秤"],
    ["순수의 거울","純粹鏡子"], ["순수의 나침반","純粹指南針"], ["순수의 성배","純粹聖杯"], ["순수의 양피지","純粹羊皮紙"],
    ["순수의 종","純粹鐘"], ["순수의 천칭","純粹天秤"], ["징벌의 거울","懲罰鏡子"], ["징벌의 나침반","懲罰指南針"],
    ["징벌의 모래시계","懲罰沙漏"], ["징벌의 성배","懲罰聖杯"], ["징벌의 양피지","懲罰羊皮紙"], ["징벌의 열쇠","懲罰鑰匙"],
    ["징벌의 종","懲罰鐘"], ["징벌의 천칭","懲罰天秤"], ["활력의 거울","活力鏡子"], ["활력의 나침반","活力指南針"],
    ["활력의 성배","活力聖杯"], ["활력의 양피지","活力羊皮紙"], ["활력의 종","活力鐘"], ["행동력 자연 회복","行動力自然恢復"],
  ];
  const koreanTerms = new Map(arcanaTerms.map(([ko, tw]) => [tw, ko]));
  const taiwanTerms = new Map(arcanaTerms);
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
    function term(value, category = "arcana") {
      const normalized = koreanTerms.get(value) || value;
      if (ctx.locale === "zh-TW" && taiwanTerms.has(normalized)) return taiwanTerms.get(normalized);
      return name(normalized, category);
    }
    const root = el("section", "gxa-root");
    const { slots = [], sets = [], skills = [] } = job?.arcana || {};
    if (!slots.length && !skills.length && !sets.length) {
      root.append(empty());
      return root;
    }

    const copy = {
      gallery: label(["{name} 도감", "{name} gallery", "{name}圖鑑", "{name}図鑑", "{name}-Galerie", "Galerie · {name}", "Galería · {name}", "Galeria · {name}", "Bộ sưu tập · {name}", "Галерея · {name}", "คลัง · {name}"]).replace("{name}", t("setupGuideArcanaTitle")),
      popular: label(["슬롯별 최다 사용 카드", "Most-used card per slot", "各欄位最常用的卡片", "各スロットで最も使われるカード", "Meistgenutzte Karte pro Platz", "Carte la plus utilisée par emplacement", "Carta más usada por ranura", "Carta mais usada por espaço", "Thẻ dùng nhiều nhất ở mỗi ô", "Самая популярная карта в каждой ячейке", "การ์ดที่ใช้มากที่สุดในแต่ละช่อง"]),
      chosen: label(["{slot} 선택 카드", "{slot} cards", "{slot}所選卡片", "{slot}の選択カード", "Karten · {slot}", "Cartes · {slot}", "Cartas · {slot}", "Cartas · {slot}", "Thẻ · {slot}", "Карты · {slot}", "การ์ด · {slot}"]),
      sorted: label(["사용률 순", "By usage", "依使用率排序", "使用率順", "Nach Nutzung", "Par utilisation", "Por uso", "Por uso", "Theo tỷ lệ dùng", "По популярности", "เรียงตามการใช้"]),
      sets: label(["전체 세트 구성", "All sets", "全部套裝組合", "全セット構成", "Alle Sets", "Tous les ensembles", "Todos los conjuntos", "Todos os conjuntos", "Tất cả bộ", "Все комплекты", "เซ็ตทั้งหมด"]),
      all: label(["전체 슬롯", "All slots", "全部欄位", "全スロット", "Alle Plätze", "Tous les emplacements", "Todas las ranuras", "Todos os espaços", "Tất cả ô", "Все ячейки", "ทุกช่อง"]),
      card: label(["카드", "Card", "卡片", "カード", "Karte", "Carte", "Carta", "Carta", "Thẻ", "Карта", "การ์ด"]),
      skill: label(["부여 스킬", "Attached skills", "賦予技能", "付与スキル", "Gewährte Fertigkeiten", "Compétences conférées", "Habilidades otorgadas", "Habilidades concedidas", "Kỹ năng được cấp", "Доп. умения", "สกิลที่ได้รับ"]),
      set: label(["세트", "Set", "套裝", "セット", "Set", "Ensemble", "Conjunto", "Conjunto", "Bộ", "Комплект", "เซ็ต"]),
      count: ctx.text("people"),
      average: label(["평균 강화", "Avg. upgrades", "平均強化次數", "平均強化回数", "Ø Aufwertungen", "Améliorations moy.", "Mejoras prom.", "Melhorias médias", "Cường hóa TB", "Ср. усилений", "อัปเกรดเฉลี่ย"]),
      byUpgrade: label(["강화 순", "Upgrades", "強化次數", "強化回数", "Aufwertungen", "Améliorations", "Mejoras", "Melhorias", "Cường hóa", "Усиления", "อัปเกรด"]),
      times: label(["{n}회", "{n}", "{n}次", "{n}回", "{n}", "{n}", "{n}", "{n}", "{n}", "{n}", "{n}"]),
      stat: label(["추가 옵션", "Bonus stat", "附加屬性", "追加能力値", "Zusatzwert", "Bonus", "Atributo extra", "Atributo extra", "Chỉ số cộng", "Доп. параметры", "ค่าสถานะเสริม"]),
      selected: label(["선택 카드", "Selected card", "所選卡片", "選択カード", "Gewählte Karte", "Carte choisie", "Carta elegida", "Carta escolhida", "Thẻ đã chọn", "Выбранная карта", "การ์ดที่เลือก"]),
      pending: label(["이 슬롯의 옵션은 아직 집계되지 않았습니다.", "Option data is not yet available for this slot.", "此欄位尚無屬性統計。", "このスロットのオプションはまだ集計されていません。", "Für diesen Platz liegen noch keine Optionsdaten vor.", "Les options de cet emplacement ne sont pas encore disponibles.", "Todavía no hay datos de opciones para esta ranura.", "Ainda não há dados de opções para este espaço.", "Ô này chưa có dữ liệu thuộc tính.", "Для этой ячейки пока нет данных об опциях.", "ยังไม่มีข้อมูลตัวเลือกสำหรับช่องนี้"]),
      sample: label(["{n}명 기준", "Sample of {n}", "樣本 {n} 人", "{n}人対象", "Stichprobe {n}", "Échantillon de {n}", "Muestra de {n}", "Amostra de {n}", "Mẫu {n} người", "Выборка {n}", "กลุ่มตัวอย่าง {n}"]),
      options: label(["사용 옵션", "Options", "使用屬性", "使用オプション", "Optionen", "Options", "Opciones", "Opções", "Thuộc tính", "Параметры", "ตัวเลือก"]),
      enhance: label(["강화 중앙값", "Median +", "強化中位數", "強化中央値", "Median +", "Médiane +", "Mediana +", "Mediana +", "Trung vị +", "Медиана +", "ค่ากลางตีบวก"]),
      level: label(["레벨 중앙값", "Median Lv.", "等級中位數", "Lv.中央値", "Median Lv.", "Niv. médian", "Nivel mediano", "Nível mediano", "Cấp trung vị", "Медиана ур.", "เลเวลมัธยฐาน"]),
      equipped: label(["장착 중앙값", "Median worn", "裝備中位數", "装着数中央値", "Median angelegt", "Médiane équipée", "Mediana en uso", "Mediana em uso", "Trung vị đã đeo", "Медиана карт", "ค่ากลางที่สวม"]),
      cards: label(["{n}장", "{n}", "{n}張", "{n}枚", "{n}", "{n}", "{n}", "{n}", "{n}", "{n}", "{n} ใบ"]),
    };
    const stats = {
      stat: [ctx.locale === "de-DE" ? "Median" : t("median"), "medianTotalValue", (value, item) => (item.medianTotalValue > 0 ? "+" : "") + value + (item.isPercent ? "%" : "")],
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
        stats: slot.stats || [],
        optionSampleCount: slot.optionSampleCount,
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

    function list(type, items, total = job.sampledCharacters) {
      if (!items.length) return empty();
      const table = el("div", "gxa-list gxa-" + type);
      table.setAttribute("role", "table");
      table.setAttribute("aria-label", copy[type]);
      const [heading, field, format] = stats[type];
      const header = el("div", "gxa-record gxa-caption");
      header.setAttribute("role", "row");
      const fields = [copy[type], heading, copy.count, ctx.text("usage")];
      if (type === "stat") fields.splice(2, 0, copy.average);
      for (const text of fields) {
        const cell = el("span", "", text);
        cell.setAttribute("role", "columnheader");
        header.append(cell);
      }
      table.append(header);
      for (const item of items) {
        const row = el("div", "gxa-record");
        row.setAttribute("role", "row");
        const title = el("span", "gxa-title");
        if (type === "card" || type === "skill") title.append(art(item));
        title.append(type === "skill" ? name(skillNames.get(item.skillId) || item.name, "skills") : term(item.name, type === "stat" ? "stats" : "arcana"));
        const median = el("span", "gxa-mono", Number.isFinite(item[field]) ? format(num(item[field], type === "stat" ? 2 : 1), item) : "—");
        const count = el("span", "gxa-mono", Number.isFinite(item.characterCount) ? num(item.characterCount) : "—");
        if (total && Number.isFinite(item.characterCount)) {
          count.title = t("setupGuideCharacterCount", { count: count.textContent, total: num(total) });
        }
        const meter = el("span", "gxa-meter");
        const line = el("span", "gxa-line");
        line.setAttribute("aria-hidden", "true");
        const fill = el("i");
        fill.style.width = Math.max(0, Math.min(100, item.usageRatePercent || 0)) + "%";
        line.append(fill);
        meter.append(line, el("b", "gxa-mono", rate(item)));
        const cells = [title, median, count, meter];
        if (type === "stat") {
          const avg = el("span", "gxa-mono gxa-avg", Number.isFinite(item.averageEnhancements)
            ? copy.times.replace("{n}", num(item.averageEnhancements, 2)) : "—");
          if (Number.isFinite(item.enhancementSampleCount)) {
            avg.title = copy.sample.replace("{n}", num(item.enhancementSampleCount));
          }
          cells.splice(2, 0, avg);
        }
        for (const cell of cells) {
          cell.setAttribute("role", "cell");
          row.append(cell);
        }
        if (type === "card" && hasData(item)) {
          const pick = el("button", "gxa-pick");
          pick.setAttribute("aria-controls", "setup-guide-arcana-options");
          pick.setAttribute("aria-label", title.textContent + " · " + copy.options);
          pick.append(...title.childNodes);
          title.append(pick);
          pick.addEventListener("click", () => showOptions("card", item));
          choices.set(item, pick);
        }
        table.append(row);
      }
      return table;
    }

    const gallery = el("section", "gxa-gallery");
    const head = el("div", "gxa-head");
    const heading = el("h3", "", copy.gallery);
    heading.prepend(symbol("M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12 M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17", 17));
    const cards = el("div", "gxa-cards");
    cards.setAttribute("role", "group");
    cards.setAttribute("aria-label", copy.popular);
    head.append(heading, el("span", "gxa-popular", copy.popular));
    gallery.append(head, cards);
    if (entries.length) root.append(gallery);

    const duo = el("div", "gxa-duo");
    const group = el("div", "gxa-group");
    const details = el("section", "gxa-panel");
    const options = el("section", "gxa-panel gxa-options");
    options.id = "setup-guide-arcana-options";
    const cardHead = el("div", "gxa-head");
    const cardTitle = el("h3");
    cardTitle.setAttribute("aria-live", "polite");
    cardHead.append(cardTitle, el("span", "", copy.sorted));
    let cardList = el("div");
    const choices = new Map();
    if (entries.length) details.append(cardHead, cardList);
    if (sets.length || entries.length) {
      if (entries.length) group.append(details);
      duo.append(group);
    }
    if (sets.length) {
      const setPanel = el("section", "gxa-panel gxa-sets");
      const setHead = el("div", "gxa-head");
      setHead.append(el("h3", "", copy.sets));
      setPanel.append(setHead, list("set", sets));
      group.append(setPanel);
    }

    const header = el("div", "gxa-head");
    const title = el("h3", "gxa-current");
    title.setAttribute("aria-live", "polite");
    const toggle = el("div", "gxa-switch");
    toggle.setAttribute("role", "group");
    toggle.setAttribute("aria-label", copy.options);
    function control(scope, text) {
      const button = el("button", "", text);
      button.dataset.scope = scope;
      button.addEventListener("click", () => showOptions(scope));
      toggle.append(button);
      return button;
    }
    const picked = control("card", copy.selected);
    const local = control("slot", "");
    control("all", copy.all);
    header.append(title);
    if (entries.length) header.append(toggle);
    const results = el("div", "gxa-results");
    options.append(header, results);
    if (skills.length || entries.length) duo.append(options);
    root.append(duo);

    let current, selected, order = "enhance";
    function hasData(item) {
      return Boolean(item?.stats?.length || item?.skills?.length);
    }

    function showOptions(scope, card = selected) {
      if (scope === "card" && !hasData(card)) scope = "slot";
      if (scope === "card") selected = card;
      const source = scope === "card" ? selected : scope === "slot" ? current : { skills };
      const total = scope === "card" ? selected.characterCount : job.sampledCharacters;
      for (const button of toggle.children) {
        button.setAttribute("aria-pressed", String(button.dataset.scope === scope));
      }
      for (const [item, pick] of choices) {
        pick.setAttribute("aria-pressed", String(scope === "card" && item === selected));
      }
      title.textContent = scope === "card" ? term(selected.name) :
        scope === "slot" ? current.title + " · " + copy.options : copy.all + " · " + copy.skill;
      results.replaceChildren();
      const statRows = source.stats || [];
      const skillRows = source.skills || [];
      if (!statRows.length && !skillRows.length) {
        const pending = scope === "slot" && source.optionSampleCount == null;
        results.append(el("p", "gxa-pending", pending ? copy.pending : t("setupGuideNoData")));
        return;
      }
      const summary = el("div", "gxa-coverage");
      const known = source.optionSampleCount;
      if (Number.isFinite(total)) {
        const note = Number.isFinite(known) && known < total
          ? t("setupGuideCharacterCount", { count: num(known), total: num(total) }) : "";
        summary.append(el("span", "", copy.sample.replace("{n}", num(total))));
        if (note) summary.firstChild.title = note;
      }
      results.append(summary);
      const byUsage = (a, b) => b.usageRatePercent - a.usageRatePercent || b.characterCount - a.characterCount;
      if (statRows.length) {
        const sort = el("div", "gxa-order");
        const target = el("div");
        const hasAverage = statRows.some(item => Number.isFinite(item.averageEnhancements));
        const upgrades = item => Number.isFinite(item.averageEnhancements) ? item.averageEnhancements : -1;
        function redraw() {
          const ranked = hasAverage && order === "enhance";
          for (const button of sort.children) button.setAttribute("aria-pressed", String(button.dataset.order === order));
          const rows = [...statRows].sort((a, b) => (ranked && upgrades(b) - upgrades(a)) || byUsage(a, b));
          target.replaceChildren(list("stat", rows, total));
        }
        if (hasAverage) {
          sort.setAttribute("role", "group");
          sort.setAttribute("aria-label", copy.stat);
          for (const [key, text] of [["enhance", copy.byUpgrade], ["usage", copy.sorted]]) {
            const button = el("button", "", text);
            button.dataset.order = key;
            button.addEventListener("click", () => { order = key; redraw(); });
            sort.append(button);
          }
          summary.append(sort);
        }
        results.append(target);
        redraw();
      }
      if (!summary.querySelector(".gxa-order")) summary.append(el("span", "", copy.sorted));
      if (skillRows.length) results.append(list("skill", [...skillRows].sort(byUsage), total));
    }

    function select(entry) {
      current = entry;
      selectedSlot = entry.pos;
      for (const button of cards.children) {
        button.setAttribute("aria-pressed", String(button.dataset.setupSlot === String(entry.pos)));
      }
      cardTitle.textContent = copy.chosen.replace("{slot}", entry.title);
      choices.clear();
      const nextList = list("card", entry.cards);
      cardList.replaceWith(nextList);
      cardList = nextList;
      local.textContent = entry.title;
      selected = entry.cards.find(hasData);
      picked.hidden = !selected;
      showOptions(hasData(entry.cards[0]) ? "card" : "slot");
    }

    cards.style.setProperty("--n", entries.length);
    cards.classList.toggle("gxa-compact", entries.length > 6);
    for (const entry of entries) {
      const top = entry.cards[0];
      const button = el("button");
      button.type = "button";
      button.dataset.setupSlot = entry.pos;
      const paint = el("span", "gxa-paint");
      paint.append(art(top, true));
      const title = top ? term(top.name) : entry.title;
      button.append(paint, el("b", "", title), el("strong", "gxa-mono", rate(top)));
      button.setAttribute("aria-label", [entry.title, title, rate(top)].join(" · "));
      button.addEventListener("click", () => select(entry));
      cards.append(button);
    }
    if (entries.length) select(entries.find(entry => entry.pos === selectedSlot) || entries[0]);
    else showOptions("all");
    return root;
  };
})();
