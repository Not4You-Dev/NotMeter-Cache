(() => {
  "use strict";

  const keys = ["ranking", "cp", "itemLevel", "legion", "scope", "legionScope", "worlds", "jobs", "names", "members", "average", "min", "back", "prev", "next", "clear", "limit", "searchLegion"];
  const labels = {
    ko: ["랭킹", "CP 랭킹", "아이템 레벨 랭킹", "레기온 랭킹", "최근 7일 동안 NotMeter에서 확인한 공식 공개 프로필 기준", "최근 7일 동안 확인한 레기온원만 평균 CP에 반영됩니다.", "전체 권역", "전체 직업", "캐릭터명 또는 레기온명", "확인 인원", "평균 CP", "{n}명 이상", "레기온 목록", "이전 페이지", "다음 페이지", "필터 초기화", "최대 5,000위", "레기온명 검색"],
    en: ["Rankings", "CP rankings", "Item level rankings", "Legion rankings", "Official public profiles seen by NotMeter in the last 7 days", "Average CP includes only members seen in the last 7 days.", "All regions", "All classes", "Character or Legion", "Members seen", "Average CP", "{n}+ members", "Legion list", "Previous page", "Next page", "Reset filters", "Top 5,000", "Find a Legion"],
    "zh-TW": ["排行榜", "戰鬥力排行", "道具等級排行", "軍團排行", "以 NotMeter 最近 7 天查到的官方公開角色資料為準", "平均戰鬥力僅計入最近 7 天查到的軍團成員。", "所有區域", "所有職業", "角色或軍團名稱", "已確認人數", "平均戰鬥力", "至少 {n} 人", "軍團列表", "上一頁", "下一頁", "重設篩選", "前 5,000 名", "搜尋軍團"],
    "ja-JP": ["ランキング", "戦闘力ランキング", "アイテムレベルランキング", "レギオンランキング", "過去7日間にNotMeterで確認した公式公開プロフィールが対象です", "平均戦闘力は過去7日間に確認できたメンバーのみで計算します。", "全地域", "全クラス", "キャラクター名・レギオン名", "確認人数", "平均戦闘力", "{n}人以上", "レギオン一覧", "前へ", "次へ", "条件をリセット", "上位5,000件", "レギオンを検索"],
    "de-DE": ["Ranglisten", "CP-Rangliste", "Gegenstandsstufe", "Legionen", "Öffentliche Spielprofile, die NotMeter in den letzten 7 Tagen erfasst hat", "Ø CP der in den letzten 7 Tagen erfassten Mitglieder", "Alle Regionen", "Alle Klassen", "Charakter oder Legion", "Erfasst", "Ø CP", "Ab {n} Mitgliedern", "Legionen", "Zurück", "Weiter", "Filter zurücksetzen", "Top 5.000", "Legion suchen"],
    "fr-FR": ["Classements", "Puissance de combat", "Niveau d’objet", "Légions", "Profils publics officiels consultés par NotMeter ces 7 derniers jours", "La moyenne inclut uniquement les membres vus ces 7 derniers jours.", "Toutes les régions", "Toutes les classes", "Personnage ou légion", "Membres vus", "CP moyens", "{n} membres min.", "Légions", "Précédent", "Suivant", "Réinitialiser", "Top 5 000", "Chercher une légion"],
    "es-ES": ["Clasificaciones", "Poder de combate", "Nivel de objeto", "Legiones", "Perfiles públicos oficiales vistos por NotMeter en los últimos 7 días", "La media solo incluye miembros vistos en los últimos 7 días.", "Todas las regiones", "Todas las clases", "Personaje o legión", "Miembros vistos", "CP medio", "Mín. {n} miembros", "Legiones", "Anterior", "Siguiente", "Restablecer", "Top 5000", "Buscar legión"],
    "pt-BR": ["Rankings", "Poder de combate", "Nível de item", "Legiões", "Perfis públicos oficiais vistos pelo NotMeter nos últimos 7 dias", "A média só inclui membros vistos nos últimos 7 dias.", "Todas as regiões", "Todas as classes", "Personagem ou legião", "Membros vistos", "CP médio", "Mín. {n} membros", "Legiões", "Anterior", "Próxima", "Redefinir", "Top 5.000", "Buscar legião"],
    "ru-RU": ["Рейтинги", "Боевая мощь", "Уровень предметов", "Легионы", "Открытые профили игры, проверенные NotMeter за последние 7 дней", "Средняя мощь только по участникам, найденным за последние 7 дней.", "Все регионы", "Все классы", "Персонаж или легион", "Учтено", "Средняя БМ", "От {n} участников", "К легионам", "Назад", "Далее", "Сбросить", "Топ 5 000", "Найти легион"],
    th: ["อันดับ", "อันดับ CP", "เลเวลไอเทม", "อันดับลีเจียน", "โปรไฟล์สาธารณะทางการที่พบใน NotMeter ในช่วง 7 วันที่ผ่านมา", "ค่าเฉลี่ย CP คำนวณจากสมาชิกที่พบในช่วง 7 วันที่ผ่านมาเท่านั้น", "ทุกภูมิภาค", "ทุกอาชีพ", "ชื่อตัวละครหรือลีเจียน", "สมาชิกที่พบ", "CP เฉลี่ย", "{n} คนขึ้นไป", "รายชื่อลีเจียน", "หน้าก่อนหน้า", "หน้าถัดไป", "ล้างตัวกรอง", "5,000 อันดับแรก", "ค้นหาลีเจียน"],
    vi: ["Xếp hạng", "Xếp hạng CP", "Cấp vật phẩm", "Quân đoàn", "Hồ sơ công khai chính thức mà NotMeter ghi nhận trong 7 ngày qua", "CP trung bình chỉ tính thành viên ghi nhận trong 7 ngày qua.", "Tất cả khu vực", "Mọi lớp", "Nhân vật hoặc quân đoàn", "Đã ghi nhận", "CP trung bình", "Từ {n} người", "Quân đoàn", "Trang trước", "Trang sau", "Đặt lại", "Top 5.000", "Tìm quân đoàn"],
  };
  const icons = {
    down: "m6 9 6 6 6-6", right: "m9 6 6 6-6 6", left: "m15 6-6 6 6 6",
    search: "M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15.5 15.5 21 21",
    reset: "M4 10a8 8 0 1 1 1.8 7M4 4v6h6", order: "M12 4v16m-6-6 6 6 6-6",
    crown: "M4 16 2 6l6 5 4-8 4 8 6-5-2 10zM5 20h14",
  };
  const metrics = ["overall", "cp", "itemLevel", "legion"];
  const regions = ["kr", "tw", "ww"];
  const worlds = ["nae", "naw", "eu", "la", "as"];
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
    const region = choice(params.get("region"), regions, auto);
    const serverId = /^[12]\d{3}$/.test(params.get("serverId")) ? params.get("serverId") : "";
    return {
      metric, region,
      globalRegion: region === "ww" ? choice(params.get("globalRegion"), worlds) : "",
      serverId,
      job: metric === "legion" ? "" : choice(params.get("job"), roster),
      faction: choice(params.get("faction"), ["elyos", "asmodian"]),
      q: textParam(params.get("q")),
      minMembers: metric === "legion" ? choice(params.get("minMembers"), ["5","10","20","30"]) : "",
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
    nav.append(tabs, areas);
    const pane = node("section", "pr-page");
    main.before(nav);
    main.after(pane);
    let state, ctx, title, refresh, signature, request, searchTimer, lastResult, search, serverMenu;
    let rankingsReady = false;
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
      if (region !== state.region) navigate({ region, globalRegion: "", serverId: "", legion: "", q: "", faction: "", job: "", minMembers: "" });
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
      } catch {
        if (!signal.aborted) nav.hidden = true;
      }
    }
    function drawNav() {
      nav.hidden = state.metric === "overall" && !rankingsReady;
      nav.setAttribute("aria-label", t("ranking"));
      tabs.replaceChildren(...metrics.map(metric => {
        const tab = button("pr-tab", heading(metric), () => changeMetric(metric));
        if (metric === state.metric) tab.setAttribute("aria-current", "page");
        tab.dataset.metric = metric;
        return tab;
      }));
      areas.hidden = state.metric === "overall";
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
    function populateServers(servers) {
      if (!serverMenu) return;
      const menu = serverMenu.firstElementChild;
      const available = servers.filter(row => (!state.globalRegion || row.globalRegion === state.globalRegion) &&
        (!state.faction || row.faction === state.faction));
      const options = available.map(row => new Option(serverLabel(row), row.serverId));
      if (state.serverId && !options.some(option => option.value === state.serverId)) {
        options.push(new Option(state.serverId, state.serverId));
      }
      menu.replaceChildren(new Option(copy("globalAllServers"), ""), ...options);
      menu.value = state.serverId;
      menu.title = menu.selectedOptions[0]?.text || "";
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
      toolbar.append(factions);
      if (state.region === "ww") {
        toolbar.append(select("globalRegion", t("worlds"), worlds.map(key => [key, globalThis.NotMeterCharacter.globalRegionName(key)]),
          globalRegion => navigate({ globalRegion, serverId: "", legion: "" })));
      }
      serverMenu = select("serverId", copy("globalAllServers"), [], serverId => navigate({ serverId, legion: "" }));
      populateServers(lastResult?.servers || []);
      toolbar.append(serverMenu);
      if (isLegion()) {
        toolbar.append(select("minMembers", t("members"), [5,10,20,30].map(n => [n, t("min").replace("{n}", n)]),
          minMembers => navigate({ minMembers })));
      } else {
        toolbar.append(select("job", t("jobs"), roster.map(key => [key, ctx.jobName(key)]), job => navigate({ job })));
      }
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
      toolbar.append(field, clear);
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
      if (state.metric !== "itemLevel") el.append(image("./assets/combat-power.png", "pr-power", "CP"));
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
        const value = score(row);
        if (state.metric === "itemLevel") value.prepend(node("small", "", "Lv."));
        caption.append(ctx.podiumPlace(row.rank, ctx.locale), identity, server, value);
        card.append(caption);
        stage.append(card);
      }
      return stage;
    }
    function drawHero(first) {
      const hero = pane.querySelector(".pr-hero");
      const article = node("div", "pr-intro");
      const headingNode = node("h1", "", state.legion || t(state.metric));
      article.append(headingNode, node("p", "", isLegion() ? t("legionScope") : t("scope")));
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
      caption.append(line, node("span", "pr-winner-meta", serverLabel(first) + " · " + t("members") + " " + first.memberCount), score(first));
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
      if (state.metric === "itemLevel") secondary.append(image("./assets/combat-power.png", "pr-power", "CP"));
      secondary.append(state.metric === "itemLevel" ? ctx.rankingCp(row.combatPower) : fmt(row.itemLevel));
      const primary = score(row);
      if (isLegion()) primary.append(node("small", "pr-member-count", t("members") + " " + fmt(row.memberCount)));
      cell.append(node("span", "pr-rank", row.rank), who, side, extra, secondary, primary, glyph("right"));
      return cell;
    }
    function tableHeader() {
      const header = node("div", "pr-head");
      const key = state.metric === "itemLevel" ? "cp" : "itemLevel";
      const second = isLegion() ? node("span", "pr-secondary", "Ø " + copy("itemLevel")) :
        button("pr-secondary", key === "cp" ? "CP" : copy("itemLevel"), () => changeMetric(key));
      const primary = node("span", "pr-primary", isLegion() ? t("average") : key === "cp" ? copy("itemLevel") : "CP");
      primary.prepend(glyph("order"));
      header.append(node("span", "pr-rank", ctx.t("rank")), node("span", "", isLegion() ? copy("legion") : ctx.t("character")),
        node("span", "pr-side", ctx.t("server")), node("span", "pr-extra", isLegion() ? t("members") : copy("legion")), second, primary);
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
        populateServers(data.servers);
        if (!data.rows.length) {
          showStatus(copy("noResults"));
          return;
        }
        drawHero(data.rows[0]);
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
        const rows = node("div", "pr-rows");
        rows.append(tableHeader(), ...data.rows.map(rowItem));
        const featured = !isLegion() && !state.q && state.page === 1;
        pane.querySelector(".pr-results").replaceChildren(...(featured ? [podium(data.rows)] : []), meta, rows, pageControls(data.total));
      } catch {
        if (!signal.aborted) showStatus(copy("rankingError"), true);
      }
    }
    function stop() {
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
      const key = JSON.stringify([state, ctx.locale]);
      if (key === signature) return profile;
      const focused = root.activeElement;
      const keepFocus = search && focused === search;
      const offset = keepFocus ? search.selectionStart : 0;
      const focusKey = focused?.name;
      const navFocus = focused && nav.contains(focused);
      clearTimeout(searchTimer);
      request?.abort();
      if (scope() !== previousScope || !profile) lastResult = null;
      signature = key;
      main.hidden = profile;
      pane.hidden = !profile;
      drawNav();
      if (navFocus) nav.querySelector(focused.dataset.region && profile ? '[aria-pressed="true"]' : '[aria-current="page"]')?.focus({ preventScroll: true });
      if (!profile) {
        pane.replaceChildren();
        if (!rankingsReady) void checkAvailability(state.region);
        return false;
      }
      const results = node("div", "pr-results");
      const hero = node("div", "pr-hero");
      const keepTools = previous && previous.q !== state.q && keepFocus;
      if (keepTools) {
        pane.querySelector(".pr-results").replaceWith(results);
      } else {
        pane.replaceChildren(hero, controls(), results);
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
