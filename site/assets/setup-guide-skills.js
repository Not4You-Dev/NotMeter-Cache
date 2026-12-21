(() => {
  "use strict";

  const selections = new Map();
  let lastGroup = "active";
  let guideIndex;
  const paths = {
    active: "M13 19l6-6M14.5 17.5 3.586 6.586A2 2 0 0 1 3 5.172V3h2.172a2 2 0 0 1 1.414.586L17.5 14.5M14.828 6.172l2.586-2.586A2 2 0 0 1 18.828 3H21v2.172a2 2 0 0 1-.586 1.414l-2.586 2.586M16 16l4 4M19 21l2-2M5 14l4 4M5 21l-2-2M7.5 16.5 4 20",
    stigma: "M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z",
    passive: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83zM2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
    book: "M12 5v16M20 19a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4a5 5 0 0 0-4 2 5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4a5 5 0 0 1 4 2 5 5 0 0 1 4-2z",
    check: "M20 6 9 17l-5-5",
    find: "M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0M17 17l5 5",
  };

  function icon(key, size) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", paths[key]);
    for (const [attr, value] of Object.entries({
      width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
      "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": true,
    })) svg.setAttribute(attr, value);
    svg.append(path);
    return svg;
  }

  async function skillId(choice, jobName, region) {
    if (choice.skillId || region === "ww") return choice.skillId;
    if (!guideIndex) {
      guideIndex = fetch("./assets/skill-traits/guide-index.json?v=20261013-trait-effects", {
        cache: "force-cache", signal: AbortSignal.timeout(15000),
      }).then(response => {
        if (!response.ok) throw new Error("Skill index HTTP " + response.status);
        return response.json();
      }).then(data => {
        if (data?.schema !== 1 || !data.skills || typeof data.skills !== "object" || Array.isArray(data.skills))
          throw new Error("Invalid guide skill index");
        return data.skills;
      }).catch(error => { guideIndex = null; throw error; });
    }
    const index = await guideIndex;
    const id = index[jobName + ":" + choice.name];
    return Number.isInteger(id) && /^1\d{7}$/.test(String(id)) ? id : 0;
  }

  function combinations(rows) {
    return (Array.isArray(rows) ? rows : []).filter(row =>
      Array.isArray(row?.indices) && row.indices.length === 3 && row.indices.every((n, i, a) =>
        Number.isInteger(n) && n >= 1 && n <= 5 && (!i || n > a[i - 1])) &&
      Number.isSafeInteger(row.characterCount) && row.characterCount > 0)
      .sort((a, b) => b.characterCount - a.characterCount || a.indices.join("").localeCompare(b.indices.join("")));
  }

  globalThis.NotMeterGuideSkills = function (ctx) {
    const { job, service, locale, t, name, el, image, num, pct, empty, jobLabel, label } = ctx;
    const region = service === "WW" ? "ww" : "kr";
    const catalog = globalThis.NotMeterSkillTraits;
    const title = label(["스킬 도감", "Skill book", "技能圖鑑", "スキル図鑑", "Fertigkeitsbuch", "Grimoire de compétences", "Libro de habilidades", "Livro de habilidades", "Sổ kỹ năng", "Книга навыков", "สมุดสกิล"]);
    const median = label(["레벨 중앙값", "Median level", "等級中位數", "レベル中央値", "Medianstufe", "Niveau médian", "Nivel mediano", "Nível mediano", "Cấp trung vị", "Медианный уровень", "ค่ามัธยฐานเลเวล"]);
    const equipped = label(["장착률", "Equipped", "裝備率", "装着率", "Ausgerüstet", "Équipé", "Equipado", "Equipado", "Trang bị", "Экипировано", "อัตราติดตั้ง"]);
    const people = label(["명", "", " 人", "人", "", "", "", "", "", "", " คน"]);
    const level = n => Number.isFinite(n) ? t("setupGuideArcanaSkillLevel", { value: num(n) }) : "—";
    const mono = (value, tag = "b") => el(tag, "gxk-num", value);
    const tile = n => el("span", "gxk-num gxk-index", num(n));
    const normalize = value => value.normalize("NFKC").toLocaleLowerCase(locale).trim();
    const root = el("section", "gxk-wrap");
    const groups = [["active", "setupGuideActive"], ["stigma", "setupGuideStigma"], ["passive", "setupGuidePassive"]]
      .filter(([key]) => Array.isArray(job.skills?.[key]) && job.skills[key].length);
    if (!groups.length) {
      root.append(empty());
      return root;
    }

    function button(cls, text, action) {
      const result = el("button", cls, text);
      result.type = "button";
      result.addEventListener("click", action);
      return result;
    }
    function art(choice, text) {
      const box = el("span", "gxk-art");
      box.setAttribute("aria-hidden", "true");
      const img = choice.icon && image(choice.icon);
      const fallback = () => { box.textContent = Array.from(text)[0] || "—"; };
      if (img && !img.hidden) {
        img.addEventListener("error", fallback, { once: true });
        box.append(img);
      } else fallback();
      return box;
    }
    function bar(rate) {
      const track = el("span", "gxk-bar");
      track.setAttribute("aria-hidden", "true");
      const fill = el("i");
      fill.style.width = Math.min(100, Math.max(0, rate || 0)) + "%";
      track.append(fill);
      return track;
    }
    function topline(text, extra, tag = "div") {
      const line = el(tag, "gxk-topline");
      const note = el("span");
      note.append(...extra);
      line.append(el("h3", "", text), note);
      return line;
    }
    function profile(choice, text, key) {
      const header = el("div", "gxk-profile");
      const identity = el("div");
      const usage = el("span");
      const counts = num(choice.characterCount) + " / " + num(job.sampledCharacters);
      const [before, after] = t("setupGuideUsage", { value: "|" }).split("|");
      usage.append(before, mono(counts), people, after || "");
      usage.title = t("setupGuideUsageLabel") + " " + pct(choice.usageRatePercent);
      identity.append(el("h2", "", text), usage);
      header.append(art(choice, text), identity);
      const passive = key === "passive";
      const rate = passive ? choice.usageRatePercent : choice.equippedRatePercent;
      for (const [key, value] of [[median, num(choice.medianLevel)], [passive ? t("setupGuideUsageLabel") : equipped, rate == null ? "—" : pct(rate)]]) {
        const stat = el("div", "gxk-stat");
        stat.append(el("span", "", key), mono(value));
        header.append(stat);
      }
      header.title = t("setupGuideLevelRange", { low: num(choice.p25Level), high: num(choice.p75Level) });
      return header;
    }
    function levels(choice, list) {
      const box = el("div", "gxk-levels");
      const heading = label(["스킬 레벨 분포", "Skill level distribution", "技能等級分布", "スキルレベル分布", "Stufenverteilung", "Répartition des niveaux", "Distribución de niveles", "Distribuição dos níveis", "Phân bố cấp kỹ năng", "Распределение уровней", "การกระจายเลเวลสกิล"]);
      box.append(topline(heading, [t("setupGuideUsageLabel") + " ", mono(pct(choice.usageRatePercent))]));
      const max = Math.max(...list.map(x => Number(x.p75Level) || 0), 1);
      const captions = locale === "ko" ? ["하위 25%", "중앙값", "상위 25%"] : ["P25", "P50", "P75"];
      [choice.p25Level, choice.medianLevel, choice.p75Level].forEach((n, i) => {
        const row = el("div", "gxk-level");
        row.append(el("span", "", captions[i]), bar(n / max * 100), mono(level(n)));
        box.append(row);
      });
      const range = el("p");
      if (locale === "ko") {
        const low = level(choice.p25Level);
        const high = choice.p25Level === choice.p75Level ? "" : "–" + num(choice.p75Level);
        range.append("이 스킬을 사용한 캐릭터의 중간 50%는 ", mono(low + high), "입니다.");
      } else range.textContent = t("setupGuideLevelRange", { low: num(choice.p25Level), high: num(choice.p75Level) });
      box.append(range);
      return box;
    }

    function effects(choice) {
      const copy = catalog.copy(locale);
      const measured = choice.specializationSampleCount > 0 && Array.isArray(choice.specializations);
      const count = measured ? Math.trunc(choice.specializationSampleCount) : 0;
      const box = el("details", "gxk-effects");
      box.open = true;
      const heading = label(["특성 선택률", "Trait selection", "特化選擇率", "特化選択率", "Auswahlquote", "Taux de sélection", "Tasa de selección", "Taxa de escolha", "Tỷ lệ chọn", "Частота выбора", "อัตราเลือก"]);
      const note = count ? locale === "ko" ? [mono(num(count)), "명 기준"] : [t("setupGuideTraitSamples", { count: num(count) })] :
        [label(["특성 표본 없음", "No trait data", "無特化樣本", "特化データなし", "Keine Daten", "Aucune donnée", "Sin datos", "Sem dados", "Chưa có dữ liệu", "Нет данных", "ไม่มีข้อมูล"])];
      const head = topline(heading, note, "summary");
      head.title = t("setupGuideSkillNote");
      const status = el("div", "gxk-status");
      status.setAttribute("role", "status");
      status.hidden = true;
      box.append(head, status);
      const rows = Array.from({ length: 5 }, (_, i) => {
        const index = i + 1;
        const record = measured && choice.specializations.find(item => Number(item?.index) === index);
        const selected = Math.min(count, Math.max(0, Math.trunc(Number(record?.characterCount) || 0)));
        const rate = count ? pct(record?.usageRatePercent ?? selected / count * 100) : "—";
        const row = el("div", "gxk-effect");
        row.dataset.traitNumber = index;
        const req = el("span", "gxk-num gxk-req", "—");
        const desc = el("span", "gxk-copy", copy.loading);
        const percentage = el("b", "gxk-num gxk-rate", rate);
        percentage.title = count ? num(selected) + " / " + num(count) + people : note[0];
        const check = icon("check", 16);
        row.append(tile(index), req, desc, percentage, check);
        box.append(row);
        return { index, row, check, req, desc };
      });
      async function describe() {
        status.hidden = true;
        status.replaceChildren();
        try {
          const [id] = await Promise.all([skillId(choice, job.jobName, region), catalog.load(region, locale)]);
          const options = catalog.options(id, region, locale);
          for (const { index, desc, req, row } of rows) {
            const option = options.find(item => item.number === index);
            req.textContent = level(option?.level);
            row.title = t("setupGuideTraitChoice", { index, value: req.textContent });
            desc.replaceChildren();
            const value = option?.description || copy.missing;
            value.split(/(\d+(?:[.,]\d+)?%?)/).forEach((piece, i) => desc.append(i % 2 ? mono(piece) : piece));
            if (option?.language) desc.append(el("small", "gxk-lang", copy.english));
          }
        } catch {
          rows.forEach(({ desc }) => { desc.textContent = copy.missing; });
          status.append(el("span", "", copy.error), button("gxk-retry", copy.retry, describe));
          status.hidden = false;
        }
      }
      queueMicrotask(() => {
        if (!root.contains(box)) return;
        if (!root.hidden) return void describe();
        const observer = new MutationObserver(() => {
          if (root.hidden) return;
          observer.disconnect();
          if (root.contains(box)) describe();
        });
        observer.observe(root, { attributes: true, attributeFilter: ["hidden"] });
      });

      const sets = combinations(choice.threeTraitCombinations);
      const total = sets.reduce((sum, item) => sum + item.characterCount, 0);
      const section = el("div", "gxk-combos");
      const comboHeading = label(["특성 조합", "Trait combinations", "特化組合", "特化の組み合わせ", "Kombinationen", "Combinaisons", "Combinaciones", "Combinações", "Tổ hợp đặc tính", "Сочетания", "ชุดคุณสมบัติ"]);
      const triple = label(["명이 특성 3개 선택", " chose three traits", " 人選擇 3 項特化", "人が3つ選択", " mit drei Spezialisierungen", " avec trois spécialisations", " con tres especializaciones", " com três especializações", " người chọn 3 đặc tính", " с тремя специализациями", " คนเลือก 3 คุณสมบัติ"]);
      section.append(topline(comboHeading, total ? [mono(num(total)), triple] : []));
      if (!total) {
        const missing = Array.isArray(choice.threeTraitCombinations)
          ? label(["특성을 3개 선택한 기록이 없습니다.", "No three-trait selections were recorded.", "尚無選擇三項特化的紀錄。", "特化を3つ選んだ記録はありません。", "Keine Dreierkombination erfasst.", "Aucun trio observé.", "No se registraron tríos.", "Nenhum trio registrado.", "Chưa ghi nhận tổ hợp ba đặc tính.", "Сочетания из трёх не зафиксированы.", "ไม่มีบันทึกการเลือก 3 คุณสมบัติ"])
          : label(["이전 집계에는 조합 정보가 없습니다.", "This earlier sample has no combination data.", "先前的樣本沒有組合資料。", "以前の集計には組み合わせの情報がありません。", "In der älteren Stichprobe fehlen Kombinationen.", "Cet ancien échantillon ne contient pas de combinaisons.", "La muestra anterior no contiene combinaciones.", "A amostra anterior não contém combinações.", "Mẫu cũ không có dữ liệu tổ hợp.", "В старой выборке нет данных о сочетаниях.", "ไม่มีข้อมูลชุดคุณสมบัติในตัวอย่างก่อนหน้า"]);
        section.append(el("p", "gxk-empty", missing));
      }
      const buttons = el("div", "gxk-groups");
      function highlight(selected) {
        [...buttons.children].forEach((item, i) => item.setAttribute("aria-pressed", i === selected));
        for (const { row, check, index } of rows) {
          const lit = sets[selected]?.indices.includes(index) || false;
          row.dataset.lit = String(lit);
          check.style.display = lit ? "" : "none";
        }
      }
      sets.forEach(({ indices, characterCount }, index) => {
        const rate = characterCount / total * 100;
        const item = button("", "", () => highlight(index));
        const tiles = el("span", "gxk-tiles");
        tiles.append(...indices.map(tile));
        const quantity = el("span");
        quantity.append(mono(num(characterCount), "span"), people);
        const text = indices.join(" + ") + " · " + num(characterCount) + " / " + num(total) + people + " · " + pct(rate);
        item.title = text;
        item.setAttribute("aria-label", comboHeading + " " + text);
        item.append(tiles, bar(rate), mono(pct(rate)), quantity);
        buttons.append(item);
      });
      highlight(0);
      if (total) section.append(buttons);
      box.append(section);
      return box;
    }

    const toolbar = el("div", "gxk-toolbar");
    const head = el("h2", "", title);
    const amount = el("span", "gxk-num");
    const find = button("gxk-find", "", () => {
      form.hidden = !form.hidden;
      find.setAttribute("aria-expanded", !form.hidden);
      if (form.hidden) clear();
      else search.focus();
    });
    find.title = t("setupGuideSearchSkill");
    find.setAttribute("aria-label", find.title);
    find.setAttribute("aria-expanded", false);
    find.append(icon("find", 16));
    head.append(amount, find);
    const nav = el("div", "gxk-switch");
    nav.setAttribute("role", "group");
    nav.setAttribute("aria-label", t("setupGuideSkillJump"));
    toolbar.append(head, nav);
    const form = el("div", "gxk-search");
    const search = el("input");
    search.type = "search";
    search.placeholder = find.title;
    search.setAttribute("aria-label", find.title);
    const results = el("span");
    results.setAttribute("role", "status");
    const reset = button("gxk-reset", t("setupGuideSkillReset"), () => { clear(); search.focus(); });
    form.append(search, results, reset);
    form.hidden = true;
    const columns = el("div", "gxk-columns");
    const shelf = el("section", "gxk-panel gxk-shelf");
    const shelfTitle = topline(jobLabel + " " + title, [median]);
    shelfTitle.firstChild.prepend(icon("book", 18));
    const list = el("div", "gxk-icons gxk-book");
    list.setAttribute("role", "group");
    list.setAttribute("aria-label", title);
    shelf.append(shelfTitle, list);
    const detail = el("section", "gxk-panel gxk-detail");
    detail.id = "setup-guide-skill-detail";
    detail.setAttribute("aria-live", "polite");
    const noMatch = el("p", "gxk-empty", t("setupGuideSkillNoMatches"));
    const foot = el("p", "gxk-foot", label(["주요 레벨은 각 스킬을 사용한 캐릭터 중 중간 50%의 레벨 범위입니다.", "The typical range covers the middle 50% of characters using each skill.", "主要等級範圍為使用該技能的角色中間 50% 的等級。", "主なレベル帯は各スキルを使うキャラクターの中央50%の範囲です。", "Der typische Bereich umfasst die mittleren 50 % der Charaktere mit der jeweiligen Fertigkeit.", "La plage habituelle correspond aux 50 % centraux des utilisateurs de chaque compétence.", "El intervalo típico abarca al 50 % central de los personajes que usan cada habilidad.", "A faixa típica inclui os 50% centrais de personagens que usam cada habilidade.", "Khoảng cấp điển hình gồm 50% nhân vật ở giữa dùng từng kỹ năng.", "Типичный диапазон охватывает средние 50% персонажей, применяющих навык.", "ช่วงเลเวลทั่วไปคือช่วงกึ่งกลาง 50% ของตัวละครที่ใช้แต่ละสกิล"]));
    columns.append(shelf, detail);
    root.append(toolbar, form, columns, noMatch, foot);

    let entries, current, scope, group, choices;
    function select(entry) {
      if (entry === current) return;
      current = entry;
      for (const item of entries) item.button.setAttribute("aria-pressed", item === entry);
      if (!entry) {
        detail.replaceChildren();
        return;
      }
      selections.set(scope, entry.key);
      detail.dataset.guideSkillKey = entry.key;
      detail.setAttribute("aria-label", entry.text);
      detail.replaceChildren(profile(entry.choice, entry.text, group),
        group === "active" ? effects(entry.choice) : levels(entry.choice, choices));
    }
    function filter() {
      const term = normalize(search.value);
      const matches = entries.filter(item => {
        item.button.hidden = !item.searchText.includes(term);
        return !item.button.hidden;
      });
      if (!current || !matches.includes(current)) select(matches[0]);
      noMatch.hidden = !!matches.length;
      foot.hidden = group === "active" || !matches.length;
      columns.hidden = !matches.length;
      results.textContent = t("setupGuideSkillResults", { count: num(matches.length) });
    }
    function clear() {
      search.value = "";
      filter();
    }
    function switchGroup(key, translation) {
      if (group === key) return;
      group = lastGroup = key;
      scope = service + ":" + job.jobName + ":" + group;
      choices = job.skills[group];
      columns.id = "setup-guide-skills-" + translation;
      columns.dataset.skillGroup = translation;
      for (const item of nav.children) item.setAttribute("aria-pressed", item.dataset.skillGroup === translation);
      amount.textContent = num(choices.length);
      list.replaceChildren();
      entries = choices.map(choice => {
        const text = name(choice.name, "skills");
        const item = button("", "", () => select(entry));
        item.dataset.guideSkillKey = String(choice.skillId || choice.name);
        item.title = [text, t("setupGuideMedianLevel", { value: num(choice.medianLevel) }),
          t("setupGuideLevelRange", { low: num(choice.p25Level), high: num(choice.p75Level) }),
          t("setupGuideUsageLabel") + " " + pct(choice.usageRatePercent)].join(" · ");
        item.setAttribute("aria-label", text);
        item.setAttribute("aria-controls", detail.id);
        item.append(art(choice, text), el("span", "gxk-name", text), mono(level(choice.medianLevel), "span"));
        list.append(item);
        const entry = { button: item, choice, text, searchText: normalize(text), key: item.dataset.guideSkillKey };
        return entry;
      });
      select(entries.find(item => item.key === selections.get(scope)) || entries[0]);
      clear();
    }
    search.addEventListener("input", filter);
    search.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (search.value) clear();
      else { find.click(); find.focus(); }
    });
    for (const [key, translation] of groups) {
      const text = key === "active" && locale === "ko" ? "액티브" : t(translation);
      const item = button("", "", () => switchGroup(key, translation));
      item.dataset.skillGroup = translation;
      item.title = t("setupGuideSkillResults", { count: num(job.skills[key].length) });
      item.prepend(icon(key, 15));
      item.append(el("span", "", text));
      nav.append(item);
    }
    switchGroup(...(groups.find(([key]) => key === lastGroup) || groups[0]));
    return root;
  };
})();
