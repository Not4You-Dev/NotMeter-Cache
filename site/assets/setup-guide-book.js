(() => {
  "use strict";

  const byId = id => document.getElementById(id);
  const locales = ["ko", "en", "zh-TW", "ja-JP", "de-DE", "fr-FR", "es-ES", "pt-BR", "vi", "ru-RU", "th"];
  const order = { manastones: "usageRatePercent", spiritStones: "usageRatePercent" };
  const taiwanStoneNames = {
    "피해 증폭": "傷害增幅", "전방 피해 증폭": "前方傷害增幅", "후방 피해 증폭": "後方傷害增幅",
    "무기 피해 증폭": "武器傷害增幅", "치명타 피해 증폭": "暴擊傷害增幅",
  };
  const frontBackBoost = [
    "전후방 피해 증폭", "Front/Back Attack Damage Boost", "前後方傷害增幅", "前後方ダメージ増幅",
    "Schadensverstärkung (frontal/rückseitig)", "Boost de DGT de face/dans le dos",
    "Amplificación de Daño Frontal y Trasero", "Amplificação de Dano Frontal e pelas Costas",
    "Tăng sát thương phía trước/sau", "Усиление урона спереди и сзади",
  ];
  const translations = {
    daevanionVideo: [
      "데바니온 최적화 사용 가이드", "Daevanion optimizer guide", "守護力最佳化使用指南",
      "ディーヴァニオン最適化の使い方", "Anleitung zur Daevanion-Optimierung", "Guide d’optimisation de Daevanion",
      "Guía del optimizador de Daevanion", "Guia do otimizador de Daevanion", "Hướng dẫn tối ưu Daevanion",
      "Руководство по оптимизации Даэваниона", "วิธีใช้เครื่องมือปรับแต่ง Daevanion",
    ],
    daevanionIntro: [
      "NotMeter에서 원하는 능력치를 선택하고 추천 문양 경로를 따라가는 방법을 확인하세요.",
      "Learn how to select your stats in NotMeter and follow the recommended glyph path.",
      "瞭解如何在 NotMeter 中選擇想要的能力值，並依照推薦路線解鎖紋樣。",
      "NotMeterで必要な能力値を選び、おすすめのルートに沿って紋様を解放する方法を紹介します。",
      "So wählst du in NotMeter deine Werte aus und folgst dem empfohlenen Glyphenpfad.",
      "Découvrez comment choisir vos stats dans NotMeter et suivre le parcours de glyphes recommandé.",
      "Aprende a elegir tus atributos en NotMeter y a seguir la ruta de glifos recomendada.",
      "Veja como escolher seus atributos no NotMeter e seguir o caminho de glifos recomendado.",
      "Xem cách chọn chỉ số trong NotMeter và mở các ô theo lộ trình đề xuất.",
      "Узнайте, как выбрать характеристики в NotMeter и пройти рекомендованный путь по глифам.",
      "ดูวิธีเลือกค่าสถานะใน NotMeter และปลดล็อกสัญลักษณ์ตามเส้นทางที่แนะนำ",
    ],
    guide: ["세팅 가이드", "Build guide", "配裝指南", "装備ガイド", "Build-Guide", "Guide d’équipement", "Guía de equipo", "Guia de equipamento", "Hướng dẫn", "Экипировка", "คู่มืออุปกรณ์"],
    back: ["랭킹으로", "Rankings", "排行榜", "ランキング", "Rangliste", "Classement", "Clasificación", "Ranking", "Xếp hạng", "Рейтинг", "อันดับ"],
    about: ["집계 기준", "Methodology", "統計基準", "集計基準", "Methodik", "Méthode", "Metodología", "Metodologia", "Cách tính", "Методика", "วิธีคำนวณ"],
    confidence: ["신뢰도", "Confidence", "可信度", "信頼度", "Verlässlichkeit", "Fiabilité", "Fiabilidad", "Confiança", "Độ tin cậy", "Надёжность", "ความเชื่อมั่น"],
    usage: ["사용률", "Usage", "使用率", "使用率", "Nutzung", "Taux", "Uso", "Uso", "Tỉ lệ", "Доля", "อัตราใช้"],
    count: ["장착 수", "Equipped", "鑲嵌數", "装着数", "Anzahl", "Quantité", "Cantidad", "Quantidade", "Số viên", "Кол-во", "จำนวน"],
    quantity: ["수량", "Qty", "數量", "個数", "Stk.", "Qté", "Cant.", "Qtd.", "SL", "Шт.", "จำนวน"],
    option: ["옵션", "Option", "屬性", "オプション", "Attribut", "Attribut", "Atributo", "Atributo", "Thuộc tính", "Эффект", "คุณสมบัติ"],
    rank: ["순위", "Rank", "排名", "順位", "Rang", "Rang", "Pos.", "Pos.", "Hạng", "№", "อันดับ"],
    people: ["인원", "Users", "人數", "人数", "Spieler", "Joueurs", "Jug.", "Jog.", "Người", "Игроки", "ผู้เล่น"],
    first: ["사용률 1위", "Most used", "使用率最高", "使用率1位", "Am häufigsten", "Le plus utilisé", "Más usado", "Mais usado", "Phổ biến nhất", "Чаще всего", "ใช้มากที่สุด"],
    equipped: ["가장 많이 장착한 옵션", "Most equipped", "鑲嵌數最高", "装着数1位", "Am häufigsten gesockelt", "Le plus équipé", "Más equipado", "Mais equipado", "Trang bị nhiều nhất", "Больше всего", "ติดตั้งมากที่สุด"],
    manastones: ["마석", "Manastones", "魔石", "魔石", "Manasteine", "Pierres de mana", "Piedras de maná", "Pedras de mana", "Đá ma thuật", "Магические камни", "หินมานา"],
    spiritStones: ["영석", "Spirit stones", "靈石", "霊石", "Geistersteine", "Pierres d’esprit", "Piedras espirituales", "Pedras espirituais", "Linh thạch", "Камни духов", "หินวิญญาณ"],
    note: ["여러 옵션을 함께 장착할 수 있어 사용률 합계가 100%를 넘을 수 있습니다.", "Characters can equip several options, so usage can exceed 100% in total.", "可同時裝備多個屬性，使用率合計可能超過 100%。", "複数のオプションを同時に装着できるため、合計は100%を超える場合があります。", "Mehrere Optionen pro Charakter sind möglich. Die Summe kann 100 % übersteigen.", "Chaque personnage peut avoir plusieurs options. Le total peut dépasser 100 %.", "Se pueden equipar varias opciones. La suma puede superar el 100 %.", "É possível equipar várias opções. A soma pode passar de 100%.", "Có thể trang bị nhiều thuộc tính nên tổng tỉ lệ có thể vượt 100%.", "Можно выбрать несколько эффектов. Сумма может превышать 100%.", "ติดตั้งได้หลายตัวเลือก ผลรวมจึงอาจเกิน 100%"],
  };

  function el(tag, className = "", text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    if (tag === "button") node.type = "button";
    return node;
  }

  function image(url, className = "", alt = "") {
    const img = el("img", className);
    img.alt = alt;
    img.decoding = "async";
    img.loading = "lazy";
    const src = String(url || "").trim();
    if (/^(https:\/\/|\.\/|\/(?!\/))/i.test(src)) img.src = src;
    else img.hidden = true;
    return img;
  }

  function symbol(kind) {
    const node = el("i", "sg-symbol sg-" + kind);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function context(input) {
    const { locale, t, name } = input;
    const label = values => values[locales.indexOf(locale)] || values[1] || values[0];
    const numberFormats = new Map();
    const num = (value, decimals = 1) => {
      if (value == null || !Number.isFinite(Number(value))) return "—";
      if (!numberFormats.has(decimals)) numberFormats.set(decimals, new Intl.NumberFormat(locale, { maximumFractionDigits: decimals }));
      return numberFormats.get(decimals).format(value);
    };
    const pct = value => value == null || !Number.isFinite(Number(value)) ? "—" : num(value) + "%";
    const empty = () => el("p", "sg-no-data", t("setupGuideNoData"));
    const aliases = {
      "武器傷害增幅": "무기 피해 증폭", "後方傷害增幅": "후방 피해 증폭", "精確": "정확", "輕量化": "경량화",
      "命中": "명중", "防禦力增加": "방어력 증가", "暴擊": "치명타", "空間[伊斯拉佩爾]": "공간[이스라펠]",
      "Multi-Hit Chance": "다단 히트 적중", "Tempest's Call": "폭풍의 주문",
    };
    const localized = (value, category) => {
      if (category === "stats" && input.service === "KR_TW" &&
          /^(?:AmplifyFrontBackAttack|전후방피해증폭|前後方傷害增幅|Front\/BackAttackDamageBoost)$/i.test(String(value).replace(/\s+/g, "")))
        return label(frontBackBoost);
      if (locale === "en" && input.service === "WW") return name(value, category);
      const key = Object.hasOwn(aliases, value) ? aliases[value] : value;
      if (category === "stats" && input.service === "KR_TW" && locale === "zh-TW" && Object.hasOwn(taiwanStoneNames, key))
        return taiwanStoneNames[key];
      return name(key, category);
    };
    return { ...input, name: localized, el, image, num, pct, empty, label, text: key => label(translations[key]) };
  }

  function stones(ctx, kind) {
    const { job, name, text, num, empty, locale } = ctx;
    const deck = el("section", "sg-deck");
    deck.dataset.stone = kind;
    const head = el("div", "sg-deck-h");
    head.append(el("h2", "", text(kind)), el("i"), el("span", "sg-family", name("피해 증폭", "stats")));
    const buttons = el("div", "sg-opt");
    buttons.setAttribute("role", "group");
    buttons.setAttribute("aria-label", text(kind));
    const body = el("div", "sg-stone-list");
    head.append(buttons);
    deck.append(head, body);
    const source = Array.isArray(job[kind]) ? job[kind] : [];
    const users = count => num(count) + (locale === "ko" ? "명" : "");
    const quantity = count => num(count) + (locale === "ko" ? "개" : "");
    function rate(x) {
      const value = el("span", "mono", num(x.usageRatePercent));
      if (x.usageRatePercent != null) value.append(el("small", "", "%"));
      return value;
    }
    function draw(metric) {
      const byCount = metric === "totalCount";
      for (const button of buttons.children) button.setAttribute("aria-pressed", String(button.dataset.metric === metric));
      const list = source.slice().sort((a, b) => (b[metric] ?? -1) - (a[metric] ?? -1));
      const top = list[0];
      if (!top) {
        body.replaceChildren(empty());
        return;
      }
      const best = el("div", "sg-champ");
      const visual = el("div", "sg-lens");
      visual.append(image(top.icon, "sg-art"));
      const description = el("div", "sg-best");
      const amount = el("span", "sg-amount");
      if (byCount) amount.append(rate(top), " " + text("usage"));
      else amount.append(el("span", "mono", users(top.characterCount)), el("i"), el("span", "mono", quantity(top.totalCount)));
      description.append(el("span", "", text(byCount ? "equipped" : "first")), el("h3", "", name(top.name, "stats")), amount);
      const score = el("b");
      if (byCount) {
        const total = el("span", "mono", num(top.totalCount));
        if (locale === "ko") total.append(el("small", "", "개"));
        score.append(total);
      } else score.append(rate(top));
      best.append(visual, description, score);
      const cap = el("div", "sg-deck-grid sg-cap");
      for (const key of ["rank", "option", byCount ? "count" : "usage", "people", byCount ? "usage" : "quantity"]) cap.append(el("span", "", text(key)));
      body.replaceChildren(best, cap);
      list.slice(1).forEach(x => {
        const row = el("div", "sg-deck-grid sg-deck-row");
        const graph = el("div");
        const meter = el("span", "sg-meter");
        const bar = el("i");
        const width = byCount ? Number(x.totalCount) / (Number(top.totalCount) || 1) * 100 : Number(x.usageRatePercent);
        bar.style.width = Math.min(100, Math.max(0, width || 0)) + "%";
        meter.setAttribute("aria-hidden", "true");
        meter.append(bar);
        const value = el("b");
        value.append(byCount ? el("span", "mono", quantity(x.totalCount)) : rate(x));
        graph.append(meter, value);
        const rank = list.findIndex(y => y[metric] === x[metric]) + 1;
        row.append(el("span", "mono", rank), el("b", "", name(x.name, "stats")), graph,
          el("span", "mono", users(x.characterCount)), byCount ? rate(x) : el("span", "mono", quantity(x.totalCount)));
        body.append(row);
      });
    }
    for (const key of ["usageRatePercent", "totalCount"]) {
      const button = el("button", "", text(key === "totalCount" ? "count" : "usage"));
      button.dataset.metric = key;
      button.addEventListener("click", () => { order[kind] = key; draw(key); });
      buttons.append(button);
    }
    draw(order[kind]);
    return deck;
  }

  function mount(root) {
    const top = el("div", "sg-top");
    const title = el("div", "sg-title");
    const copy = el("div", "sg-titlecopy");
    const crumb = el("div", "sg-crumb");
    const back = byId("contribution-back-button");
    back.className = "sg-back";
    crumb.append(back, el("i"), root.querySelector('[data-i18n="contributionStatsTitle"]'));
    const heading = el("h1");
    heading.append(byId("contribution-dungeon-title"), el("span", "sg-heading-label"));
    copy.append(crumb, heading);
    const region = el("div", "sg-region");
    const picker = byId("setup-guide-regions");
    picker.className = "sg-picker";
    region.append(picker);
    title.append(copy, region);
    const video = el("a", "sg-video");
    video.href = "https://youtu.be/HGyWBdw_w-c";
    video.target = "_blank";
    video.rel = "noopener noreferrer";
    video.append(el("strong"), el("span"), el("b", "", "YouTube ↗"));
    const jobs = byId("contribution-tabs");
    jobs.className = "sg-classes";
    top.append(title, video, jobs);

    const content = byId("contribution-content");
    content.className = "sg-main";
    const tools = el("div", "sg-tools");
    const categories = byId("setup-guide-categories");
    categories.className = "sg-tabs";
    const meta = el("button", "sg-meta");
    tools.append(categories, meta);
    const results = byId("contribution-rows");
    results.className = "sg-content";
    const footer = el("div", "sg-foot");
    const open = el("button", "sg-about");
    footer.append(open, el("span", "sg-time"));
    content.replaceChildren(tools, results, footer);

    const dialog = el("dialog", "sg-dialog");
    const panel = el("div", "sg-sheet");
    const bar = el("header", "sg-sheet-head");
    const close = el("button", "sg-dismiss", "×");
    const details = root.querySelector(".contribution-method");
    const headingText = details.querySelector("summary");
    const help = el("h2", "sg-help-title");
    help.id = "setup-guide-method-heading";
    help.dataset.i18n = headingText.dataset.i18n;
    help.textContent = headingText.textContent;
    headingText.remove();
    bar.append(help, close);
    const summary = byId("contribution-summary");
    summary.className = "sg-summary-data";
    panel.append(bar, summary, ...details.children, el("p", "sg-soul-note"), el("p", "sg-usage-note"));
    dialog.append(panel);
    dialog.setAttribute("aria-labelledby", help.id);
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    for (const trigger of [open, meta]) {
      trigger.setAttribute("aria-haspopup", "dialog");
      trigger.addEventListener("click", () => dialog.showModal());
    }
    const states = Array.from(root.querySelectorAll(".contribution-state"));
    root.replaceChildren(top, ...states, content, dialog);
    root.classList.add("nm-guide");
  }

  function heading({ locale, text }) {
    const root = byId("contribution-surface");
    if (!root.classList.contains("nm-guide")) mount(root);
    root.dataset.guideLocale = locale;
    const get = selector => root.querySelector(selector);
    get(".sg-back").replaceChildren(el("span", "", "←"), text("back"));
    get(".sg-heading-label").textContent = text("guide");
    get(".sg-video strong").textContent = text("daevanionVideo");
    get(".sg-video span").textContent = text("daevanionIntro");
    for (const button of byId("contribution-tabs").children) {
      const n = button.querySelector("small");
      button.title = button.textContent.slice(0, -n.textContent.length) + " · " + n.textContent;
      button.className = "sg-class";
    }
    return get;
  }

  function available() {
    return [globalThis.NotMeterGuideSoul, globalThis.NotMeterGuideArcana, globalThis.NotMeterGuideSkills].every(fn => typeof fn === "function");
  }

  function prepare(locale) {
    if (!available()) return;
    const get = heading(context({ locale }));
    const active = get('.sg-class[aria-pressed="true"]');
    const title = byId("contribution-dungeon-title");
    title.replaceChildren();
    if (active) {
      for (const item of active.querySelectorAll(":scope > span")) title.append(item.cloneNode(true));
    }
  }

  function update(ctx) {
    const { job, jobLabel, t, text, locale, num } = ctx;
    const get = heading(ctx);
    get(".sg-soul-note").textContent = t("setupGuideSoulNote");
    get(".sg-usage-note").textContent = t("setupGuideUsageHelp");
    get(".sg-dismiss").setAttribute("aria-label", t("closeAria"));
    const meta = get(".sg-meta");
    const confidence = byId("contribution-low-samples");
    const level = el("strong", "sg-level");
    level.dataset.trust = confidence.dataset.confidence;
    level.append(el("i"), confidence.textContent);
    meta.replaceChildren(symbol("people"), el("span", "", jobLabel),
      el("b", "mono", num(job.sampledCharacters) + (locale === "ko" ? "명" : "")), el("i"),
      el("span", "sg-conf", text("confidence")), level, symbol("info"));
    meta.title = text("about");
    const time = get(".sg-time");
    time.replaceChildren(symbol("clock"), el("span", "mono", byId("contribution-period").textContent + (locale === "ko" ? " 기준" : "")));
    const about = get(".sg-about");
    about.replaceChildren(symbol("info"), el("span", "sg-foot-note", text("note")), el("span", "sg-foot-short", text("about")));
  }

  function render(input) {
    if (!available()) return null;
    const ctx = context(input);
    const album = el("div", "sg-album");
    album.append(stones(ctx, "manastones"), stones(ctx, "spiritStones"));
    const panels = [
      ["stones", album],
      ["soul", globalThis.NotMeterGuideSoul(ctx)],
      ["arcana", globalThis.NotMeterGuideArcana(ctx)],
      ["skills", globalThis.NotMeterGuideSkills(ctx)],
    ];
    update(ctx);
    return panels;
  }

  globalThis.NotMeterSetupGuideBook = Object.freeze({ prepare, render });
})();
