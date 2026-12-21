(() => {
  "use strict";
  const copy = {
    "ko": {
      all: "전체 지역", search: "보스 · 키벨리스크 검색", more: "{n}개 더 보기", fold: "접기", noMatch: "검색 결과가 없습니다.", close: "닫기",
      server: "서버", local: "내 시간", fixed: "고정 일정", remaining: "남음", wait: "주기 대기", progress: "3시간 주기 중 {pct}% 경과",
      empty: "표시할 출현 예정 정보가 없습니다.", note: "고정 일정은 게임 클라이언트 기준이며, 점검·실시간 변경으로 달라질 수 있습니다.",
    },
    "en": {
      all: "All areas", search: "Search bosses or Kisk locations", more: "Show {n} more", fold: "Show less", noMatch: "No matches found.", close: "Close",
      server: "Server", local: "Your time", fixed: "Fixed schedule", remaining: "Remaining", wait: "Waiting for cycle", progress: "{pct}% of the 3-hour window",
      empty: "No upcoming spawn information.", note: "Fixed schedules may change with maintenance or live updates.",
    },
    "zh-TW": {
      all: "所有區域", search: "搜尋首領或奇柏利斯克", more: "再顯示 {n} 個", fold: "收合", noMatch: "找不到符合的結果。", close: "關閉",
      server: "伺服器", local: "我的時間", fixed: "固定時程", remaining: "剩餘", wait: "等待週期", progress: "3 小時週期已過 {pct}%",
      empty: "沒有即將出現的資訊。", note: "固定時程可能因維護或即時調整而變更。",
    },
    "ja-JP": {
      all: "全エリア", search: "ボス・キベリスクを検索", more: "さらに{n}件表示", fold: "折りたたむ", noMatch: "該当する結果はありません。", close: "閉じる",
      server: "サーバー", local: "現地時刻", fixed: "固定スケジュール", remaining: "残り", wait: "周期待ち", progress: "3時間周期の {pct}% 経過",
      empty: "次の出現情報はありません。", note: "固定スケジュールはメンテナンスなどで変更される場合があります。",
    },
    "de-DE": {
      all: "Alle Gebiete", search: "Boss oder Ort suchen", more: "{n} weitere anzeigen", fold: "Weniger anzeigen", noMatch: "Keine Treffer.", close: "Schließen",
      server: "Server", local: "Ortszeit", fixed: "Fester Zeitplan", remaining: "Verbleibend", wait: "Wartezeit", progress: "{pct}% des 3-Stunden-Fensters",
      empty: "Keine bevorstehenden Spawn-Daten.", note: "Feste Zeiten können sich durch Wartung oder Updates ändern.",
    },
    "fr-FR": {
      all: "Toutes les zones", search: "Rechercher un boss ou un lieu", more: "Afficher {n} de plus", fold: "Réduire", noMatch: "Aucun résultat.", close: "Fermer",
      server: "Serveur", local: "Heure locale", fixed: "Horaire fixe", remaining: "Restant", wait: "Cycle en attente", progress: "{pct}% de la fenêtre de 3 heures",
      empty: "Aucune apparition à venir.", note: "Les horaires fixes peuvent changer avec la maintenance ou les mises à jour.",
    },
    "es-ES": {
      all: "Todas las zonas", search: "Buscar jefe o ubicación", more: "Mostrar {n} más", fold: "Mostrar menos", noMatch: "Sin resultados.", close: "Cerrar",
      server: "Servidor", local: "Hora local", fixed: "Horario fijo", remaining: "Restante", wait: "En espera", progress: "{pct}% de la ventana de 3 horas",
      empty: "No hay próximas apariciones.", note: "Los horarios fijos pueden cambiar por mantenimiento o actualizaciones.",
    },
    "pt-BR": {
      all: "Todas as áreas", search: "Buscar chefe ou local", more: "Mostrar mais {n}", fold: "Mostrar menos", noMatch: "Nenhum resultado.", close: "Fechar",
      server: "Servidor", local: "Hora local", fixed: "Horário fixo", remaining: "Restante", wait: "Aguardando ciclo", progress: "{pct}% da janela de 3 horas",
      empty: "Sem próximas aparições.", note: "Os horários fixos podem mudar com manutenções ou atualizações.",
    },
    "ru-RU": {
      all: "Все зоны", search: "Поиск по боссу или месту", more: "Показать ещё {n}", fold: "Свернуть", noMatch: "Ничего не найдено.", close: "Закрыть",
      server: "Сервер", local: "Местное время", fixed: "Фиксированное расписание", remaining: "Осталось", wait: "Ожидание цикла", progress: "{pct}% трёхчасового окна",
      empty: "Нет данных о ближайших появлениях.", note: "Фиксированное расписание может меняться при обслуживании или обновлениях.",
    },
    "vi": {
      all: "Tất cả khu vực", search: "Tìm trùm hoặc vị trí", more: "Xem thêm {n}", fold: "Thu gọn", noMatch: "Không có kết quả.", close: "Đóng",
      server: "Máy chủ", local: "Giờ địa phương", fixed: "Lịch cố định", remaining: "Còn lại", wait: "Chờ chu kỳ", progress: "Đã qua {pct}% cửa sổ 3 giờ",
      empty: "Chưa có lịch xuất hiện sắp tới.", note: "Lịch cố định có thể thay đổi do bảo trì hoặc cập nhật.",
    },
    "th": {
      all: "ทุกพื้นที่", search: "ค้นหาบอสหรือสถานที่", more: "แสดงอีก {n} รายการ", fold: "ย่อ", noMatch: "ไม่พบผลลัพธ์", close: "ปิด",
      server: "เซิร์ฟเวอร์", local: "เวลาท้องถิ่น", fixed: "กำหนดการคงที่", remaining: "เหลือ", wait: "รอรอบ", progress: "ผ่านไป {pct}% ของช่วง 3 ชั่วโมง",
      empty: "ไม่มีข้อมูลการเกิดที่กำลังจะมาถึง", note: "กำหนดการอาจเปลี่ยนได้จากการปิดปรับปรุงหรืออัปเดต",
    },
  };
  const node = (tag, cls, text) => {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const portraitUrl = new URL("./field-boss-portraits.js?v=20261222-districts", document.currentScript.src);
  const hour = 3600000;
  const pad = n => String(n).padStart(2, "0");
  const normalize = text => text.normalize("NFC").toLowerCase().replace(/\s+/g, "");
  const scenes = ["ruins", "cavern", "crystal", "sanctuary", "tower", "cavern"];
  const worldAreas = { 1010: 0, 1110: 1, 20: 4 };
  const views = new WeakMap();
  let loading = false;

  function loadPortraits() {
    if (globalThis.NotMeterFieldBossPortraits || loading) return;
    loading = true;
    const tag = document.createElement("script");
    tag.src = portraitUrl.href;
    tag.onload = () => {
      for (const image of document.querySelectorAll("#field-boss-surface img[data-fb-art]")) applyArt(image);
    };
    tag.onerror = () => { loading = false; tag.remove(); };
    document.head.append(tag);
  }

  function applyArt(image) {
    const art = globalThis.NotMeterFieldBossPortraits;
    const id = image.dataset.fbArt;
    const source = art?.crests[id] || art?.bosses[id];
    if (source) {
      image.src = source;
      image.classList.remove("fb-fallback");
      image.hidden = false;
    } else if (Number(id) < 3) {
      image.hidden = true;
    } else {
      image.src = "./assets/boss-icon.png";
      image.classList.add("fb-fallback");
    }
  }

  function artwork(id) {
    const image = node("img", Number(id) < 3 ? "fb-crest" : "");
    image.dataset.fbArt = id;
    image.alt = "";
    image.decoding = "async";
    applyArt(image);
    return image;
  }

  function control(cls, text, action) {
    const button = node("button", cls, text);
    button.type = "button";
    button.addEventListener("click", action);
    return button;
  }

  function countdown(ms, locale) {
    const sec = Math.ceil(ms / 1000);
    const h = Math.floor(sec / 3600);
    if (h >= 24) {
      return new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "short" }).format(Math.floor(h / 24)) + " " +
        new Intl.NumberFormat(locale, { style: "unit", unit: "hour", unitDisplay: "short" }).format(h % 24);
    }
    return (h ? pad(h) + ":" : "") + pad(Math.floor(sec / 60) % 60) + ":" + pad(sec % 60);
  }

  function mount(host, panel) {
    loadPortraits();
    let context, words, zone, date, local, area = "", scope, query = "", signature, selected;
    const expanded = new Set(), rowViews = [];
    const filters = node("div", "fb-district-filters");
    const nav = node("nav", "fbx-area-nav");
    const search = node("label", "fb-district-search");
    const input = node("input");
    input.type = "search";
    input.autocomplete = "off";
    input.maxLength = 80;
    input.addEventListener("input", () => { query = normalize(input.value); update(); });
    search.append(input);
    filters.append(nav, search);
    const board = node("div", "fb-districts");
    const empty = node("p", "fb-district-empty");
    const footnote = node("p", "fb-district-caption");
    const dialog = node("dialog", "fb-detail");
    dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    dialog.addEventListener("close", () => { selected = null; dialog.replaceChildren(); });
    host.replaceChildren(filters, board, empty, footnote, dialog);

    function buildNav() {
      nav.setAttribute("aria-label", words.all);
      nav.replaceChildren(...[{ id: "", name: words.all }, ...context.areas].map(item => {
        const button = control("fbx-area", item.name, () => {
          area = item.id;
          try { localStorage.setItem("nm-fbx-area:" + scope, area); } catch {}
          for (const option of nav.children) option.setAttribute("aria-pressed", String(option.dataset.area === area));
          update();
        });
        button.dataset.area = item.id;
        button.setAttribute("aria-pressed", String(area === item.id));
        if (!item.id) button.append(node("small"));
        return button;
      }));
    }

    function set(next) {
      const changed = !context || context.key !== next.key || context.locale !== next.locale || context.zone !== next.zone;
      context = next;
      signature = null;
      if (!changed) {
        if (selected) {
          const replacement = next.items.find(item => item.id === selected.item.id && item.time === selected.item.time);
          if (replacement) selected.item = replacement;
          else dialog.close();
        }
        return;
      }
      if (dialog.open) dialog.close();
      words = copy[next.locale] || copy.en;
      const key = next.key.split(":")[0];
      if (scope !== key) {
        scope = key;
        try { area = localStorage.getItem("nm-fbx-area:" + scope) || ""; } catch { area = ""; }
      }
      if (!next.areas.some(item => item.id === area)) area = "";
      input.value = query = "";
      expanded.clear();
      input.placeholder = words.search;
      input.setAttribute("aria-label", words.search);
      footnote.textContent = words.note;
      footnote.hidden = panel.id === "field-boss-global";
      const timeOptions = { hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
      zone = new Intl.DateTimeFormat("en-GB", { ...timeOptions, timeZone: next.zone });
      const options = { ...timeOptions, month: "numeric", day: "numeric", second: "2-digit" };
      date = new Intl.DateTimeFormat(next.locale, { ...options, timeZone: next.zone });
      local = new Intl.DateTimeFormat(next.locale, options);
      buildNav();
    }

    function schedule(item) {
      return [item.schedule || (item.fixed ? words.fixed : ""), item.location].filter(Boolean).join(" · ");
    }

    function watchButton(item) {
      return item.alert && globalThis.NotMeterBossAlerts?.createButton?.({ ...item.alert, targetAt: item.time });
    }

    function fillTimer(timer, delta) {
      const value = countdown(delta, context.locale);
      if (timer.textContent !== value) timer.textContent = value;
      const status = delta <= 300000 ? "hot" : delta <= 900000 ? "soon" : "";
      if (timer.dataset.status !== status) timer.dataset.status = status;
    }

    function showDetail(item, region) {
      const body = node("div", "fb-detail-body");
      const top = node("div", "fb-detail-top");
      const close = control("fb-detail-close", "×", () => dialog.close());
      close.setAttribute("aria-label", words.close);
      top.append(node("strong", "", region.name), close);
      const portrait = node("div", "fb-detail-scene");
      portrait.dataset.scene = scenes[worldAreas[region.id] ?? Number(region.id)] || "tower";
      const title = node("div");
      title.append(node("h2", "", item.name), node("span", "", schedule(item)));
      portrait.append(artwork(item.alert?.code ?? item.id.split(":").pop()), title);
      const spec = node("dl");
      const timer = node("dd", "fb-remaining");
      spec.append(node("dt", "", words.remaining), timer, node("dt", "", words.server), node("dd", "", date.format(item.time)),
        node("dt", "", words.local), node("dd", "", local.format(item.time)));
      const cycle = node("p", "fb-detail-cycle");
      body.append(top, portrait, spec, cycle);
      const button = watchButton(item);
      if (button) body.append(button);
      selected = { item, timer, cycle };
      dialog.setAttribute("aria-label", item.name);
      dialog.replaceChildren(body);
      updateDetail(Date.now());
      dialog.showModal();
    }

    function updateDetail(now) {
      if (!selected) return;
      const { item, timer, cycle } = selected;
      const delta = item.time - now;
      if (delta <= 0 || !context.items.includes(item)) { dialog.close(); return; }
      fillTimer(timer, delta);
      const pct = Math.floor(100 * (1 - delta / (3 * hour)));
      const label = pct < 0 ? words.wait : words.progress.replace("{pct}", String(pct));
      if (cycle.textContent !== label) cycle.textContent = label;
    }

    function row(item, region, now) {
      const container = node("div", "fb-district-row");
      const info = control("fb-district-info", undefined, () => showDetail(item, region));
      const avatar = node("span", "fb-face");
      avatar.append(artwork(item.alert?.code ?? item.id.split(":").pop()));
      const who = node("span", "fb-district-who");
      const detail = schedule(item);
      who.append(node("strong", "fb-district-name", item.name), node("small", "", detail || "—"));
      const times = node("span", "fb-district-times"), timer = node("strong", "fb-remaining");
      const stamp = node("time", "", zone.format(item.time));
      stamp.dateTime = new Date(item.time).toISOString();
      if (item.time - now >= 24 * hour) {
        stamp.textContent = new Intl.DateTimeFormat(context.locale, {
          timeZone: context.zone, month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
        }).format(item.time);
      }
      times.append(timer, stamp);
      info.title = [item.name, detail, words.server + " " + date.format(item.time), words.local + " " + local.format(item.time)].filter(Boolean).join("\n");
      info.setAttribute("aria-haspopup", "dialog");
      info.append(avatar, who, times);
      container.append(info);
      const button = watchButton(item);
      if (button) container.append(button);
      rowViews.push({ item, timer });
      return container;
    }

    function draw(items, now) {
      rowViews.length = 0;
      const panels = [];
      for (const region of context.areas) {
        if (area && region.id !== area) continue;
        const list = items.filter(item => item.area === region.id);
        if (!list.length) continue;
        const index = worldAreas[region.id] ?? Number(region.id);
        const section = node("section", "fb-district");
        section.dataset.area = region.id;
        section.dataset.scene = scenes[index] || "tower";
        const heading = node("header", "fb-district-top");
        heading.append(artwork(index < 4 ? index % 2 : 2), node("h2", "", region.name), node("b", "", String(list.length)));
        const rows = node("div", "fb-district-list");
        const full = area || query || expanded.has(region.id);
        rows.replaceChildren(...list.slice(0, full ? list.length : 4).map(item => row(item, region, now)));
        section.append(heading, rows);
        if (!area && !query && list.length > 4) {
          const more = control("fb-district-more", full ? words.fold : words.more.replace("{n}", String(list.length - 4)), () => {
            const scroll = section.getBoundingClientRect().top;
            if (full) expanded.delete(region.id);
            else expanded.add(region.id);
            update();
            const current = [...board.children].find(el => el.dataset.area === region.id);
            current?.querySelector(".fb-district-more")?.focus({ preventScroll: true });
            if (full && scroll < 0) current?.scrollIntoView({ block: "nearest" });
          });
          more.setAttribute("aria-expanded", String(Boolean(full)));
          section.append(more);
        }
        panels.push(section);
      }
      board.classList.toggle("fb-single", Boolean(area) || panels.length === 1);
      board.replaceChildren(...panels);
      board.hidden = !panels.length;
      empty.hidden = Boolean(panels.length);
      empty.textContent = query ? words.noMatch : words.empty;
    }

    function update(now = Date.now()) {
      if (!context || host.closest("[hidden]")) return;
      const mine = panel.classList.contains("fbx-mine");
      for (const item of context.items) if (item.renew && item.time <= now) item.time = item.renew(now);
      const all = context.items.filter(item => item.time > now && (!mine || (item.alert && globalThis.NotMeterBossAlerts?.isWatching?.(item.alert))));
      const items = all.filter(item => (!area || item.area === area) && (!query || normalize(item.name + schedule(item)).includes(query)))
        .sort((a, b) => a.time - b.time);
      const next = [area, query, mine, ...expanded, ...items.map(item => item.id + ":" + item.time + ":" + (item.time - now >= 24 * hour))].join("|");
      if (next !== signature) {
        signature = next;
        draw(items, now);
      }
      const count = nav.firstElementChild.lastElementChild;
      if (count.textContent !== String(all.length)) count.textContent = String(all.length);
      for (const { item, timer } of rowViews) fillTimer(timer, item.time - now);
      updateDetail(now);
      const trigger = panel.querySelector(".fbx-sv-trigger");
      const crest = trigger?.querySelector(".fb-crest");
      const race = Math.floor(Number(context.key.split(":")[1]) / 1000) - 1;
      if (trigger && (race === 0 || race === 1) && crest?.dataset.fbArt !== String(race)) {
        crest?.remove();
        trigger.prepend(artwork(race));
      }
    }
    views.set(host, update);
    return { set, update };
  }

  function refreshFilters() {
    for (const host of document.querySelectorAll("#field-boss-overview, .gfb-overview")) views.get(host)?.();
  }
  document.addEventListener("notmeter:boss-watch-change", refreshFilters);
  document.addEventListener("click", event => {
    if (event.target.closest?.(".fbx-alert-filter")) refreshFilters();
  });
  const headingCopy = {
    ko: ["실시간", "서버별 출현 시간·남은 시간과 내 알림", "지역", "한국", "대만", "글로벌"],
    en: ["Live", "Server spawn schedules, countdowns, and your alerts", "Region", "Korea", "Taiwan", "Global"],
    "zh-TW": ["即時", "各伺服器的出現時間、倒數與我的通知", "地區", "韓國", "台灣", "全球"],
    "ja-JP": ["リアルタイム", "サーバー別の出現時刻・残り時間とマイ通知", "地域", "韓国", "台湾", "グローバル"],
    "de-DE": ["Live", "Spawn-Zeiten, Countdown und eigene Alarme pro Server", "Region", "Korea", "Taiwan", "Global"],
    "fr-FR": ["En direct", "Horaires, comptes à rebours et alertes par serveur", "Région", "Corée", "Taïwan", "Global"],
    "es-ES": ["En directo", "Horarios, cuenta atrás y alertas por servidor", "Región", "Corea", "Taiwán", "Global"],
    "pt-BR": ["Ao vivo", "Horários, contagem regressiva e alertas por servidor", "Região", "Coreia", "Taiwan", "Global"],
    "ru-RU": ["В реальном времени", "Время появления, отсчёт и уведомления по серверам", "Регион", "Корея", "Тайвань", "Глобальный"],
    vi: ["Trực tiếp", "Lịch xuất hiện, đếm ngược và thông báo theo máy chủ", "Khu vực", "Hàn Quốc", "Đài Loan", "Toàn cầu"],
    th: ["สด", "เวลาเกิด เวลาที่เหลือ และการแจ้งเตือนของแต่ละเซิร์ฟเวอร์", "ภูมิภาค", "เกาหลี", "ไต้หวัน", "ทั่วโลก"],
  };
  const service = document.getElementById("field-boss-service-field");
  const heading = document.querySelector(".fbx-page-heading");
  if (service && heading) {
    const renderHeading = () => {
      const locale = globalThis.NotMeterI18n?.normalize(document.documentElement.lang);
      const [live, intro, region, ...names] = headingCopy[locale] || headingCopy.en;
      heading.querySelector(".fbx-crumb span").textContent = live;
      heading.querySelector(".fbx-intro").textContent = intro;
      service.querySelector(".fbx-service-label").textContent = region;
      const tabs = service.querySelector(".fbx-service-tabs");
      tabs.setAttribute("aria-label", region);
      tabs.querySelectorAll("button").forEach((button, index) => { button.textContent = names[index]; });
    };
    renderHeading();
    new MutationObserver(renderHeading).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }
  globalThis.NotMeterFieldBossOverview = { mount };
})();
