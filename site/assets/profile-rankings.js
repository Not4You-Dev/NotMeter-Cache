(() => {
  "use strict";

  const keys = ["ranking", "cp", "itemLevel", "legion", "scope", "legionScope", "worlds", "jobs", "names", "members", "average", "min", "back", "prev", "next", "clear", "limit", "searchLegion"];
  const labels = {
    ko: ["랭킹", "CP 랭킹", "아이템 레벨 랭킹", "레기온 랭킹", "최근 7일 동안 NotMeter에서 확인한 공식 공개 프로필 기준", "최근 7일간 확인된 레기온원이 많은 순으로, 인원이 같으면 평균 CP가 높은 순으로 정렬합니다.", "전체 권역", "전체 직업", "캐릭터명 또는 레기온명", "확인 인원", "평균 CP", "{n}명 이상", "레기온 목록", "이전 페이지", "다음 페이지", "필터 초기화", "최대 5,000위", "레기온명 검색"],
    en: ["Rankings", "CP rankings", "Item level rankings", "Legion rankings", "Official public profiles seen by NotMeter in the last 7 days", "Ranked by members seen in the last 7 days, then by highest average CP.", "All regions", "All classes", "Character or Legion", "Members seen", "Average CP", "{n}+ members", "Legion list", "Previous page", "Next page", "Reset filters", "Top 5,000", "Find a Legion"],
    "zh-TW": ["排行榜", "戰鬥力排行", "道具等級排行", "軍團排行", "以 NotMeter 最近 7 天查到的官方公開角色資料為準", "依最近 7 天確認的軍團成員人數由多至少排序，人數相同時以平均戰鬥力較高者優先。", "所有區域", "所有職業", "角色或軍團名稱", "已確認人數", "平均戰鬥力", "至少 {n} 人", "軍團列表", "上一頁", "下一頁", "重設篩選", "前 5,000 名", "搜尋軍團"],
    "ja-JP": ["ランキング", "戦闘力ランキング", "アイテムレベルランキング", "レギオンランキング", "過去7日間にNotMeterで確認した公式公開プロフィールが対象です", "過去7日間に確認されたレギオンメンバーが多い順で、同数なら平均戦闘力が高い順です。", "全地域", "全クラス", "キャラクター名・レギオン名", "確認人数", "平均戦闘力", "{n}人以上", "レギオン一覧", "前へ", "次へ", "条件をリセット", "上位5,000件", "レギオンを検索"],
    "de-DE": ["Ranglisten", "CP-Rangliste", "Gegenstandsstufe", "Legionen", "Öffentliche Spielprofile, die NotMeter in den letzten 7 Tagen erfasst hat", "Nach Anzahl der in den letzten 7 Tagen erfassten Mitglieder, bei Gleichstand nach höherer Ø-CP.", "Alle Regionen", "Alle Klassen", "Charakter oder Legion", "Erfasst", "Ø CP", "Ab {n} Mitgliedern", "Legionen", "Zurück", "Weiter", "Filter zurücksetzen", "Top 5.000", "Legion suchen"],
    "fr-FR": ["Classements", "Puissance de combat", "Niveau d’objet", "Légions", "Profils publics officiels consultés par NotMeter ces 7 derniers jours", "Classement par nombre de membres vus sur 7 jours, puis par puissance moyenne décroissante.", "Toutes les régions", "Toutes les classes", "Personnage ou légion", "Membres vus", "CP moyens", "{n} membres min.", "Légions", "Précédent", "Suivant", "Réinitialiser", "Top 5 000", "Chercher une légion"],
    "es-ES": ["Clasificaciones", "Poder de combate", "Nivel de objeto", "Legiones", "Perfiles públicos oficiales vistos por NotMeter en los últimos 7 días", "Por número de miembros registrados en los últimos 7 días y, en caso de empate, por mayor CP medio.", "Todas las regiones", "Todas las clases", "Personaje o legión", "Miembros vistos", "CP medio", "Mín. {n} miembros", "Legiones", "Anterior", "Siguiente", "Restablecer", "Top 5000", "Buscar legión"],
    "pt-BR": ["Rankings", "Poder de combate", "Nível de item", "Legiões", "Perfis públicos oficiais vistos pelo NotMeter nos últimos 7 dias", "Por número de membros vistos nos últimos 7 dias e, em caso de empate, por maior CP médio.", "Todas as regiões", "Todas as classes", "Personagem ou legião", "Membros vistos", "CP médio", "Mín. {n} membros", "Legiões", "Anterior", "Próxima", "Redefinir", "Top 5.000", "Buscar legião"],
    "ru-RU": ["Рейтинги", "Боевая мощь", "Уровень предметов", "Легионы", "Открытые профили игры, проверенные NotMeter за последние 7 дней", "Сначала по числу участников за 7 дней, при равенстве — по убыванию средней боевой мощи.", "Все регионы", "Все классы", "Персонаж или легион", "Учтено", "Средняя БМ", "От {n} участников", "К легионам", "Назад", "Далее", "Сбросить", "Топ 5 000", "Найти легион"],
    th: ["อันดับ", "อันดับ CP", "เลเวลไอเทม", "อันดับลีเจียน", "โปรไฟล์สาธารณะทางการที่พบใน NotMeter ในช่วง 7 วันที่ผ่านมา", "เรียงตามจำนวนสมาชิกที่พบใน 7 วันที่ผ่านมา หากเท่ากันจะเรียงตาม CP เฉลี่ยจากมากไปน้อย", "ทุกภูมิภาค", "ทุกอาชีพ", "ชื่อตัวละครหรือลีเจียน", "สมาชิกที่พบ", "CP เฉลี่ย", "{n} คนขึ้นไป", "รายชื่อลีเจียน", "หน้าก่อนหน้า", "หน้าถัดไป", "ล้างตัวกรอง", "5,000 อันดับแรก", "ค้นหาลีเจียน"],
    vi: ["Xếp hạng", "Xếp hạng CP", "Cấp vật phẩm", "Quân đoàn", "Hồ sơ công khai chính thức mà NotMeter ghi nhận trong 7 ngày qua", "Xếp theo số thành viên ghi nhận trong 7 ngày qua, nếu bằng nhau thì ưu tiên CP trung bình cao hơn.", "Tất cả khu vực", "Mọi lớp", "Nhân vật hoặc quân đoàn", "Đã ghi nhận", "CP trung bình", "Từ {n} người", "Quân đoàn", "Trang trước", "Trang sau", "Đặt lại", "Top 5.000", "Tìm quân đoàn"],
  };
  const icons = {
    overall: "M8 21h8M12 17v4M6 4h12v6a6 6 0 0 1-12 0zM6 6H2v2a4 4 0 0 0 4 4m12-6h4v2a4 4 0 0 1-4 4",
    close: "M6 6l12 12M18 6 6 18", check: "m5 12 4 4 10-10",
    down: "m6 9 6 6 6-6", right: "m9 6 6 6-6 6", left: "m15 6-6 6 6 6",
    search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5 21 21",
    reset: "M4 10a8 8 0 1 1 1.8 7M4 4v6h6", order: "M12 4v16m-6-6 6 6 6-6",
    crown: "M4 16 2 6l6 5 4-8 4 8 6-5-2 10zM5 20h14",
  };
  const metrics = ["overall", "cp", "itemLevel", "legion"];
  const metricIcons = { cp: "combat-power.png", itemLevel: "item-level.png", legion: "ranking-legion.png" };
  function metricIcon(metric, alt = "") {
    return image("./assets/" + metricIcons[metric], "pr-metric-icon pr-" + metric, alt);
  }
  const regions = ["kr", "tw", "ww"];
  const worlds = ["nae", "naw", "eu", "la", "as"];
  const memberThresholds = ["5", "10", "20", "30"];
  const roster = ["검성", "수호성", "살성", "궁성", "마도성", "정령성", "치유성", "호법성", "권성"];
  const pageSize = 25;
  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  function glyph(key) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("viewBox", "0 0 24 24");
    el.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(el.namespaceURI, "path");
    path.setAttribute("d", icons[key]);
    el.append(path);
    return el;
  }
  function button(cls, text, action, icon) {
    const el = node("button", cls, text);
    el.type = "button";
    if (icon) el.prepend(glyph(icon));
    el.onclick = action;
    return el;
  }
  function image(src, cls, alt = "") {
    const el = node("img", cls);
    el.alt = alt;
    el.referrerPolicy = "no-referrer";
    el.src = src;
    return el;
  }
  function portrait(row, cls) {
    try {
      const url = new URL(row.profileImage);
      if (url.origin !== "https://profileimg.plaync.com" || url.username || url.password) return null;
      const el = image(url.href, cls);
      el.onerror = () => el.remove();
      return el;
    } catch {
      return null;
    }
  }
  const choice = (s, values, fallback = "") => values.includes(s) ? s : fallback;
  const textParam = s => String(s || "").normalize("NFC").trim().slice(0, 64);
  function stateFromUrl(ctx) {
    const params = new URLSearchParams(location.search);
    const metric = globalThis.NotMeterHomepage?.isProfileRanking?.() ? choice(params.get("metric"), metrics, "overall") : "overall";
    const auto = ctx.service === "Global" ? "ww" : ctx.locale === "zh-TW" ? "tw" : "kr";
    let fallback = auto;
    try { fallback = choice(localStorage.getItem("notmeter-profile-region:" + ctx.service), regions, auto); } catch {}
    const region = choice(params.get("region"), regions, fallback);
    const serverId = /^[12]\d{3}$/.test(params.get("serverId")) ? params.get("serverId") : "";
    return {
      metric, region,
      globalRegion: region === "ww" ? choice(params.get("globalRegion"), worlds) : "",
      serverId,
      job: metric === "legion" ? "" : choice(params.get("job"), roster),
      faction: choice(params.get("faction"), ["elyos", "asmodian"]),
      q: textParam(params.get("q")),
      minMembers: metric === "legion" ? choice(params.get("minMembers"), memberThresholds) : "",
      legion: metric === "legion" || !serverId ? "" : textParam(params.get("legion")),
      page: Math.min(5000 / pageSize, Math.max(1, parseInt(params.get("page"), 10) || 1)),
    };
  }
  function paramsFor(state) {
    const params = new URLSearchParams();
    if (state.metric !== "overall") {
      for (const [key, value] of Object.entries(state)) {
        if (value && !(key === "page" && value === 1)) params.set(key, value);
      }
    }
    return params;
  }
  function linkTo(row, region) {
    const url = new URL("./", location.href);
    url.search = new URLSearchParams({ view: "character", region, serverId: row.serverId, name: row.name, characterId: row.characterId });
    if (region === "ww") url.searchParams.set("globalRegion", row.globalRegion);
    return url.href;
  }

  function create(root) {
    const main = root.querySelector(".t10-page");
    const nav = node("nav", "pr-nav");
    const tabs = node("div", "pr-tabs");
    const areas = node("div", "pr-areas");
    const services = node("div", "pr-services");
    services.setAttribute("role", "group");
    nav.append(tabs, services);
    const pane = node("section", "pr-page");
    main.before(nav);
    main.after(pane);
    let state, ctx, title, refresh, signature, request, searchTimer, lastResult, search, serverMenu;
    let rankingsReady = false;
    let dismissServers;
    const copy = key => globalThis.NotMeterCharacter.rankingLabel(key);
    const t = key => (labels[ctx.locale === "th-TH" ? "th" : ctx.locale] || labels.en)[keys.indexOf(key)];
    const heading = metric => metric === "overall" ? title : t(metric);
    const regionLabel = region => region === "ww" && ctx.locale === "ko" ? "글로벌" :
      copy(({ kr: "regionKr", tw: "regionTw", ww: "regionGlobal" })[region]);
    const serverLabel = row => globalThis.NotMeterCharacter.characterServerName({ ...row, region: state.region }) || row.serverName;
    const fmt = value => value > 0 ? value.toLocaleString(ctx.locale, { maximumFractionDigits: 1 }) : "—";
    const scope = () => state.region + "/" + state.globalRegion;
    const isLegion = () => state.metric === "legion";

    function navigate(change, replace = false) {
      const next = { ...state, page: 1, ...change };
      if (next.metric === "legion") Object.assign(next, { job: "", legion: "" });
      else next.minMembers = "";
      const url = new URL(location.href);
      for (const key of Object.keys(next)) url.searchParams.delete(key);
      url.searchParams.set("view", "class-top10");
      for (const [key, val] of paramsFor(next)) url.searchParams.set(key, val);
      if (url.href !== location.href) {
        history[replace ? "replaceState" : "pushState"]({ ...history.state, notMeterStatsView: "class-top10" }, "", url);
      }
      globalThis.NotMeterHomepage?.syncRankingRoute?.();
      refresh();
    }
    function changeMetric(metric) {
      if (metric !== state.metric) navigate({ metric, q: isLegion() || metric === "legion" ? "" : state.q });
    }
    function selectRegion(region) {
      if (region === state.region) return;
      try { localStorage.setItem("notmeter-profile-region:" + ctx.service, region); } catch {}
      navigate({ region, globalRegion: "", serverId: "", legion: "", q: "", faction: "", job: "", minMembers: "" });
    }
    async function checkAvailability(region) {
      request = new AbortController();
      const { signal } = request;
      try {
        const params = new URLSearchParams({ region, metric: "cp", pageSize: "1" });
        const data = await globalThis.NotMeterCharacter.profileRankings(params, signal);
        if (signal.aborted || data?.region !== region || data.metric !== "cp" ||
            !Array.isArray(data.rows) || !Number.isInteger(data.total)) return;
        rankingsReady = true;
        nav.hidden = false;
      } catch (error) {
        if (!signal.aborted && [404, 405].includes(error?.status)) nav.hidden = true;
      }
    }
    function drawNav() {
      nav.hidden = false;
      nav.setAttribute("aria-label", t("ranking"));
      tabs.replaceChildren(...metrics.map(metric => {
        const tab = button("pr-tab", "", () => changeMetric(metric));
        tab.append(metric === "overall" ? glyph(metric) : metricIcon(metric), node("span", "", heading(metric)));
        if (metric === state.metric) tab.setAttribute("aria-current", "page");
        tab.dataset.metric = metric;
        return tab;
      }));
      services.hidden = state.metric !== "overall";
      if (!services.hidden) {
        services.setAttribute("aria-label", copy("searchRegion"));
        const domestic = ctx.locale === "ko" ? "한국·대만" : ctx.locale === "zh-TW" ? "韓國・台灣" : "KR / TW";
        services.replaceChildren(...[["KR/TW", domestic], ["Global", regionLabel("ww")]].map(([service, name]) => {
          const pick = button("", name, () => globalThis.NotMeterHomepage.selectTop10Service(service));
          pick.dataset.service = service;
          pick.setAttribute("aria-pressed", String(ctx.service === service));
          return pick;
        }));
        return;
      }
      areas.setAttribute("role", "group");
      areas.setAttribute("aria-label", copy("searchRegion"));
      areas.replaceChildren(...regions.map(region => {
        const choice = button("", regionLabel(region), () => selectRegion(region));
        choice.setAttribute("aria-pressed", String(state.region === region));
        choice.dataset.region = region;
        return choice;
      }));
    }
    function select(key, label, options, onChange) {
      const box = node("label", "pr-select pr-" + key);
      const control = node("select");
      control.name = key;
      control.setAttribute("aria-label", label);
      control.append(new Option(label, ""), ...options.map(([value, text]) => new Option(text, value)));
      control.value = state[key];
      control.onchange = () => onChange(control.value);
      box.append(control, glyph("down"));
      return box;
    }
    function memberButtons() {
      const group = node("div", "pr-minMembers");
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", t("members"));
      group.append(node("span", "", t("members")));
      for (const minMembers of ["", ...memberThresholds]) {
        const pick = button("", minMembers ? minMembers + "+" : copy("searchAll"), () => {
          if (state.minMembers !== minMembers) navigate({ minMembers });
        });
        pick.dataset.minMembers = minMembers;
        pick.setAttribute("aria-pressed", String(state.minMembers === minMembers));
        if (minMembers) pick.setAttribute("aria-label", t("min").replace("{n}", minMembers));
        group.append(pick);
      }
      return group;
    }
    function jobButtons() {
      const jobs = node("div", "pr-jobs");
      jobs.setAttribute("role", "group");
      jobs.setAttribute("aria-label", t("jobs"));
      for (const job of ["", ...roster]) {
        const pick = button("pr-job", "", () => {
          if (state.job !== job) navigate({ job });
        });
        pick.dataset.job = job;
        pick.setAttribute("aria-pressed", String(state.job === job));
        if (job) {
          const icon = jobIcon({ job });
          icon.alt = "";
          pick.append(icon);
        }
        pick.append(node("span", "", job ? ctx.jobName(job) : t("jobs")));
        jobs.append(pick);
      }
      return jobs;
    }

    function serverPicker() {
      const box = node("div", "pr-serverId");
      const label = node("span");
      const trigger = button("pr-server-button", "", toggle);
      trigger.append(label, glyph("down"));
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-controls", "pr-server-options");
      const panel = node("section", "pr-server-panel");
      panel.id = "pr-server-options";
      panel.hidden = true;
      panel.setAttribute("aria-label", copy("serverFilter"));
      const head = node("div", "pr-server-head");
      const field = node("label", "pr-server-field");
      const query = node("input", "pr-server-query");
      query.type = "search";
      query.placeholder = copy("serverSearch");
      query.setAttribute("aria-label", query.placeholder);
      query.autocomplete = "off";
      query.maxLength = 64;
      field.append(glyph("search"), query);
      const close = button("pr-server-close", "", () => hide(true), "close");
      close.setAttribute("aria-label", copy("serverClose"));
      const list = node("div", "pr-server-list");
      const all = option("", copy("globalAllServers"));
      head.append(field, all, close);
      panel.append(head, list);
      box.append(trigger, panel);
      let available = [];
      let listeners;

      function option(id, text) {
        const pick = button("pr-server-option", text, () => {
          hide(true);
          if (state.serverId !== id) navigate({ serverId: id, legion: "" });
        }, id === state.serverId ? "check" : null);
        pick.dataset.serverId = id;
        pick.setAttribute("aria-pressed", String(id === state.serverId));
        return pick;
      }
      function draw() {
        const term = query.value.trim();
        const groups = new Map();
        for (const row of available) {
          if (!globalThis.NotMeterCharacter.rankingServerMatches(row, state.region, term)) continue;
          const world = row.globalRegion;
          const faction = copy(row.faction === "elyos" ? "searchElyos" : "searchAsmodian");
          const group = world ? globalThis.NotMeterCharacter.globalRegionName(world) + " · " + faction : faction;
          if (!groups.has(group)) {
            const section = node("section", "pr-server-group");
            section.dataset.faction = row.faction;
            section.dataset.world = world || "";
            section.append(node("strong", "", group));
            groups.set(group, section);
          }
          const name = world ? globalThis.NotMeterCharacter.globalServerName(row) : serverLabel(row);
          const pick = option(String(row.serverId), name);
          pick.setAttribute("aria-label", group + " · " + name);
          groups.get(group).append(pick);
        }
        const sections = Array.from(groups.values());
        sections.sort((a, b) => worlds.indexOf(a.dataset.world) - worlds.indexOf(b.dataset.world));
        list.replaceChildren(...sections);
        if (!groups.size) {
          const empty = node("p", "pr-server-empty", copy("serverNoMatch"));
          empty.setAttribute("role", "status");
          list.append(empty);
        }
        list.scrollTop = 0;
      }
      function hide(focus = false) {
        listeners?.abort();
        dismissServers = null;
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        if (focus) trigger.focus({ preventScroll: true });
      }
      function toggle() {
        if (!panel.hidden) return hide();
        listeners = new AbortController();
        dismissServers = hide;
        const outside = event => { if (!event.composedPath().includes(box)) hide(); };
        document.addEventListener("pointerdown", outside, { capture: true, signal: listeners.signal });
        document.addEventListener("focusin", outside, { capture: true, signal: listeners.signal });
        trigger.setAttribute("aria-expanded", "true");
        panel.hidden = false;
        query.value = "";
        draw();
        query.focus({ preventScroll: true });
        const selected = list.querySelector('[aria-pressed="true"]');
        if (selected) selected.scrollIntoView({ block: "nearest" });
        panel.scrollIntoView({ block: "nearest" });
      }
      query.oninput = draw;
      box.onkeydown = event => {
        if (event.isComposing || panel.hidden) return;
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          hide(true);
          return;
        }
        const picks = Array.from(list.querySelectorAll("button"));
        if (event.key === "Enter" && event.target === query && picks.length === 1) {
          event.preventDefault();
          picks[0].click();
        } else if (["ArrowDown", "ArrowUp"].includes(event.key) && picks.length) {
          event.preventDefault();
          const step = event.key === "ArrowDown" ? 1 : -1;
          const index = picks.indexOf(event.target);
          picks[index < 0 ? (step > 0 ? 0 : picks.length - 1) : (index + step + picks.length) % picks.length].focus();
        }
      };
      function update(servers) {
        available = servers.filter(row => (!state.globalRegion || row.globalRegion === state.globalRegion) &&
          (!state.faction || row.faction === state.faction));
        const chosen = available.find(row => String(row.serverId) === state.serverId);
        label.textContent = chosen ? serverLabel(chosen) : state.serverId || copy("globalAllServers");
        trigger.title = label.textContent;
        trigger.disabled = !available.length && !state.serverId;
        trigger.classList.toggle("is-filtered", !!state.serverId);
        if (!panel.hidden) draw();
      }
      return { box, trigger, update };
    }
    function controls() {
      const toolbar = node("div", "pr-tools");
      const factions = node("div", "pr-factions");
      factions.setAttribute("role", "group");
      factions.setAttribute("aria-label", copy("searchRaceFilter"));
      for (const [faction, text] of [["","searchAll"],["elyos","searchElyos"],["asmodian","searchAsmodian"]]) {
        const pick = button("", copy(text), () => {
          if (state.faction !== faction) navigate({ faction, serverId: "", legion: "" });
        });
        pick.dataset.faction = faction;
        pick.setAttribute("aria-pressed", String(state.faction === faction));
        factions.append(pick);
      }
      toolbar.append(areas, factions);
      if (state.region === "ww") {
        toolbar.append(select("globalRegion", t("worlds"), worlds.map(key => [key, globalThis.NotMeterCharacter.globalRegionName(key)]),
          globalRegion => navigate({ globalRegion, serverId: "", legion: "" })));
      }
      serverMenu = serverPicker();
      serverMenu.update(lastResult?.servers || []);
      toolbar.append(serverMenu.box);
      const field = node("label", "pr-search");
      search = node("input");
      search.type = "search";
      search.maxLength = 64;
      search.placeholder = isLegion() ? t("searchLegion") : ctx.locale === "ko" ? "캐릭터·레기온 검색" : t("names");
      search.setAttribute("aria-label", search.placeholder);
      search.value = state.q;
      const submit = () => {
        clearTimeout(searchTimer);
        const q = textParam(search.value);
        if (state.q !== q) navigate({ q }, true);
      };
      search.oninput = event => {
        clearTimeout(searchTimer);
        if (!event.isComposing) searchTimer = setTimeout(submit, 320);
      };
      search.onkeydown = event => { if (!event.isComposing && event.key === "Enter") submit(); };
      field.append(glyph("search"), search);
      const clear = button("pr-reset", "", () => navigate({
        faction: "", job: "", serverId: "", globalRegion: "", q: "", legion: "", minMembers: ""
      }), "reset");
      clear.setAttribute("aria-label", t("clear"));
      clear.title = t("clear");
      if (isLegion()) {
        const filters = node("div", "pr-legion-filters");
        filters.append(memberButtons(), field, clear);
        toolbar.append(filters);
      } else {
        toolbar.append(field, clear, jobButtons());
      }
      return toolbar;
    }
    function memberList(row) {
      navigate({ metric: "cp", serverId: String(row.serverId), legion: row.name, q: "", job: "" });
    }
    function profileTarget(row, cls) {
      if (isLegion()) return button(cls, "", () => memberList(row));
      const a = node("a", cls);
      a.href = linkTo(row, state.region);
      return a;
    }
    function jobIcon(row) {
      if (!roster.includes(row.job)) return node("span");
      const el = image("./assets/jobs/" + encodeURIComponent(row.job) + ".png", "pr-crest", ctx.jobName(row.job));
      el.title = el.alt;
      return el;
    }
    function score(row) {
      const el = node("strong", "pr-score");
      el.append(state.metric === "itemLevel" ? metricIcon("itemLevel", copy("itemLevel")) : metricIcon("cp", "CP"));
      el.append(state.metric === "itemLevel" ? fmt(row.itemLevel) : ctx.rankingCp(row.combatPower));
      return el;
    }
    function podium(rows) {
      const stage = node("div", "pr-stage");
      stage.dataset.mode = state.metric;
      const leaders = rows.slice(0, 3);
      if (leaders.length === 3 && leaders[1].rank === 2) leaders.unshift(leaders.splice(1, 1)[0]);
      for (const row of leaders) {
        const card = profileTarget(row, "pr-pod pod-" + row.rank);
        const photo = portrait(row, "h-art");
        const fallback = jobIcon(row);
        fallback.alt = "";
        card.append(fallback);
        if (photo) card.append(photo);
        const caption = node("span", "pr-caption");
        const identity = node("span", "pr-pod-name");
        const name = node("b", "", row.name);
        name.title = row.name;
        identity.append(jobIcon(row), name);
        const server = node("span", "pr-pod-server", serverLabel(row));
        caption.append(ctx.podiumPlace(row.rank, ctx.locale), identity, server, score(row));
        card.append(caption);
        stage.append(card);
      }
      return stage;
    }
    function legionOrder(rows) {
      const rises = field => rows.some((row, i) => i > 0 && row[field] > rows[i - 1][field]);
      const moreMembers = rises("memberCount");
      const moreCp = rises("combatPower");
      if (moreMembers === moreCp) return null;
      return moreMembers ? "primary" : "members";
    }

    function drawHero(first, order) {
      const hero = pane.querySelector(".pr-hero");
      const article = node("div", "pr-intro");
      const headingNode = node("h1", "", state.legion || t(state.metric));
      article.append(headingNode, node("p", "", order === "members" ? t("legionScope") : t("scope")));
      if (state.legion) {
        article.prepend(button("pr-back", t("back"), () => navigate({ metric: "legion", serverId: "", q: "", legion: "" }), "left"));
      }
      hero.replaceChildren(article);
      hero.dataset.mode = state.metric;
      if (!isLegion() || !first || first.rank !== 1 || state.q || state.page !== 1) return;
      const feature = profileTarget(first, "pr-winner");
      const caption = node("span", "pr-winner-caption");
      const name = node("b", "", first.name);
      name.title = first.name;
      const line = node("span", "pr-winner-name");
      line.append(glyph("crown"), name);
      const count = node("span", "pr-winner-members", t("members") + " ");
      count.append(node("b", "", fmt(first.memberCount)));
      caption.append(line, node("span", "pr-winner-meta", serverLabel(first)), count, score(first));
      feature.append(caption);
      hero.append(feature);
    }

    function rowItem(row) {
      const cell = profileTarget(row, "pr-row");
      cell.dataset.rank = row.rank;
      const who = node("span", "pr-who");
      const name = node("b", "", row.name);
      name.title = row.name;
      const meta = node("span", "pr-meta");
      const identity = node("span", "pr-person");
      const server = serverLabel(row);
      if (!isLegion()) {
        const face = node("span", "pr-face");
        face.append(jobIcon(row));
        const photo = portrait(row, "pr-photo");
        if (photo) face.append(photo);
        who.append(face);
        meta.append(jobIcon(row), node("span", "pr-class", ctx.jobName(row.job)));
      }
      const mobile = node("span", "pr-mobile-server", server);
      meta.append(mobile);
      identity.append(name, meta);
      who.append(identity);
      const side = node("span", "pr-side", server);
      side.dataset.faction = row.faction;
      side.title = server;
      const extra = node("span", "pr-extra", isLegion() ? fmt(row.memberCount) : row.legion || "—");
      extra.title = extra.textContent;
      const secondary = node("span", "pr-secondary");
      secondary.append(state.metric === "itemLevel" ? metricIcon("cp", "CP") : metricIcon("itemLevel", copy("itemLevel")));
      secondary.append(state.metric === "itemLevel" ? ctx.rankingCp(row.combatPower) : fmt(row.itemLevel));
      const primary = score(row);
      if (isLegion()) {
        extra.classList.add("pr-member-count");
        extra.prepend(node("small", "", t("members") + " "));
      }
      cell.append(node("span", "pr-rank", row.rank), who, side,
        ...(isLegion() ? [secondary, extra] : [extra, secondary]), primary, glyph("right"));
      return cell;
    }
    function tableHeader(order) {
      const header = node("div", "pr-head");
      const key = state.metric === "itemLevel" ? "cp" : "itemLevel";
      const second = isLegion() ? node("span", "pr-secondary", "Ø " + copy("itemLevel")) :
        button("pr-secondary", key === "cp" ? "CP" : copy("itemLevel"), () => changeMetric(key));
      const primary = node("span", "pr-primary", isLegion() ? t("average") : key === "cp" ? copy("itemLevel") : "CP");
      const extra = node("span", "pr-extra", isLegion() ? t("members") : copy("legion"));
      if (order) (order === "members" ? extra : primary).prepend(glyph("order"));
      const rank = node("span", "pr-rank", ctx.t("rank"));
      if (rank.textContent.length > 4) {
        rank.title = rank.textContent;
        rank.textContent = "#";
      }
      header.append(rank, node("span", "", isLegion() ? copy("legion") : ctx.t("character")),
        node("span", "pr-side", ctx.t("server")), ...(isLegion() ? [second, extra] : [extra, second]), primary);
      return header;
    }
    function pageControls(count) {
      const pager = node("div", "pr-pager");
      const total = Math.ceil(count / pageSize);
      if (total <= 1) return pager;
      const pageButton = (page, direction) => {
        const btn = button("", direction ? "" : String(page), () => {
          navigate({ page });
          nav.scrollIntoView({ block: "start" });
        }, direction);
        if (direction) btn.setAttribute("aria-label", t(direction === "left" ? "prev" : "next"));
        if (page === state.page) btn.setAttribute("aria-current", "page");
        btn.disabled = page < 1 || page > total;
        return btn;
      };
      pager.append(pageButton(state.page - 1, "left"));
      const start = Math.max(1, Math.min(total - 4, state.page - 2));
      for (let p = start; p < Math.min(total + 1, start + 5); p++) pager.append(pageButton(p));
      pager.append(pageButton(state.page + 1, "right"));
      return pager;
    }
    function showStatus(text, retry = false) {
      const message = node("div", "pr-message", text);
      message.setAttribute("role", "status");
      if (retry) message.append(button("", ctx.t("retry"), load));
      pane.querySelector(".pr-results").replaceChildren(message);
    }
    function matches(data) {
      return data?.region === state.region && data.metric === state.metric && data.page === state.page &&
        data.pageSize === pageSize && Array.isArray(data.servers) && Array.isArray(data.rows) &&
        Number.isInteger(data.total) && data.total >= 0 && data.total <= 5000 &&
        data.rows.every(row => row.name && row.rank > 0 && (isLegion() ? row.memberCount > 0 : row.characterId) &&
          (state.region === "ww" ? worlds.includes(row.globalRegion) : !row.globalRegion) &&
          (!state.serverId || String(row.serverId) === state.serverId) &&
          (!state.globalRegion || row.globalRegion === state.globalRegion) &&
          (!state.job || row.job === state.job) && (!state.faction || row.faction === state.faction) &&
          (!state.legion || row.legion === state.legion));
    }
    async function load() {
      request?.abort();
      request = new AbortController();
      const { signal } = request;
      const params = paramsFor(state);
      params.set("pageSize", pageSize);
      showStatus(copy("rankingLoading"));
      try {
        const data = await globalThis.NotMeterCharacter.profileRankings(params, signal);
        if (signal.aborted) return;
        if (!matches(data)) throw new Error("Invalid ranking response");
        rankingsReady = true;
        if (state.page > Math.max(1, Math.ceil(data.total / pageSize))) {
          navigate({ page: Math.max(1, Math.ceil(data.total / pageSize)) }, true);
          return;
        }
        lastResult = data;
        serverMenu.update(data.servers);
        if (!data.rows.length) {
          showStatus(copy("noResults"));
          return;
        }
        const order = isLegion() ? legionOrder(data.rows) : "primary";
        drawHero(data.rows[0], order);
        const meta = node("div", "pr-summary");
        const range = node("span");
        const count = node("b", "", ctx.formatInteger(data.total));
        range.append(isLegion() ? copy("legion") : ctx.t("character"), " ", count);
        if (ctx.locale === "ko") range.append(isLegion() ? "개" : "명");
        if (data.total === 5000 || state.q) range.append(" · ", t("limit"));
        const date = new Date(data.updatedAt);
        if (data.updatedAt && Number.isFinite(+date)) {
          const updated = node("time", "", copy("updatedAt") + "  " + ctx.formatDateTime(date));
          updated.dateTime = date.toISOString();
          meta.append(updated);
        }
        meta.append(range);
        const rows = node("div", isLegion() ? "pr-rows pr-legions" : "pr-rows");
        rows.append(tableHeader(order), ...data.rows.map(rowItem));
        const featured = !isLegion() && !state.q && state.page === 1;
        pane.querySelector(".pr-results").replaceChildren(...(featured ? [podium(data.rows)] : []), meta, rows, pageControls(data.total));
      } catch {
        if (!signal.aborted) showStatus(copy("rankingError"), true);
      }
    }
    function stop() {
      dismissServers?.();
      clearTimeout(searchTimer);
      request?.abort();
      lastResult = signature = null;
      pane.replaceChildren();
    }
    const surface = root.host.parentElement;
    new MutationObserver(() => {
      if (surface.hidden) stop();
    }).observe(surface, { attributes: true, attributeFilter: ["hidden"] });
    return (next, rerender, mainTitle) => {
      ctx = next;
      title = mainTitle;
      refresh = rerender;
      const previous = state;
      const previousScope = state && scope();
      state = stateFromUrl(ctx);
      const profile = state.metric !== "overall";
      const key = JSON.stringify([state, ctx.locale, ctx.service]);
      if (key === signature) return profile;
      const focused = root.activeElement;
      const keepFocus = search && focused === search;
      const offset = keepFocus ? search.selectionStart : 0;
      const focusKey = focused?.name;
      const navFocus = focused && tabs.contains(focused);
      const serviceFocus = focused && services.contains(focused);
      const focusFilter = focused?.closest(".pr-areas, .pr-jobs, .pr-factions, .pr-minMembers");
      const serverFocus = serverMenu?.box.contains(focused);
      dismissServers?.();
      clearTimeout(searchTimer);
      request?.abort();
      if (scope() !== previousScope || !profile) lastResult = null;
      signature = key;
      main.hidden = profile;
      pane.hidden = !profile;
      drawNav();
      if (navFocus) tabs.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
      if (serviceFocus) services.querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
      if (!profile) {
        pane.replaceChildren();
        if (!rankingsReady) void checkAvailability(state.region);
        return false;
      }
      const results = node("div", "pr-results");
      const hero = node("div", "pr-hero");
      const keepTools = previous && previous.q !== state.q && keepFocus &&
        Object.keys(state).every(key => key === "q" || key === "page" || previous[key] === state[key]);
      if (keepTools) {
        pane.querySelector(".pr-results").replaceWith(results);
      } else {
        pane.replaceChildren(hero, controls(), results);
        if (focusFilter) pane.querySelector("." + focusFilter.className + ' [aria-pressed="true"]')?.focus({ preventScroll: true });
        if (serverFocus) serverMenu.trigger.focus({ preventScroll: true });
        if (focusKey) pane.querySelector(`select[name="${CSS.escape(focusKey)}"]`)?.focus({ preventScroll: true });
        if (keepFocus) {
          search.focus({ preventScroll: true });
          search.setSelectionRange(offset, offset);
        }
      }
      drawHero();
      void load();
      return true;
    };
  }

  const pages = new WeakMap();
  globalThis.NotMeterProfileRankings = Object.freeze({
    render(root, ...args) {
      if (!pages.has(root)) pages.set(root, create(root));
      return pages.get(root)(...args);
    }
  });
})();
