(() => {
  "use strict";
  const copy = {
    ko: ["직업별 DPS, 같은 조건에서", "정직하게 비교합니다", "던전 랭킹", "직업별 분포", "분포", "표", "전체 기록 보기", "접기", "캐릭터 검색", "전체 메뉴", "상위 20명", "선택한 직업의 최고 기록", "최저 – 최고 · 중앙값 – 상위 10%", "닫기"],
    en: ["DPS by class, on equal terms.", "Compare with confidence.", "Dungeon rankings", "Class distribution", "Chart", "Table", "View all records", "Collapse", "Search characters", "All menus", "Top 20 players", "Personal bests for the selected class", "Min – max · Median – top 10%", "Close"],
    "zh-TW": ["相同條件下的各職業 DPS", "公平比較實際表現", "副本排名", "職業分布", "分布圖", "表格", "查看全部紀錄", "收合", "搜尋角色", "所有選單", "前 20 名", "所選職業的個人最佳紀錄", "最低 – 最高 · 中位數 – 前 10%", "關閉"],
    ja: ["同じ条件で職業別 DPS を比較", "実績を公平に比較します", "ダンジョンランキング", "職業別分布", "分布", "表", "全記録を表示", "閉じる", "キャラクター検索", "全メニュー", "上位20名", "選択した職業の自己ベスト", "最低 – 最高 · 中央値 – 上位10%", "閉じる"],
    de: ["Klassen-DPS unter gleichen Bedingungen.", "Leistung fair vergleichen.", "Dungeon-Ranglisten", "Klassenverteilung", "Diagramm", "Tabelle", "Alle Aufzeichnungen", "Einklappen", "Charaktere suchen", "Alle Menüs", "Top 20", "Bestleistungen der gewählten Klasse", "Min. – Max. · Median – Top 10 %", "Schließen"],
    fr: ["Les DPS par classe, à conditions égales.", "Comparez en toute confiance.", "Classements des donjons", "Répartition par classe", "Graphique", "Tableau", "Tous les combats", "Réduire", "Rechercher un personnage", "Tous les menus", "Top 20", "Records personnels de la classe choisie", "Min. – max. · Médiane – top 10 %", "Fermer"],
    es: ["DPS por clase en igualdad de condiciones.", "Compara con confianza.", "Clasificaciones de mazmorras", "Distribución por clase", "Gráfico", "Tabla", "Ver todos los registros", "Contraer", "Buscar personajes", "Todos los menús", "Top 20", "Mejores marcas de la clase seleccionada", "Mín. – máx. · Mediana – 10 % superior", "Cerrar"],
    pt: ["DPS por classe em condições iguais.", "Compare com confiança.", "Classificações de masmorras", "Distribuição por classe", "Gráfico", "Tabela", "Ver todos os registros", "Recolher", "Buscar personagens", "Todos os menus", "Top 20", "Melhores marcas da classe selecionada", "Mín. – máx. · Mediana – top 10%", "Fechar"],
    ru: ["DPS классов в равных условиях.", "Сравнивайте реальные результаты.", "Рейтинг подземелий", "Распределение по классам", "График", "Таблица", "Все записи", "Свернуть", "Поиск персонажей", "Все разделы", "Топ-20", "Личные рекорды выбранного класса", "Мин. – макс. · Медиана – лучшие 10%", "Закрыть"],
    vi: ["DPS từng lớp trong cùng điều kiện.", "So sánh một cách công bằng.", "Xếp hạng phó bản", "Phân bố theo lớp", "Biểu đồ", "Bảng", "Xem mọi bản ghi", "Thu gọn", "Tìm nhân vật", "Tất cả mục", "Top 20", "Kỷ lục cá nhân của lớp đã chọn", "Thấp nhất – cao nhất · Trung vị – top 10%", "Đóng"],
    th: ["เปรียบเทียบ DPS แต่ละอาชีพในเงื่อนไขเดียวกัน", "เปรียบเทียบผลงานอย่างเป็นธรรม", "อันดับดันเจี้ยน", "การกระจายตามอาชีพ", "กราฟ", "ตาราง", "ดูบันทึกทั้งหมด", "ย่อ", "ค้นหาตัวละคร", "เมนูทั้งหมด", "20 อันดับแรก", "สถิติสูงสุดของอาชีพที่เลือก", "ต่ำสุด – สูงสุด · มัธยฐาน – 10% แรก", "ปิด"]
  };
  const host = document.getElementById("homepage-redesign");
  if (!host) return;

  const root = host.attachShadow({ mode: "open" });
  const source = id => document.getElementById(id);
  const $ = selector => root.querySelector(selector);
  const i18n = globalThis.NotMeterI18n;
  const api = globalThis.NotMeterHomepage;
  const standalone = host.dataset.shellView;
  const languageControl = () => source(host.dataset.shellLanguage || "language-button");
  const tr = (key, values) => api?.text(key, values);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
  const item = (key, label, icon, desc, href = (standalone ? "./" : "") + "?view=" + key) => ({
    key, label, icon, desc,
    get href() {
      const channel = key === "pet-tracker" ? "pet" :
        ["ranking", "class-top10", "class-performance"].includes(key) ? "ranking" : null;
      return channel && globalThis.NotMeterAdRoutes?.isHome()
        ? href + (href.includes("?") ? "&" : "?") + "nm_from=home-" + channel : href;
    }
  });
  const qrName = { ko: "캐릭터 QR", en: "Character QR", "zh-TW": "角色 QR 碼", "ja-JP": "キャラクターQR",
    "de-DE": "Charakter-QR", "fr-FR": "QR du personnage", "es-ES": "QR de personaje", "pt-BR": "QR do personagem",
    "ru-RU": "QR персонажа", vi: "QR nhân vật" };
  const menu = [
    ["랭킹 · 통계", "Rankings · Stats", [
      item("ranking", "던전 랭킹", "bars", "보스·직업·CP 구간별 DPS TOP 20과 상위 %"),
      item("class-top10", "랭킹", "stack", "직업 종합 TOP 10 · CP · 아이템 레벨 · 레기온 평균 CP"),
      item("class-performance", "직업 DPS 비교", "dot-line", "CP 보정 · 중앙값 100 기준 직업 성능과 신뢰도"),
    ]],
    ["빌드 · 도구", "Builds · Tools", [
      item("setup-guide", "세팅 가이드", "grid", "상위 랭커의 PVE 장비·마석·아르카나·스킬 채택률"),
      item("stat-efficiency", "스탯 효율 계산기", "plus", "옵션을 바꿔 피해 상승량을 확인"),
      item("pet-tracker", "펫 트래커", "paw", "이해도가 미완성인 펫의 출현 위치", "./pet-tracker.html"),
    ]],
    ["실시간", "Live", [
      item("field-boss", "필드보스", "field-boss", "서버별 출현 시간·남은 시간과 내 알림"),
      item("artifact", "아티팩트", "artifact", "서버 대진별 점령 현황"),
    ]],
    ["커뮤니티", "Community", [
      item("meter-sharing", "미터 공유", "pair", "직업별로 공유된 미터기 레이아웃과 설정 코드"),
      item("character-qr", "캐릭터 QR", "qr", "공유받은 QR 이미지로 장비·스탯·스킬 확인"),
    ]],
  ];
  const optimizationRoute = item("optimization", "최적화", "grid", "그래픽 설정과 성능 최적화 가이드", "./optimization.html");
  const routes = menu.flatMap(group => group[2]);
  const navKeys = {
    "class-top10": "classTop10", "class-performance": "classPerformance",
    "setup-guide": "contributionStats", "stat-efficiency": "statEfficiencyCalculator", "field-boss": "fieldBoss",
    artifact: "artifactStatus", optimization: "optimization",
  };
  const order = ["sorrow-snowfield", "arcanis-party", "arcanis-solo", "frostwind-canyon-3", "nightmare-armael-10", "fire-temple-stages", "deus-research-hard", "noiran-legacy-4", "fire-temple-trial",
    "fallen-deva-hard", "abyss-horn-4", "nightmare-atheron-10", "training-dummy-60s"];
  const hues = { 마도성: 300, 살성: 15, 호법성: 70, 궁성: 150, 검성: 200, 수호성: 240, 정령성: 180, 치유성: 95, 권성: 28 };
  const hue = job => 'oklch(0.74 0.12 ' + (hues[job] ?? 28) + ')';
  const crestTints = {
    검성: "#78c6d7", 수호성: "#8baee9", 살성: "#a5c77c", 궁성: "#76c19e", 마도성: "#b8a1e7",
    정령성: "#d69ad6", 치유성: "#e6c477", 호법성: "#d5a86b", 권성: "#e69787",
  };
  const bossColor = index => 'oklch(0.78 0.11 ' + ([205, 35, 140, 310][(index - 1 + 4) % 4]) + ')';
  const pad = number => String(number).padStart(2, "0");
  let locale = i18n.read();
  let surface = "";
  let chromeSignature = "";
  let snapshot;
  let selectedJob;
  let selection;
  let renderedGlobalScope = "";
  let view = "table";
  let rankScope = "";
  let rankOffset = 0;
  let rankObserver;
  const rankStartLabels = {
    ko: "맨 위로", en: "Back to top", zh: "回到頂端", ja: "先頭へ", de: "Nach oben", fr: "En haut",
    es: "Subir", pt: "Voltar ao topo", ru: "Наверх", vi: "Lên đầu", th: "กลับด้านบน"
  };
  let distributionSort = "p10";
  let onlyBoss = 0;
  let scoreOrder = false;
  const scoreLabels = {
    ko: ["점수 순", "랭크 점수", "이 조건에서 확인된 초월 랭크 점수가 없습니다.", "DPS 순"],
    en: ["Score", "Rank score", "No Transcendence clear scores for these filters.", "DPS"],
    "zh-TW": ["依分數", "評級分數", "此條件下沒有已確認的超越通關分數。", "依 DPS"],
    ja: ["スコア順", "ランクスコア", "この条件に該当する超越のクリアスコアはありません。", "DPS順"],
    de: ["Punkte", "Rangpunkte beim Abschluss", "Für diese Auswahl liegen keine Abschlusswertungen vor.", "DPS"],
    fr: ["Score", "Score de rang", "Aucun score de fin de Transcendance pour ces filtres.", "DPS"],
    es: ["Puntuación", "Puntuación de rango", "No hay puntuaciones de Trascendencia con estos filtros.", "DPS"],
    pt: ["Pontuação", "Pontuação de classificação", "Nenhuma pontuação de Transcendência para estes filtros.", "DPS"],
    ru: ["Очки", "Оценка прохождения", "Нет результатов прохождения для выбранных условий.", "DPS"],
    vi: ["Theo điểm", "Điểm xếp hạng", "Chưa có điểm hoàn thành cho bộ lọc này.", "DPS"],
    th: ["ตามคะแนน", "คะแนนจัดอันดับ", "ยังไม่มีคะแนนจบดันเจี้ยนตามตัวกรองนี้", "DPS"]
  };
  let cpPending = false;
  let cpError = "";
  let cpNoMatch = null;
  let scopeOpen = false;
  let langOpen = false;
  let menuOpen = false;
  let searchServer = "";
  let searchSuggestion = false;
  const taiwan = {
    "Rankings · Stats": "排行 · 統計", "Builds · Tools": "配裝 · 工具", Live: "即時", Community: "社群",
    "KR · TW": "韓國 · 台灣", Global: "全球", "Download NotMeter": "下載 NotMeter", Rankings: "排行", Builds: "配裝", All: "全部",
    "No matching servers": "沒有符合的伺服器", "Search character name": "搜尋角色名稱", "All NotMeter features": "在同一處找到所有 NotMeter 功能",
    "Ranking service": "排行地區", Language: "語言", "All-time records retained": "保留全部期間紀錄",
    "Last updated": "最後統計", "Aggregation starts on the hour and half hour": "每小時整點及 30 分開始統計",
    "Daily active users": "每日活躍使用者", "Characters using the meter · 05:00 cutoff": "使用統計器的角色 · 以 05:00 為界",
    "Compare class percentiles and the top 20 personal bests by dungeon, boss and combat power.": "依副本、首領與戰力區間比較職業的前 10% 與前 25% 門檻，以及個人最佳紀錄前 20 名。",
    "Normal · Hard": "普通 · 困難", "Awakened Atheron · Stage 10": "覺醒阿特隆 · 第 10 階段", "By time": "依時間", "Rankings only": "僅排行",
    Metric: "指標", "Buff adjusted": "增益校正", Difficulty: "難度", "CP bracket": "戰力區間", "25K lower": "降低 25K",
    "25K higher": "提高 25K", "Enter CP": "輸入戰力", "All-boss ranks do not count toward ranker benefits": "所有首領的名次不計入排行獎勵",
    "Top 10%": "前 10%", "Top 10% comparison": "前 10% 比較", Characters: "角色", "Select a row to view the top 20": "選取一列以查看前 20 名",
    "Lowest – highest": "最低 – 最高", "Median – top 10%": "中位數 – 前 10%",
    "Distribution of retained global top records": "以已公開的全球頂尖紀錄統計",
    "Personal best per character": "依每位角色的個人最佳紀錄",
    "One representative value per character · boss DPS is not added together": "每位角色取一個代表值 · 不加總各首領的 DPS",
    "Boss scope": "統計首領", "All bosses": "所有首領", "Ranked across bosses": "合併首領排名",
    "Back to all bosses": "返回所有首領", "Rank 1": "第 1 名", "/s": "/秒", "Show first 10": "僅顯示前 10 名",
    "Select a name for combat details": "點選名稱查看戰鬥詳情", "This CP bracket is unavailable": "此戰力區間尚未發布",
    "What if my CP bracket changes?": "戰力區間變更時怎麼辦？", "Eligibility is checked in your current CP bracket. Records stay in their original bracket.": "依目前戰力區間重新判定資格。原有紀錄保留在原本的區間。",
    "Animated gold diamond": "動態金色菱形", "Includes nickname effect eligibility": "包含暱稱效果資格",
    "Sky-blue frame": "天藍色邊框", "Static frame": "靜態邊框", "Purple frame": "紫色邊框",
    "5 players": "5 人", "Confirmed kill": "確認擊殺", "Aggregation schedule": "統計週期", "Combat details": "戰鬥詳情",
    "Combat details are available for published top records.": "已發布的頂尖紀錄可查看戰鬥詳情。",
    "Ranker marks · Nickname effects": "排行標記 · 暱稱效果", "Weekly ranks": "本週名次", "appear in the meter": "會顯示在傷害統計器",
    "Frequently asked questions": "常見問題", "Shortest combat time": "依最短戰鬥時間",
    "Can't find your record?": "找不到自己的紀錄？", "Check the four ranking eligibility rules": "查看排行統計的四項條件",
    "AION 2 damage meter · Dungeon statistics and real-time DPS / nDPS analysis.": "AION 2 傷害統計器 · 副本統計與即時 DPS / nDPS 分析。",
    "All servers": "所有伺服器", "Search scope": "搜尋範圍", Region: "地區", "Specific server": "指定伺服器",
    "Find a server": "尋找伺服器", Character: "角色", Search: "搜尋", Dungeon: "副本", Menu: "選單",
    "Install Npcap": "安裝 Npcap", "Extract the ZIP": "解壓縮 ZIP", "Run NotMeter.exe from the extracted folder.": "從解壓縮的資料夾執行 NotMeter.exe。",
    "Enter combat in game": "在遊戲中開始戰鬥", "NotMeter displays combat data when you enter combat in AION 2.": "在 AION 2 中進入戰鬥後，NotMeter 會顯示戰鬥資料。",
    Latest: "最新版", "AION 2 live meter · DPS / nDPS analysis · Ranker marks": "AION 2 即時傷害統計器 · DPS / nDPS 分析 · 排行標記",
    "Same PC as the game": "與遊戲使用同一台電腦", Free: "免費",
    Required: "必須安裝", "Packet capture driver for combat data": "用於擷取戰鬥資料的封包驅動程式",
    "Get Npcap": "下載 Npcap", "Download requested. Follow the steps below to install.": "已送出下載要求。請依下方步驟安裝。",
    "Using an older version?": "正在使用舊版？", "Check for updates in NotMeter settings.": "請在 NotMeter 設定中檢查更新。",
    "Copy download link": "複製下載連結", "Getting started guide": "新手指南",
    "Link copied ✓": "已複製連結 ✓", "Download again": "重新下載",
  };
  const words = () => copy[locale] || copy[locale.split("-")[0]] || copy.en;
  const shellKeys = ["Rankings · Stats", "Builds · Tools", "Live", "Community", "Rankings", "Builds", "Search character name",
    "Search scope", "All NotMeter features", "Pet Tracker", "Meter Sharing", "Class DPS Comparison", "Boss Resistance",
    "User guide", "Ranking service", "Find a server", "Specific server"];
  const shellWords = {
    "zh-TW": ["排行 · 統計", "配裝 · 工具", "即時", "社群", "排行", "配裝", "搜尋角色名稱", "搜尋範圍", "在同一處找到所有 NotMeter 功能",
      "寵物追蹤", "Meter 分享", "職業 DPS 比較", "首領抗性", "使用指南", "排行地區", "尋找伺服器", "指定伺服器"],
    "ja-JP": ["ランキング · 統計", "ビルド · ツール", "ライブ", "コミュニティ", "ランキング", "ビルド", "キャラクター名で検索", "検索範囲", "NotMeter のすべての機能",
      "ペットトラッカー", "Meter 共有", "クラス別 DPS 比較", "ボス耐性", "使い方ガイド", "ランキング地域", "サーバーを検索", "サーバーを指定"],
    "de-DE": ["Ranglisten · Statistik", "Builds · Werkzeuge", "Live", "Community", "Ranglisten", "Builds", "Charakternamen suchen", "Suchbereich", "Alle NotMeter-Funktionen",
      "Pet-Tracker", "Meter teilen", "Klassen-DPS-Vergleich", "Bossresistenz", "Benutzerhandbuch", "Ranglistenregion", "Server suchen", "Bestimmter Server"],
    "fr-FR": ["Classements · Statistiques", "Builds · Outils", "En direct", "Communauté", "Classements", "Builds", "Rechercher un personnage", "Périmètre de recherche", "Toutes les fonctions de NotMeter",
      "Suivi des familiers", "Partage de Meter", "Comparaison du DPS par classe", "Résistance des boss", "Guide d’utilisation", "Région du classement", "Rechercher un serveur", "Serveur précis"],
    "es-ES": ["Clasificaciones · Estadísticas", "Configuraciones · Herramientas", "En directo", "Comunidad", "Clasificaciones", "Configuraciones", "Buscar por nombre de personaje", "Ámbito de búsqueda", "Todas las funciones de NotMeter",
      "Seguimiento de mascotas", "Compartir Meter", "Comparación de DPS por clase", "Resistencia de jefes", "Guía de uso", "Región de clasificación", "Buscar un servidor", "Servidor específico"],
    "pt-BR": ["Classificações · Estatísticas", "Builds · Ferramentas", "Ao vivo", "Comunidade", "Classificações", "Builds", "Buscar por nome de personagem", "Escopo da busca", "Todos os recursos do NotMeter",
      "Rastreador de mascotes", "Compartilhar Meter", "Comparação de DPS por classe", "Resistência de chefes", "Guia de uso", "Região da classificação", "Buscar um servidor", "Servidor específico"],
    "ru-RU": ["Рейтинги · Статистика", "Сборки · Инструменты", "В реальном времени", "Сообщество", "Рейтинги", "Сборки", "Поиск по имени персонажа", "Область поиска", "Все возможности NotMeter",
      "Трекер питомцев", "Обмен настройками Meter", "Сравнение DPS классов", "Сопротивление боссов", "Руководство", "Регион рейтинга", "Найти сервер", "Конкретный сервер"],
    vi: ["Xếp hạng · Thống kê", "Lối xây dựng · Công cụ", "Trực tiếp", "Cộng đồng", "Xếp hạng", "Lối xây dựng", "Tìm theo tên nhân vật", "Phạm vi tìm kiếm", "Tất cả tính năng của NotMeter",
      "Theo dõi thú cưng", "Chia sẻ Meter", "So sánh DPS theo lớp", "Kháng của trùm", "Hướng dẫn sử dụng", "Khu vực xếp hạng", "Tìm máy chủ", "Máy chủ cụ thể"],
  };
  const shellText = en => shellWords[locale]?.[shellKeys.indexOf(en)] ||
    (locale === "zh-TW" ? taiwan[en] : null) || i18n.text(en, locale);
  const label = (ko, en) => locale === "ko" ? ko : shellText(en);
  const integerFormats = new Map();
  function integer(number) {
    if (!integerFormats.has(locale)) integerFormats.set(locale, new Intl.NumberFormat(i18n.tag(locale), { maximumFractionDigits: 0 }));
    return integerFormats.get(locale).format(number);
  }
  const compact = value => {
    if (!(value > 0)) return "—";
    if (value >= 1000000) return (value / 1000000).toFixed(2) + "M";
    if (value >= 1000) return Number((value / 1000).toFixed(value >= 100000 ? 0 : value >= 10000 ? 1 : 2)) + "K";
    return String(Math.round(value));
  };
  const button = (action, value, text, active = false, extra = "") =>
    `<button type="button" data-action="${action}" data-value="${esc(value)}" class="${active ? "on" : ""}" aria-pressed="${active}" ${extra}>${text}</button>`;
  const seg = (action, active, options) =>
    `<div class="nm-seg">${options.map(([value, text, extra]) => button(action, value, text, value === active, extra)).join("")}</div>`;
  const navIcon = icon => icon === "field-boss" || icon === "artifact"
    ? `<img class="nv-ic nv-game" src="./assets/${icon === "field-boss" ? "boss-icon" : "artifact-neutral"}.png" alt="">`
    : `<span class="nv-ic nv-${icon}" aria-hidden="true"><i></i><i></i><i></i></span>`;
  const cpIcon = alt => `<img class="nm-cp-icon" src="./assets/combat-power.png" alt="${alt}" width="14" height="14">`;
  const filterIcon = name => {
    const paths = {
      question: '<circle cx="12" cy="12" r="10"/><path d="M9.2 9a3 3 0 1 1 4.1 2.8c-.9.5-1.3 1-1.3 2M12 17h.01"/>',
      pin: '<path d="M8 15H5l-3 7h20l-3-7h-3M18 8c0 4-6 10-6 10S6 12 6 8a6 6 0 0 1 12 0Z"/><circle cx="12" cy="8" r="2"/>',
      close: '<path d="m6 6 12 12M6 18 18 6"/>',
      inspect: '<path d="M14 2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V9l-7-7ZM14 2v7h7M13 16l2.5 2.5"/><circle cx="11" cy="14" r="3"/>',
      arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.1"/>',
      metric: '<path d="M2 12h4l3-9 5 18 3-9h5"/>',
      time: '<circle cx="12" cy="13" r="8"/><path d="M10 2h4M12 13l3-3M18 7l2-2"/>',
      keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M9 15h6"/>',
      chart: '<path d="M5 21v-8M12 21V3M19 21V9"/>',
      table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 9v12"/>',
      minus: '<path d="M5 12h14"/>',
      sort: '<path d="M3 5h12M3 12h8M3 19h4m11-9v10m-4-4 4 4 4-4"/>',
      descending: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
      crown: '<path d="m3 6 5 5 4-8 4 8 5-5-2 12H5ZM5 21h14"/>',
      check: '<path d="m5 12 5 5L20 7"/>',
      up: '<path d="m6 15 6-6 6 6"/>',
      down: '<path d="m6 9 6 6 6-6"/>',
      right: '<path d="m9 6 6 6-6 6"/>',
      tiles: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
      boards: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',
      plus: '<path d="M5 12h14M12 5v14"/>',
      book: '<path d="M12 7v14M3 3h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 1 3 3 0 0 0-3-1H3a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/>',
      external: '<path d="M7 17 17 7M7 7h10v10"/>',
      link: '<path d="M9 7H7a5 5 0 0 0 0 10h2m6-10h2a5 5 0 0 1 0 10h-2M8 12h8"/>',
      download: '<path d="M12 15V3m9 12v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5"/>',
      save: '<path d="M12 3v12m5-5-5 5-5-5M4 21h16"/>',
      refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8m0-6v6h-6m6 4a9 9 0 0 1-15 6.7L3 16m6 0H3v6"/>',
      copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/>',
    };
    return `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
  };
  const markup = new WeakMap();
  function setMarkup(element, html) {
    if (markup.get(element) === html) return false;
    markup.set(element, html);
    element.innerHTML = html;
    return true;
  }
  function navigationSlot(name, html) {
    const slot = "navigation-" + name;
    let group = host.querySelector(`:scope > [slot="${slot}"]`);
    if (!group) {
      group = document.createElement("span");
      group.className = "nm-navigation-links";
      group.slot = slot;
      host.append(group);
    }
    setMarkup(group, html);
    return `<slot name="${slot}"></slot>`;
  }
  const gridIcon = '<span class="nv-grid" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  const panoramaIcon = name => standalone ? "" : headerIcon(name);
  const headerIcon = name => `<svg class="panorama-icon" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="./assets/ranking-icons.svg?v=20261228-panorama#${name}"/></svg>`;
  const brand = '<a class="nm-logo" href="./"><img src="./assets/notmeter-icon.png" alt=""><span>NotMeter</span></a>';
  const download = (withIcon = false) => `<a class="hd-dl" href="?download=1" data-action="download">${withIcon ? headerIcon("download") : ""}${esc(label("미터기 다운로드", "Download NotMeter"))}</a>`;
  const dungeonShort = { ko: "던전", en: "Dungeons", "zh-TW": "副本", "ja-JP": "ダンジョン", "de-DE": "Dungeons",
    "fr-FR": "Donjons", "es-ES": "Mazmorras", "pt-BR": "Masmorras", "ru-RU": "Подземелья", vi: "Phó bản" };
  const rankingsShort = { "fr-FR": "Classement", "es-ES": "Ranking", "pt-BR": "Ranking" };
  const navLabel = route => route.key === "character-qr" ? qrName[locale] || qrName.en : locale === "ko" ? route.label : route.key === "ranking" ? words()[2] :
    (navKeys[route.key] && tr(navKeys[route.key])) ||
    shellText({
      "class-top10": "Rankings", "class-performance": "Class DPS Comparison",
      "setup-guide": "Build Guide", "stat-efficiency": "Stat Efficiency Calculator", "pet-tracker": "Pet Tracker",
      "field-boss": "Field Boss", artifact: "Artifact Status", "meter-sharing": "Meter Sharing",
    }[route.key] || route.label);
  const menuGroup = group => label(group[0], group[1]);
  const routeKeys = { classTop10: "class-top10", classPerformance: "class-performance",
    contribution: "setup-guide", statEfficiency: "stat-efficiency", fieldBoss: "field-boss", meterSharing: "meter-sharing", characterQr: "character-qr" };
  const sameNav = route => route.key === (routeKeys[surface] || surface);
  const currentLink = route => sameNav(route) ? ' aria-current="page"' : "";
  const hasRankingScope = () => ["ranking", "classPerformance"].includes(surface) ||
    (surface === "classTop10" && !api?.isProfileRanking?.());
  const rankingService = () => surface === "classPerformance" ? globalThis.NotMeterClassPerformance?.service :
    surface === "classTop10" ? globalThis.NotMeterClassTop10?.service :
    surface === "statEfficiency" ? globalThis.NotMeterStatEfficiency?.service : globalThis.NotMeterGlobalRanking?.state.service;
  const extraLinks = () => [
    ["navigation-guide-button", "./tutorial.html", label("사용 가이드", "User guide")],
    ["notmeter-discord", "https://discord.com/invite/DuAuuhdrwy", "NotMeter Discord"],
  ].map(([id, href, text]) => {
    const link = source(id);
    return { id, href: link?.getAttribute("href") || href, text,
      external: link?.target === "_blank" || href.startsWith("https:") };
  });
  const legalLinks = () => {
    const links = [...document.querySelectorAll(".page-footer .footer-links a, .legal-nav a")];
    const defaults = [
      ["./terms.html", locale === "zh-TW" ? "使用條款" : label("이용약관", "Terms")],
      ["./privacy.html", locale === "zh-TW" ? "隱私權政策" : label("개인정보처리방침", "Privacy policy")],
      ["./cookies.html", locale === "zh-TW" ? "Cookie 與廣告說明" : label("쿠키 및 광고 안내", "Cookies and advertising")],
      ["mailto:Not4You.dev@gmail.com", locale === "zh-TW" ? "聯絡我們" : label("문의", "Contact")],
    ];
    return defaults.map(([href, fallback]) => {
      const link = links.find(link => link.getAttribute("href")?.split("?")[0] === href);
      return [link?.getAttribute("href") || href, link?.textContent || fallback];
    });
  };

  root.innerHTML = `
    <link rel="stylesheet" href="./assets/homepage-reference.css?v=20261229-download-tower">
    <link rel="stylesheet" href="./assets/ranking-streams.css?v=20261222-stream-hover">
    ${standalone ? "" : '<link rel="stylesheet" href="./assets/ranking-panorama.css?v=20261229-header-locales">'}
    ${standalone ? "" : '<link rel="stylesheet" href="./assets/ranking-board.css?v=20270101-calc-guide">'}
    <div class="nm-app">
      <div class="nm-ambient"></div>
      <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
        <filter id="t20-light" color-interpolation-filters="sRGB"><feComponentTransfer>
          <feFuncR type="table" tableValues="0 .146 .303 .445 .56 .66 .749 .822 .889 .947 1"/>
          <feFuncG type="table" tableValues="0 .146 .303 .445 .56 .66 .749 .822 .889 .947 1"/>
          <feFuncB type="table" tableValues="0 .146 .303 .445 .56 .66 .749 .822 .889 .947 1"/>
        </feComponentTransfer></filter>
      </defs></svg>
      <header class="hd nav-grouped">
        <div class="hd-row1"><div class="hd-in">
          ${navigationSlot("brand", brand)}
          <form class="hs" role="search" autocomplete="off">
            <div class="hs-scope"></div><span class="glass"></span>${standalone ? "" : panoramaIcon("search")}
            <input class="hs-input" type="search" maxlength="20" spellcheck="false">
            <kbd class="hs-shortcut">/</kbd>
            <button type="button" class="hs-clear x" data-action="clear-search" hidden></button>
            <div class="hs-drop" hidden><div class="hs-suggestions"></div><slot name="character-results"></slot></div>
          </form>
          <span class="hd-sp"></span>
          <slot name="support-menu"></slot>
          <div class="hd-region hd-rank-region"></div><div class="hd-pop"></div>
          <button class="nv-all" type="button" data-action="menu">${gridIcon}<span></span></button>
          <span class="hd-download"></span>
          <button class="hd-burger" type="button" data-action="menu"><i></i><i></i><i></i></button>
        </div></div>
        <nav class="hd-row2"><div class="hd-in"></div></nav>
      </header>
      <div class="menu-layer" id="site-menu"></div>
      <main class="nm-wrap nm-ranking">
        <section class="nm-hero">
          <div class="hero-scene" aria-hidden="true"></div>
          <div class="hero-intro">
            <div class="hero-copy"></div>
            <div class="nm-streams" hidden></div>
          </div>
          <div class="nm-status">
            <div class="st-block st-week">
              <span class="st-label">${panoramaIcon("reset")}<span class="st-reset"></span></span>
              <span class="st-val st-remaining">—</span>
              <span class="st-bar"><i></i></span><span class="st-sub st-schedule"></span>
            </div>
            <div class="st-block st-latest">
              <span class="st-label">${panoramaIcon("clock")}<span class="st-updated"></span><span class="live"></span></span>
              <time class="st-val st-timestamp">—</time>
              <span class="st-sub st-cadence"></span>
            </div>
            <div class="st-block">
              <span class="st-label">${panoramaIcon("users")}<span class="st-daily-label"></span></span>
              <span class="st-val st-daily">—</span>
            </div>
          </div>
        </section>
        <div class="nm-rail" role="tablist"></div>
        <div class="nm-filters">
          <div class="nm-filter-groups"></div>
          <div class="nm-cp" role="group">
            <div class="nm-cp-controls"></div>
            <label class="cp-entry">${filterIcon("keyboard")}<input class="cp-input" inputmode="decimal"></label>
          </div>
          <notmeter-ranking-chapter inline hidden></notmeter-ranking-chapter>
          <div class="nm-view-mode"></div>
        </div>
        <div class="nm-reward-note" role="status" hidden>${filterIcon("info")}<span></span></div>
        <section class="nm-stage" hidden>
          <div class="nm-bosses" role="group"></div>
        </section>
        <div class="nm-main">
          <div class="nm-main-col">
            <div class="nm-card"><div class="nm-card-head"></div><div class="nm-dist"></div></div>
          </div>
          <aside class="nm-top20"></aside>
          <button type="button" class="rank-top" data-action="rank-top"></button>
          <slot name="ranking-discord"></slot>
          <span class="nm-boss-switch-status" role="status" hidden></span>
        </div>
        <div class="help"></div>
        <div class="stream-notice" hidden></div>
        <slot name="sponsor"></slot>
      </main>
      <slot name="service"></slot>
      <div class="nm-wrap nm-calculator-guide" hidden></div>
      <div class="nm-wrap nm-footer"><footer class="ft"></footer></div>
      <nav class="mtabs"></nav>
      <dialog class="dl-overlay" aria-label="NotMeter"></dialog>
    </div>`;
  const shellStyle = $("link");
  const showStreams = !standalone ? globalThis.NotMeterRankingStreams?.create($(".nm-streams"), $(".stream-notice")) : null;
  const pageMotion = matchMedia("(prefers-reduced-motion: no-preference)");
  let pageEntry;
  addEventListener("pageswap", event => {
    if (!event.viewTransition || !menuOpen) return;
    menuOpen = false;
    renderMenu();
  });
  function animatePageEntry() {
    pageEntry?.cancel();
    if (!pageMotion.matches || document.hidden) return;
    const content = surface === "ranking" ? $(".nm-ranking") : host.querySelector('[slot="service"]:not(header)');
    const page = content?.querySelector("#class-top10-surface:not([hidden]) .t10-host, #class-performance-surface:not([hidden]) notmeter-performance")?.shadowRoot || content;
    const heading = page && [...page.querySelectorAll("h1, h2")].find(element => element.getClientRects().length);
    pageEntry = heading?.animate?.([{ opacity: .3, translate: "0 8px" }, { opacity: 1, translate: "0 0" }], {
      duration: 220, easing: "cubic-bezier(.23,1,.32,1)",
    });
  }
  function revealShell() {
    const html = document.documentElement;
    if (!html.hasAttribute("data-nm-shell-pending")) return;
    html.removeAttribute("data-nm-shell-pending");
    const navigation = performance.getEntriesByType("navigation")[0];
    if (document.referrer.startsWith(location.origin + "/") && navigation?.type !== "reload") {
      requestAnimationFrame(animatePageEntry);
    }
  }
  host.addEventListener("notmeter:page-enter", animatePageEntry);
  function revealWhenStyled() {
    const content = surface === "classTop10" ? host.querySelector(".t10-host") :
      surface === "classPerformance" ? host.querySelector("notmeter-performance") : null;
    const styles = [shellStyle, surface === "ranking" && $('link[href*="ranking-panorama"]'), content?.shadowRoot?.querySelector('link[rel="stylesheet"]')];
    const waiting = styles.filter(style => style && !style.sheet);
    if (!waiting.length) revealShell();
    else for (const style of waiting) {
      style.addEventListener("error", revealShell, { once: true });
      style.addEventListener("load", () => {
        if (waiting.every(link => link.sheet)) revealShell();
      }, { once: true });
    }
  }

  function navLink(route, className = "") {
    const live = ["field-boss", "artifact"].includes(route.key);
    const icon = surface === "ranking" && className === "nv" && !live ? panoramaIcon(route.icon) : navIcon(route.icon);
    return `<a href="${route.href}" class="${className}${sameNav(route) ? " on" : ""}"${currentLink(route)}>${icon}
      <span>${esc(navLabel(route))}</span>${live ? '<span class="nv-live"></span>' : ""}</a>`;
  }

  function regionButtons() {
    return [["KR/TW", label("한국 · 대만", "KR · TW")], ["Global", label("글로벌", "Global")]].map(([value, name]) =>
      button("region", value, `<span>${esc(name)}</span><span class="hd-short" aria-hidden="true">${value}</span>`,
        value === rankingService(), `aria-label="${esc(name)}"`)).join("");
  }

  const availableLanguages = () => standalone
    ? [...languageControl().options].map(option => ({ code: option.value, name: option.textContent }))
    : i18n.languages;

  function languageFlag(code) {
    const flag = i18n.languages.find(language => language.code === code)?.flag;
    return flag ? `<img class="hd-flag" src="./assets/flag-${flag}.svg" width="20" height="14" alt="">` : panoramaIcon("globe");
  }

  function languages(dropdown = false) {
    return availableLanguages().map(({ code, name }) => {
      const active = locale === code;
      const content = dropdown
        ? `${languageFlag(code)}<span lang="${esc(code)}">${esc(name)}</span>${active ? filterIcon("check") : ""}`
        : esc(name);
      return button("language", code, content, active);
    }).join("");
  }

  function showLanguageMenu(open) {
    langOpen = open;
    $(".hd-chip").setAttribute("aria-expanded", String(open));
    $(".hd-menu").hidden = !open;
  }

  const navRow = $(".hd-row2 .hd-in");
  const navObserver = new ResizeObserver(() => {
    const links = [...host.querySelectorAll('[slot^="navigation-desktop-"] .nv')];
    const style = getComputedStyle(navRow);
    const width = navRow.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const sizes = links.map(link => link.getBoundingClientRect().width);
    const fits = columns => {
      const widths = Array(columns).fill(0);
      sizes.forEach((size, i) => widths[i % columns] = Math.max(widths[i % columns], size));
      return widths.reduce((sum, size) => sum + size, (columns - 1) * 12) <= width - 1;
    };
    const narrow = matchMedia("(min-width: 861px)").matches && sizes.length && !fits(sizes.length);
    navRow.classList.toggle("split", narrow && fits(5));
    navRow.classList.toggle("wrap", narrow && !fits(5));
  });

  function renderHeader() {
    const current = availableLanguages().find(language => language.code === locale);
    $(".hd-rank-region").hidden = !hasRankingScope();
    $(".hd-rank-region").innerHTML = hasRankingScope() ? regionButtons() : "";
    const ranking = surface === "ranking";
    const languageLabel = esc(label("언어", "Language"));
    setMarkup($(".hd-pop"), `<button class="hd-chip" type="button" data-action="languages" aria-controls="header-languages"
        aria-label="${languageLabel} · ${esc(current?.name)}">
        ${languageFlag(locale)}<span lang="${esc(locale)}">${esc(current?.name)}</span>${filterIcon("down")}
      </button>
      <div class="hd-menu" id="header-languages" role="group" aria-label="${languageLabel}" hidden>${languages(true)}</div>`);
    showLanguageMenu(langOpen);
    $(".nv-all").innerHTML = (ranking ? panoramaIcon("menu") : gridIcon) + `<span>${esc(words()[9])}</span>`;
    $(".nv-all").setAttribute("aria-label", words()[9]);
    $(".hd-burger").setAttribute("aria-label", words()[9]);
    $(".hd-download").innerHTML = download(true);
    navRow.innerHTML = menu.map((group, index) => `<div class="nv-group" role="group" aria-label="${esc(menuGroup(group))}">
      <div class="nv-items">${navigationSlot("desktop-" + index, group[2].map(route => navLink(route, "nv")).join(""))}</div></div>`).join("");
    navObserver.disconnect();
    if (ranking) {
      navObserver.observe(navRow);
      host.querySelectorAll('[slot^="navigation-desktop-"] .nv').forEach(link => navObserver.observe(link));
    }
    $(".mtabs").innerHTML = navigationSlot("mobile", ["ranking", "class-top10", "field-boss", "setup-guide"].map((key, index) => {
      const route = routes.find(item => item.key === key);
      const full = navLabel(route);
      const text = [dungeonShort[locale] || dungeonShort.en, rankingsShort[locale] || full, full, label("세팅", "Builds")][index];
      return `<a class="${sameNav(route) ? "on" : ""}" href="${route.href}" aria-label="${esc(full)}"${currentLink(route)}>${navIcon(route.icon)}<span>${esc(text)}</span></a>`;
    }).join("")) + `<button type="button" data-action="menu">${gridIcon}<span>${esc(label("전체", "All"))}</span></button>`;
    $(".hs-input").placeholder = label("캐릭터 이름 검색", "Search character name");
    $(".hs-input").setAttribute("aria-label", words()[8]);
    $(".hs-clear").setAttribute("aria-label", locale === "zh-TW" ? "清除搜尋" : label("검색어 지우기", "Clear search"));
    if (!standalone) renderScope();
    else $(".hs-scope").hidden = true;
    renderMenu();
  }

  const compactMenu = matchMedia("(max-width: 860px)");
  const sheetDescriptions = {
    "ranking": {
      "ko": "보스·직업·CP별 DPS 순위",
      "en": "DPS by boss, class and CP",
      "zh-TW": "依首領、職業與 CP 查看 DPS 排名",
      "ja-JP": "ボス・クラス・CP別のDPS順位",
      "de-DE": "DPS nach Boss, Klasse und CP",
      "fr-FR": "DPS par boss, classe et CP",
      "es-ES": "DPS por jefe, clase y CP",
      "pt-BR": "DPS por chefe, classe e CP",
      "vi": "DPS theo boss, class và CP",
      "ru-RU": "DPS по боссам, классам и CP",
    },
    "class-top10": {
      "ko": "직업 종합 TOP 10 · CP · 아이템 레벨 · 레기온 평균 CP",
      "en": "Class Top 10 · CP · Item level · Average Legion CP",
      "zh-TW": "職業綜合 TOP 10 · 戰鬥力 · 道具等級 · 軍團平均戰鬥力",
      "ja-JP": "職業別総合 TOP 10 · CP · アイテムレベル · レギオン平均 CP",
      "de-DE": "Klassen-Top-10 · CP · Gegenstandsstufe · Durchschnittliche Legions-CP",
      "fr-FR": "Top 10 par classe · CP · Niveau d’objet · CP moyens de légion",
      "es-ES": "Top 10 por clase · CP · Nivel de objeto · CP medio de la legión",
      "pt-BR": "Top 10 por classe · CP · Nível de item · CP médio da legião",
      "vi": "Top 10 theo lớp · CP · Cấp vật phẩm · CP trung bình của quân đoàn",
      "ru-RU": "Топ-10 по классам · CP · Уровень предметов · Средняя CP легиона",
    },
    "class-performance": {
      "ko": "CP를 보정한 직업별 성능 차이",
      "en": "Class DPS adjusted for CP",
      "zh-TW": "比較 CP 校正後的職業傷害",
      "ja-JP": "CP補正後のクラス別DPSを比較",
      "de-DE": "CP-bereinigter DPS-Vergleich",
      "fr-FR": "DPS des classes ajusté selon les CP",
      "es-ES": "DPS de las clases ajustado por CP",
      "pt-BR": "DPS das classes ajustado por CP",
      "vi": "So sánh DPS sau khi cân bằng CP",
      "ru-RU": "Сравнение DPS с поправкой на CP",
    },
    "setup-guide": {
      "ko": "상위 랭커의 장비와 스킬 구성",
      "en": "Top players’ gear and skills",
      "zh-TW": "高排名玩家的裝備與技能",
      "ja-JP": "上位プレイヤーの装備とスキル",
      "de-DE": "Ausrüstung und Skills der Besten",
      "fr-FR": "Équipement et compétences des meilleurs",
      "es-ES": "Equipo y habilidades de los mejores",
      "pt-BR": "Itens e habilidades dos melhores",
      "vi": "Trang bị và kỹ năng của cao thủ",
      "ru-RU": "Экипировка и умения лидеров",
    },
    "stat-efficiency": {
      "ko": "옵션 변경에 따른 피해 증가량",
      "en": "Damage gains from stat changes",
      "zh-TW": "更換屬性後的傷害提升",
      "ja-JP": "ステータス変更によるダメージ増加量",
      "de-DE": "Mehr Schaden durch neue Werte",
      "fr-FR": "Gain de dégâts selon les stats",
      "es-ES": "Daño extra al cambiar atributos",
      "pt-BR": "Ganho de dano ao trocar atributos",
      "vi": "Sát thương tăng khi đổi chỉ số",
      "ru-RU": "Прирост урона от смены параметров",
    },
    "pet-tracker": {
      "ko": "이해도를 채울 펫의 출현 위치",
      "en": "Pet locations by knowledge level",
      "zh-TW": "查找理解度未滿的寵物",
      "ja-JP": "理解度が未達のペットの出現場所",
      "de-DE": "Fundorte fehlender Haustiere",
      "fr-FR": "Où trouver les familiers à étudier",
      "es-ES": "Dónde encontrar mascotas por estudiar",
      "pt-BR": "Onde achar mascotes para estudar",
      "vi": "Vị trí thú cưng cần tìm hiểu",
      "ru-RU": "Где найти неизученных питомцев",
    },
    "optimization": {
      "ko": "그래픽과 성능 설정 가이드",
      "en": "Graphics and performance settings",
      "zh-TW": "畫質與效能設定指南",
      "ja-JP": "画質と動作設定のガイド",
      "de-DE": "Grafik und Leistung einstellen",
      "fr-FR": "Réglages graphiques et performances",
      "es-ES": "Ajustes gráficos y rendimiento",
      "pt-BR": "Ajustes gráficos e desempenho",
      "vi": "Cài đặt đồ họa và hiệu năng",
      "ru-RU": "Графика и производительность",
    },
    "field-boss": {
      "ko": "서버별 출현 시간과 알림",
      "en": "Spawn times and server alerts",
      "zh-TW": "各伺服器的出現時間與通知",
      "ja-JP": "サーバー別の出現時刻と通知",
      "de-DE": "Spawnzeiten und Serveralarme",
      "fr-FR": "Horaires et alertes par serveur",
      "es-ES": "Horarios y avisos por servidor",
      "pt-BR": "Horários e alertas por servidor",
      "vi": "Giờ xuất hiện và báo thức theo máy chủ",
      "ru-RU": "Время появления и оповещения",
    },
    "artifact": {
      "ko": "대진별 점령 현황",
      "en": "Control by server matchup",
      "zh-TW": "各組對戰的佔領狀況",
      "ja-JP": "対戦ごとの占領状況",
      "de-DE": "Besitz je Serverpaarung",
      "fr-FR": "Contrôle par duel de serveurs",
      "es-ES": "Control por duelo de servidores",
      "pt-BR": "Controle por disputa entre servidores",
      "vi": "Tình hình chiếm đóng theo cặp đấu",
      "ru-RU": "Захват артефактов по парам серверов",
    },
    "meter-sharing": {
      "ko": "직업별 화면 구성과 설정 코드",
      "en": "Layouts and codes by class",
      "zh-TW": "各職業的介面配置與設定碼",
      "ja-JP": "クラス別のレイアウトと設定コード",
      "de-DE": "Layouts und Codes je Klasse",
      "fr-FR": "Interfaces et codes par classe",
      "es-ES": "Diseños y códigos por clase",
      "pt-BR": "Layouts e códigos por classe",
      "vi": "Giao diện và mã cài đặt theo class",
      "ru-RU": "Макеты и коды настроек по классам",
    },
    "character-qr": {
      "ko": "QR로 장비·스탯·스킬 확인",
      "en": "View gear, stats and skills by QR",
      "zh-TW": "掃碼查看裝備、屬性與技能",
      "ja-JP": "QRで装備・能力値・スキルを確認",
      "de-DE": "Ausrüstung, Werte und Skills per QR",
      "fr-FR": "Équipement, stats et compétences par QR",
      "es-ES": "Equipo, atributos y habilidades por QR",
      "pt-BR": "Itens, atributos e habilidades por QR",
      "vi": "Xem trang bị, chỉ số và kỹ năng qua QR",
      "ru-RU": "Экипировка, параметры и умения по QR",
    },
  };
  const sheetBanners = { "field-boss": "ranking-maps/FireTemple.webp", artifact: "backgrounds/tower.webp" };

  function sheetLink(route) {
    const banner = sheetBanners[route.key];
    const title = esc(navLabel(route));
    const hints = sheetDescriptions[route.key];
    const desc = esc(hints[locale] || hints.en);
    const icon = route.key === "optimization"
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 5h8m6 0h4M3 12h3m6 0h9M3 19h10m6 0h2M14 2v6M9 9v6m7 1v6"/></svg>'
      : headerIcon(route.icon);
    return `<a href="${route.href}" class="sheet-item${banner ? " sheet-live" : ""}${sameNav(route) ? " on" : ""}"${currentLink(route)}>
      ${banner ? `<img class="sheet-scene" src="./assets/${banner}" alt="">` : icon}
      <span><b>${banner ? navIcon(route.icon) : ""}${title}</b><small>${desc}</small></span></a>`;
  }

  function sheetGroup(index) {
    const group = menu[index];
    const items = index === 1 ? [...group[2], optimizationRoute] : group[2];
    return `<section class="sheet-col"><h2>${esc(menuGroup(group))}</h2>
      <div class="sheet-list">${navigationSlot("sheet-" + index, items.map(sheetLink).join(""))}</div></section>`;
  }

  function sheetExtra() {
    const guide = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 6C9 3 5 3 2 4v15c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2v15M5 8l4 1m-4 3 4 1m10-5-4 1m4 3-4 1"/></svg>';
    const discord = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.5 5.34A17.2 17.2 0 0 0 15.44 4l-.5 1.02a15.7 15.7 0 0 0-5.86 0L8.56 4A17.4 17.4 0 0 0 4.5 5.35C1.93 9.12 1.23 12.8 1.58 16.43a16.5 16.5 0 0 0 4.98 2.52l1.2-1.64a10.8 10.8 0 0 1-1.9-.92l.47-.36c3.67 1.7 7.65 1.7 11.27 0l.48.36c-.61.36-1.25.67-1.91.92l1.2 1.64a16.4 16.4 0 0 0 4.98-2.52c.42-4.2-.72-7.84-2.85-11.09ZM8.87 14.22c-1.1 0-2.01-1.01-2.01-2.25s.89-2.26 2.01-2.26c1.13 0 2.03 1.02 2.01 2.26 0 1.24-.89 2.25-2.01 2.25Zm6.26 0c-1.1 0-2.01-1.01-2.01-2.25s.89-2.26 2.01-2.26c1.13 0 2.03 1.02 2.01 2.26 0 1.24-.88 2.25-2.01 2.25Z"/></svg>';
    return navigationSlot("sheet-extra", extraLinks().map((link, index) =>
      `<a href="${esc(link.href)}" aria-label="${esc(link.text)}"${link.external ? ' target="_blank" rel="noopener noreferrer"' : ""}>
        ${index ? discord : guide}<span>${esc(link.text)}</span></a>`).join(""));
  }

  // Keep the same language and region controls (including keyboard navigation) at either width.
  function positionMenu() {
    const footer = menuOpen && compactMenu.matches && $(".sheet-prefs");
    const region = $(".hd-rank-region");
    const popup = $(".hd-pop");
    if (footer && !footer.contains(popup)) footer.append(region, popup);
    if (!footer && !$(".hd").contains(popup)) $(".nv-all").before(region, popup);
    if (menuOpen) $(".menu-layer").style.setProperty("--menu-top", $(".hd-row1").getBoundingClientRect().bottom + "px");
  }
  compactMenu.addEventListener("change", positionMenu);

  function renderMenu() {
    const layer = $(".menu-layer");
    $(".hd").classList.toggle("menu-active", menuOpen);
    $(".hd-row2").inert = menuOpen;
    for (const toggle of root.querySelectorAll('[data-action="menu"]')) {
      toggle.setAttribute("aria-expanded", String(menuOpen));
      toggle.setAttribute("aria-controls", "site-menu");
    }
    if (!menuOpen) {
      positionMenu();
      layer.replaceChildren();
      for (const group of host.querySelectorAll(':scope > [slot^="navigation-sheet-"]')) group.remove();
      return;
    }
    if (!layer.firstChild) {
      layer.innerHTML = `<div class="sheet-ov" data-action="close-menu">
        <nav class="sheet" tabindex="-1" aria-label="${esc(words()[9])}">
          <div class="sheet-grid">${sheetGroup(0)}${sheetGroup(1)}
            <div class="sheet-side">${sheetGroup(2)}${sheetGroup(3)}</div>
          </div>
          <div class="sheet-foot"><div class="sheet-prefs"></div>
            <div class="sheet-extra">${sheetExtra()}</div>
            <button class="sheet-close" type="button" data-action="close-menu"><kbd>Esc</kbd>${esc(words()[13])}</button>
          </div>
        </nav></div>`;
    }
    positionMenu();
  }

  const statusZone = "Asia/Seoul";
  const statusDay = new Intl.DateTimeFormat("en-CA", { timeZone: statusZone, dateStyle: "short" });
  const statusTimeOptions = { timeZone: statusZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" };
  let statusLocale, statusTime, statusDate, renderedTimestamp;
  function renderStatus() {
    const global = snapshot?.service === "Global";
    const date = new Date();
    if (locale !== statusLocale) {
      statusLocale = locale;
      const tag = i18n.tag(locale);
      statusTime = new Intl.DateTimeFormat(tag, statusTimeOptions);
      statusDate = new Intl.DateTimeFormat(tag, { ...statusTimeOptions, month: "short", day: "numeric" });
    }
    if (surface !== "ranking") return;
    const reset = globalThis.NotMeterWeeklyReset;
    const archived = snapshot?.archived;
    const paused = snapshot?.paused;
    $(".st-bar").hidden = Boolean(archived || paused);
    const remaining = archived ? tr("allPeriod") : paused ? label("준비 중", "Pending") : reset.remaining(+date, locale, global);
    setMarkup($(".st-remaining"), esc(remaining).replace(/\d[\d:]*/g, "<b>$&</b>"));
    $(".st-bar i").style.width = (100 * (1 - (reset.nextReset(+date, global) - +date) / (7 * 86400000))) + "%";
    const schedule = archived ? label("챕터 종료 시점의 보관 기록", "Records saved at the chapter cutoff") : paused ? label("새 랭킹 던전 공개 예정", "New ranking dungeons will be announced") : source("weekly-reset").querySelector("[data-reset-schedule]").textContent;
    const retention = archived || paused || global ? "" : `<span class="st-retention"> · ${esc(label("전체 기록 유지", "All-time records retained"))}</span>`;
    setMarkup($(".st-schedule"), esc(schedule) + retention);
    renderFooterSchedule(schedule);
    const daily = source("daily-user-count").textContent;
    setMarkup($(".st-daily"), `<b>${esc(daily)}</b>${locale === "ko" && /\d/.test(daily) ? "명" : ""}`);
    $(".st-daily").title = source("daily-user-count").title;
    const timestamp = $(".st-timestamp");
    const generatedAt = snapshot?.generatedAt;
    const key = [locale, generatedAt, locale === "ko" ? statusDay.format(date) : ""].join("|");
    if (key === renderedTimestamp) return;
    renderedTimestamp = key;
    if (generatedAt > 0) {
      timestamp.dateTime = new Date(generatedAt).toISOString();
      const today = locale === "ko" && statusDay.format(date) === statusDay.format(generatedAt);
      timestamp.innerHTML = today ? `오늘 <b>${esc(statusTime.format(generatedAt))}</b>` : esc(statusDate.format(generatedAt));
    } else {
      timestamp.removeAttribute("datetime");
      timestamp.textContent = "—";
    }
  }

  const panoramaMaps = {
    "sorrow-snowfield": "FrozenLament", "arcanis-party": "VoidArkanis", "arcanis-solo": "VoidArkanis",
    "frostwind-canyon-3": "FrostValley", "fire-temple-stages": "FireTemple", "fire-temple-trial": "FireTemple",
    "training-dummy-60s": "LegionHideout", "deus-research-hard": "BlasphemyLab", "noiran-legacy-4": "LegacyNoiran",
    "fallen-deva-hard": "DaevaCitadel", "abyss-horn-4": "FafniteGully", "musphel-hard": "MusphelGrail",
    "bakron-trial": "BakronIsland", "global-cradle-difficulty": "CradleNihility", "global-dramata-difficulty": "DeadDramataNest",
    "global-sunken-temple-stages": "SunkenTemple", "global-fire-temple-hard": "FireTemple",
    "global-ferocious-horn-hard": "HornCave", "global-erosion-purifier": "ErosionPurifier",
    "global-rudra-difficulty": "ReforgedAbyss", "global-urugugu-hard": "UruguguCanyon", "global-bakron-hard": "BakronIsland",
    "global-krao-hard": "KraoCave", "global-draupnir-hard": "Draupnir", "global-deus-4": "DeusCenter",
    "global-arkanis-4": "Arkanis", "global-training-dummy-60s": "LegionHideout",
  };

  const panoramaMap = key => /^(?:global-)?nightmare-/.test(key) ? "BossChallenge" : panoramaMaps[key];
  const panoramaPath = map => "./assets/ranking-maps/" + map + ".webp";

  function warmArtwork(rail) {
    if (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType)) return;
    const maps = new Set(rail.map(item => panoramaMap(item.key)));
    maps.delete($(".hero-art img")?.dataset.map);
    for (const map of maps) {
      if (!map) continue;
      const image = new Image();
      image.fetchPriority = "low";
      image.src = panoramaPath(map);
    }
  }

  function renderArtwork(map, solo, index) {
    const scene = $(".hero-scene");
    const current = scene.querySelector(".hero-art");
    if (!map) {
      scene.replaceChildren();
      return;
    }
    const direction = index < Number(current?.dataset.index) ? -1 : 1;
    if (current?.firstElementChild.dataset.map === map) {
      current.dataset.index = index;
      current.firstElementChild.classList.toggle("solo", solo);
      return;
    }
    const image = new Image();
    image.alt = "";
    image.draggable = false;
    image.dataset.map = map;
    image.classList.toggle("solo", solo);
    image.src = panoramaPath(map);
    const layer = document.createElement("div");
    layer.className = "hero-art";
    layer.dataset.index = index;
    layer.append(image);
    scene.replaceChildren(layer);
    if (!current || !pageMotion.matches || document.hidden) return;
    const slide = () => {
      if (!layer.isConnected || !pageMotion.matches || document.hidden) return;
      layer.animate([
        { transform: "translateX(" + direction * 7 + "%) scale(1.14)" },
        { transform: "translateX(0) scale(1)" },
      ], { duration: 360, easing: "cubic-bezier(.2,.76,.24,1)" });
    };
    if (image.complete && image.naturalWidth) slide();
    else image.addEventListener("load", slide, { once: true });
  }

  function renderPanorama(dungeon, index) {
    const key = dungeon?.key || "";
    renderArtwork(panoramaMap(key), key === "arcanis-solo", index);
    const detail = dungeon?.diff || dungeon?.selectedDiff;
    const description = label("보스와 직업, 25K CP 구간별로 DPS를 비교합니다.\n상위 10%·25% 기준선과 개인 최고 기록 TOP 20을 확인하세요.",
      "Compare class percentiles and the top 20 personal bests by dungeon, boss and combat power.");
    const copy = $(".hero-copy");
    const switching = copy.hasChildNodes();
    const changed = setMarkup(copy, `<div class="crumb"><span>${esc(words()[2])}</span>${detail ? panoramaIcon("next") + esc(detail) : ""}</div>
      <h1>${esc(dungeon?.text || words().slice(0, 2).join(" "))}</h1>
      <p>${esc(description)}</p>`);
    if (changed && switching && pageMotion.matches && !document.hidden) {
      copy.querySelector("h1").animate([{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }],
        { duration: 260, easing: "cubic-bezier(.23,1,.32,1)" });
    }
  }

  function renderCopy() {
    $(".st-reset").textContent = snapshot?.archived ? label("챕터 1-1", "Chapter 1-1") : snapshot?.paused ? label("챕터 1-2", "Chapter 1-2") : source("weekly-reset").querySelector("[data-reset-title]").textContent;
    $(".st-updated").textContent = snapshot?.archived ? label("마감 시각", "Chapter cutoff") : label("마지막 집계", "Last updated");
    $(".st-cadence").textContent = snapshot?.archived ? label("전체 기간 보관본", "All-time archive") : snapshot?.paused ? label("새 던전 등록 대기", "Awaiting the new dungeon catalog") : globalGuideCopy()?.items[6][0] || label("매시 정각·30분 갱신", "Aggregation starts on the hour and half hour");
    $(".st-daily-label").textContent = label("일일 활성 사용자", "Daily active users");
    renderHelp();
  }

  function dungeonOptions() {
    return [...source("dungeon-filter-buttons").children].sort((a, b) => {
      const position = element => {
        const index = order.indexOf(element.dataset.dungeonKey);
        return index < 0 ? order.length : index;
      };
      return position(a) - position(b);
    }).map(element => {
      const key = element.dataset.dungeonKey;
      const text = element.firstElementChild.textContent;
      const parts = text.match(/^(.+?)\s*[（(]([^）)]+)[）)]$/);
      const raidDifficulty = globalThis.NotMeterGlobalRanking?.catalog.raidDifficultyNames;
      const nightmare = key === "nightmare-armael-10";
      const diff = key === "global-rudra-difficulty" ? [raidDifficulty.normal, raidDifficulty.hard].map(globalThis.NotMeterGlobalRanking.label).join(" · ")
        : key === "arcanis-party" || key === "arcanis-solo" ? [tr("difficultyNormal"), tr("difficultyHard")].join(" · ")
        : nightmare ? (({ko:"아르마엘", "zh-TW":"阿爾瑪爾"}[locale] || "Armael") + " · " + api.trialStageLabel("1–10"))
        : key === "fire-temple-stages" ? api.fireTempleRankingLabel()
        : key === "sorrow-snowfield" ? (snapshot?.chapter === "1-2" ? tr("difficultyHard") : label("보통 · 어려움", "Normal · Hard"))
        : parts?.[2] ||
        (key === "nightmare-atheron-10" ? label("각성한 아테론 10단계", "Awakened Atheron · Stage 10") : "");
      const active = element.getAttribute("aria-checked") === "true";
      const selectedDiff = active && key.endsWith("-difficulty")
        ? source("dungeon-difficulty-buttons").querySelector('[aria-checked="true"]')?.textContent : "";
      return { key, runScoreDungeon: element.dataset.runScoreDungeon === "true", text: nightmare ? tr("rankerDungeonNightmareTitle") : parts?.[1] || text, diff, selectedDiff, active,
        tag: key.includes("nightmare") ? label("시간순", "By time") : key.includes("dummy") ? label("랭킹 전용", "Rankings only") : "" };
    });
  }

  function bosses() {
    return [...source("boss-filter-buttons").children].map(element => ({
      index: Number(element.dataset.bossIndex),
      name: locale === "ko" ? element.lastElementChild.textContent.replace("델트라스 (2페이즈)", "델트라스 2페이즈") : element.lastElementChild.textContent,
      order: Number(element.firstElementChild.textContent), active: element.getAttribute("aria-checked") === "true",
    }));
  }

  function cpLabel() {
    if (cpNoMatch !== null) return api.combatPower(cpNoMatch);
    const option = snapshot.cpOptions.find(option => option.value === snapshot.cpValue);
    if (!option?.minCombatPower) return tr("allCp");
    if (option.minCombatPower < 1000 || !Number.isFinite(option.maxCombatPowerExclusive)) return option.label;
    return api.combatPower(option.minCombatPower) + " – " + api.combatPower(option.maxCombatPowerExclusive);
  }

  function cpBrackets() {
    return snapshot.cpOptions.filter(option => option.maxCombatPowerExclusive - option.minCombatPower === 25000 ||
      option.minCombatPower === 2_000_000 && option.maxCombatPowerExclusive === Infinity);
  }

  function updateChoices(container, choices, action) {
    for (const control of container.querySelectorAll(`[data-action="${action}"]`)) {
      const active = choices.some(choice => String(choice.value) === control.dataset.value && choice.active);
      control.classList.toggle("on", active);
      control.setAttribute(control.getAttribute("role") === "tab" ? "aria-selected" : "aria-pressed", String(active));
    }
  }

  const normalRewardNotice = {
    ko: "보통 난이도는 랭킹 보상에서 제외됩니다.",
    en: "Normal difficulty is not eligible for ranking rewards.",
    "zh-TW": "普通難度不發放排名獎勵。",
    "ja-JP": "ノーマル難易度はランキング報酬の対象外です。",
    "de-DE": "Auf „Normal“ gibt es keine Ranglistenbelohnungen.",
    "fr-FR": "Le mode Normal ne donne pas droit aux récompenses de classement.",
    "es-ES": "La dificultad normal no otorga recompensas de clasificación.",
    "pt-BR": "A dificuldade normal não concede recompensas de ranking.",
    "ru-RU": "На обычной сложности награды за рейтинг не выдаются.",
    th: "ระดับปกติจะไม่ได้รับรางวัลจัดอันดับ",
    vi: "Độ khó Thường không có phần thưởng xếp hạng.",
  };

  function renderFilters(dungeons, bossOptions, currentDungeon) {
    const cp = cpNoMatch !== null || snapshot.cpOptions.some(option => option.value === snapshot.cpValue && option.minCombatPower > 0);
    const disabled = cpPending || !cpBrackets().length;
    const rail = snapshot.service === "Global" ? dungeons : dungeons.filter(dungeon => dungeon.runScoreDungeon || order.includes(dungeon.key));
    const dungeonRail = $(".nm-rail");
    dungeonRail.style.setProperty("--rail-columns", Math.max(1, Math.min(8, rail.length)));
    const previousTab = dungeonRail.querySelector(".on");
    const indicator = dungeonRail.querySelector(".dg-accent");
    const moving = indicator && currentDungeon && previousTab?.dataset.value !== currentDungeon.key && pageMotion.matches && !document.hidden;
    const start = moving && indicator.getBoundingClientRect();
    const rebuilt = setMarkup(dungeonRail, rail.map(dungeon => `<button class="dg" type="button"
      role="tab" data-action="dungeon" data-value="${esc(dungeon.key)}">
      <span class="dg-name">${esc(dungeon.text)}</span>
      <span class="dg-diff">${esc(dungeon.diff)}</span>${dungeon.tag ? '<span class="dg-tag">' + esc(dungeon.tag) + '</span>' : ""}</button>`).join("") +
      (rail.length ? '<span class="dg-accent" aria-hidden="true"></span>' : ""));
    if (rebuilt && rail.length) warmArtwork(rail);
    updateChoices(dungeonRail, rail.map(dungeon => ({ value: dungeon.key, active: dungeon.active })), "dungeon");
    if (currentDungeon && previousTab?.dataset.value !== currentDungeon.key) {
      const tab = dungeonRail.querySelector(".on");
      if (tab && start?.width && indicator.isConnected) {
        indicator.getAnimations().forEach(animation => animation.cancel());
        const end = tab.getBoundingClientRect();
        if (Math.abs(start.top - end.top) < 1) {
          indicator.animate([{ translate: start.left - end.left + "px 0" }, { translate: "0 0" }],
            { duration: 250, easing: "cubic-bezier(.23,1,.32,1)" });
        }
      }
      if (tab && dungeonRail.scrollWidth > dungeonRail.clientWidth) {
        const end = tab.offsetLeft + tab.offsetWidth;
        dungeonRail.scrollLeft = end <= dungeonRail.clientWidth ? 0 : tab.offsetLeft - (dungeonRail.clientWidth - tab.offsetWidth) / 2;
      }
    }
    const group = (name, body) => `<div class="f-group" role="group" aria-label="${esc(name)}">${body}</div>`;
    const groupOptions = (id, key) => Array.from(source(id).children, element => [element.dataset[key], esc(element.textContent)]);
    $(".nm-filters notmeter-ranking-chapter").update?.(snapshot.chapter, snapshot.upcomingChapter, locale, snapshot.availableChapters);
    const difficulty = groupOptions("dungeon-difficulty-buttons", "difficultyKey");
    const period = groupOptions("period-filter-buttons", "rankingPeriod");
    const allowNdps = snapshot.service !== "Global" && !snapshot.timeBased && !snapshot.stageBased && !snapshot.dungeon.includes("dummy");
    setMarkup($(".nm-filter-groups"), group(label("지표", "Metric"), seg("metric", snapshot.metric, [
      ["dps", filterIcon(snapshot.timeBased ? "time" : "metric") + (snapshot.timeBased ? esc(tr("duration")) : "DPS")], ["ndps", "nDPS <small>" + esc(label("버프 보정", "Buff adjusted")) + "</small>", allowNdps ? "" : "disabled"],
    ])) + group(tr("period"), seg("period", snapshot.period, period)) +
      (difficulty.length ? group(["global-sunken-temple-1", "global-sunken-temple-2", "global-sunken-temple-3", "fire-temple-trial", "fire-temple-trial-24"].includes(snapshot.dungeon) ? api.trialStageLabel("") : label("난이도", "Difficulty"), seg("difficulty", snapshot.dungeon, difficulty)) : ""));
    $(".nm-cp").setAttribute("aria-label", label("CP 구간", "CP bracket"));
    const reset = esc(tr("allCp"));
    setMarkup($(".nm-cp-controls"), `<div class="cp-box${cp ? " on" : ""}">
          <button type="button" class="cp-step" data-action="cp-step" data-value="-25" aria-label="${esc(label("25K 낮게", "25K lower"))}" ${disabled ? "disabled" : ""}>${filterIcon("minus")}</button>
          <button type="button" class="cp-all${cp ? "" : " on"}" data-action="cp-all" title="${reset}" aria-pressed="${!cp}" ${cpPending || !snapshot.cpOptions.length ? "disabled" : ""}>
            <span class="cp-label">${cpIcon("")}${esc(cpLabel())}</span></button>
          <button type="button" class="cp-step" data-action="cp-step" data-value="25" aria-label="${esc(label("25K 높게", "25K higher"))}" ${disabled ? "disabled" : ""}>${filterIcon("plus")}</button>
        </div>`);
    const cpInput = $(".cp-input");
    cpInput.placeholder = label("내 CP 입력", "Enter CP");
    cpInput.setAttribute("aria-label", cpInput.placeholder);
    cpInput.disabled = cpPending || ["loading", "error"].includes(snapshot.name);
    setMarkup($(".nm-view-mode"), seg("view", view, [["chart", filterIcon("chart") + esc(words()[4])], ["table", filterIcon("table") + esc(words()[5])]]));
    const normalArkanis = snapshot.service === "KR/TW" &&
      (snapshot.dungeon === "arcanis-normal" || snapshot.dungeon === "arcanis-normal-solo");
    const rewardNote = $(".nm-reward-note");
    rewardNote.hidden = !normalArkanis;
    if (normalArkanis) setMarkup(rewardNote.querySelector("span"), esc(normalRewardNotice[locale] || normalRewardNotice.en));
    renderStage(currentDungeon, bossOptions);
    const notice = $(".nm-bosses .note");
    notice.hidden = normalArkanis && !cpError && !snapshot.boss;
    notice.textContent = cpError || (snapshot.boss
      ? [currentDungeon?.text, currentDungeon?.selectedDiff || currentDungeon?.diff].filter(Boolean).join(" · ")
      : label("‘전체 보스’ 순번은 랭커 혜택 기준이 아닙니다", "All-boss ranks do not count toward ranker benefits"));
  }

  const briefBoss = name => locale === "ko" && name.length > 5 && !name.endsWith("페이즈") &&
    !name.includes("크로메데") ? name.split(" ").at(-1) : name;
  function renderStage(dungeon, choices) {
    const stage = $(".nm-stage");
    const rail = $(".nm-bosses");
    stage.hidden = !dungeon || !choices.length;
    rail.style.setProperty("--boss-columns", $(".nm-rail").style.getPropertyValue("--rail-columns"));
    rail.setAttribute("aria-label", dungeon?.text || tr("allBosses"));
    const shortNames = choices.map(item => item.index ? briefBoss(item.name) : item.name);
    setMarkup(rail, choices.map((item, i) => {
      const short = shortNames.indexOf(shortNames[i]) === shortNames.lastIndexOf(shortNames[i]) ? shortNames[i] : item.name;
      return `<button type="button" class="boss" data-action="boss" data-value="${item.index}" aria-label="${esc(item.name)}"
        title="${esc(item.name)}">${item.index ? '<span class="bn">' + pad(item.order) + '</span>' : filterIcon("boards")}<span class="boss-long">${esc(item.name)}</span><span class="boss-short">${esc(short)}</span></button>`;
    }).join("") + '<span class="note"></span>');
    updateChoices(rail, choices.map(item => ({ value: item.index, active: item.active })), "boss");
    $(".nm-main").style.setProperty("--comparison", locale === "ko" ? '"비교"' : '""');
    const active = rail.querySelector(".on");
    if (active && rail.scrollWidth > rail.clientWidth) {
      const start = active.offsetLeft - rail.scrollLeft;
      if (start < 0 || start + active.offsetWidth > rail.clientWidth) rail.scrollLeft = active.offsetLeft - (rail.clientWidth - active.offsetWidth) / 2;
    }
  }

  const top10 = () => label("상위 10%", "Top 10%");
  const cpSummaryPending = {
    ko: "구간별 분포 통계를 준비 중입니다. 직업을 선택하면 TOP 20 기록을 볼 수 있습니다.",
    en: "Distribution statistics for this bracket are pending. Select a class to view its TOP 20 records.",
    "zh-TW": "此戰力區間的分布統計尚在準備中。選擇職業即可查看 TOP 20 紀錄。",
    "ja-JP": "このCP帯の分布統計は準備中です。クラスを選択するとTOP 20の記録を確認できます。",
    "de-DE": "Die Verteilungsstatistik dieser CP-Gruppe wird vorbereitet. Wähle eine Klasse, um ihre TOP-20-Ergebnisse zu sehen.",
    "fr-FR": "Les statistiques de répartition de cette tranche de CP sont en préparation. Sélectionnez une classe pour voir ses résultats du TOP 20.",
    "es-ES": "Las estadísticas de distribución de este intervalo de CP están pendientes. Selecciona una clase para ver sus registros del TOP 20.",
    "pt-BR": "As estatísticas de distribuição desta faixa de CP estão em preparação. Selecione uma classe para ver seus registros do TOP 20.",
    "ru-RU": "Статистика распределения для этого диапазона CP ещё готовится. Выберите класс, чтобы увидеть его результаты ТОП-20.",
    th: "กำลังเตรียมสถิติการกระจายของช่วง CP นี้ เลือกอาชีพเพื่อดูบันทึก TOP 20",
    vi: "Thống kê phân bố cho khoảng CP này đang được chuẩn bị. Chọn lớp nhân vật để xem thành tích TOP 20.",
  };
  function notice() {
    const state = snapshot.name;
    if (snapshot.periodPending && state !== "error") return `<div class="nm-message" role="status">${esc(snapshot.periodPending)}</div>`;
    if (cpNoMatch !== null || state === "empty" && snapshot.cpOptions.some(option => option.value === snapshot.cpValue && option.minCombatPower > 0)) {
      return `<div class="nm-message" role="status">${esc(locale === "zh-TW" ? "沒有搜尋結果。" : label("검색 결과가 없습니다", "No search results."))}</div>`;
    }
    const message = source(state === "error" ? "error-message" : state === "empty" ? "empty-message" : "loading-state");
    return `<div class="nm-message" role="status">${esc(message?.textContent.trim() || tr("loading"))}
      ${state === "error" ? button("retry", "", esc(source("retry-button").textContent)) : ""}</div>`;
  }

  const distKeys = ["p10", "p25", "med", "max", "n"];
  const distLabels = () => [top10(), tr("top25"), tr("median"), tr("max"), label("캐릭터", "Characters")];
  const selectedMetric = () => snapshot.stageBased || snapshot.timeBased ? "p10" : distributionSort;
  function showDistSort(open) {
    const panel = $("#dist-options");
    if (!panel || panel.hidden === !open) return;
    panel.hidden = !open;
    $('[data-action="dist-sort"]').setAttribute("aria-expanded", String(open));
    if (open) panel.querySelector('[aria-checked="true"]').focus({ preventScroll: true });
  }
  function compactDuration(milliseconds) {
    if (!Number.isFinite(milliseconds) || milliseconds < 0) return "—";
    const ms = Math.round(milliseconds);
    return Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0") + "." + String(ms % 1000).padStart(3, "0");
  }

  function distributionHeader(title, context, stageBased = false) {
    const labels = distLabels();
    const selected = distKeys.indexOf(selectedMetric());
    const sort = stageBased || snapshot.timeBased || snapshot.summaryUnavailable ? "" : `<div class="dist-sort">
      <button type="button" data-action="dist-sort" aria-haspopup="menu" aria-expanded="false" aria-controls="dist-options">${filterIcon("sort")}
        <span class="dist-selection">${labels.map((text, i) => `<span aria-hidden="${i !== selected}">${esc(text)}</span>`).join("")}</span>${filterIcon("down")}</button>
      <div id="dist-options" role="menu" aria-label="${esc(title)}" hidden>${distKeys.map((key, i) =>
        `<button type="button" role="menuitemradio" data-action="dist-metric" data-value="${key}" tabindex="-1" aria-checked="${key === distributionSort}">${esc(labels[i])}${filterIcon("check")}</button>`).join("")}</div></div>`;
    setMarkup($(".nm-card-head"), `<div class="dist-intro"><h2>${esc(title)}</h2>
      <span class="sub">${context.filter(Boolean).map(esc).join(" · ")}</span></div>${sort}
      ${stageBased ? `<span class="sub nm-ranking-order">${esc(api.stageRankingLabel(true))}</span>` : ""}`);
  }

  function distColumns(content, header = false, row) {
    const selected = selectedMetric();
    const other = selected === "med" ? "max" : "med";
    return distKeys.map((key, index) => {
      const kind = (key === "n" ? " c-n" : "") + (selected === key ? " hi" : other === key ? " secondary" : "");
      const shortPercent = header && (key === "p10" || key === "p25") && /^(es|pt)-/.test(locale);
      const text = shortPercent ? "Top " + key.slice(1) + "%" : content[index];
      return header && !snapshot.stageBased && !snapshot.timeBased && !snapshot.summaryUnavailable
        ? `<button type="button" class="c-num${kind}" data-action="dist-metric" data-value="${key}" aria-pressed="${selected === key}">${filterIcon("descending")}${text}</button>`
        : `<span${row && !snapshot.stageBased && row[key] != null ? ' title="' + esc(distLabels()[index] + " · " + integer(row[key])) + '"' : ""} class="c-num${header ? "" : " mono"}${kind}">${text}</span>`;
    }).join("");
  }

  const deltaLabels = {
    ko: ["차이", "기준"], en: ["Gap", "Base"], zh: ["差距", "基準"], ja: ["差", "基準"],
    de: ["Diff.", "Basis"], fr: ["Écart", "Réf."], es: ["Dif.", "Base"], pt: ["Dif.", "Base"],
    ru: ["Разн.", "База"], th: ["ผลต่าง", "ฐาน"], vi: ["Chênh", "Mốc"],
  };

  function jobComparison(rows, key) {
    if (view !== "table" || snapshot.stageBased || snapshot.timeBased || snapshot.summaryUnavailable) return null;
    const reference = rows.find(row => row.job === selectedJob);
    const base = reference?.[key];
    if (!Number.isFinite(base) || base <= 0) return null;
    const [gap, anchor] = deltaLabels[locale.split("-")[0]] || deltaLabels.en;
    const caption = esc(reference.label + " · " + distLabels()[distKeys.indexOf(key)] + " " + integer(base));
    const difference = row => Number.isFinite(row[key]) ? row[key] - base : null;
    const largest = Math.max(...rows.map(row => Math.abs(difference(row) ?? 0)));
    const scale = Math.max(1, Math.ceil(10 * largest / base)) * 10;
    const axis = `<span class="delta-axis" title="${caption}">
      <span class="mono">−${scale}%</span><b>${esc(reference.label)}</b><span class="mono">+${scale}%</span>
      </span><span class="delta-label">${gap}</span>`;
    function plot(row) {
      const diff = difference(row);
      if (diff === null) return '<span class="c-plot">—</span>';
      const percent = 100 * diff / base;
      const magnitude = Math.abs(percent).toFixed(1);
      const sign = magnitude === "0.0" ? "" : percent > 0 ? "+" : "−";
      const tone = row === reference ? "base" : !sign ? "equal" : percent > 0 ? "higher" : "lower";
      const text = row === reference ? anchor : sign + magnitude + "%";
      const unit = key === "n" ? "" : snapshot.metric === "ndps" ? " nDPS" : " DPS";
      const amount = diff ? " · " + (diff > 0 ? "+" : "−") + integer(Math.abs(diff)) + unit : "";
      return `<span class="c-plot delta-${tone}" title="${caption} · ${text}${esc(amount)}">
        <span class="delta-track" aria-hidden="true"><i class="delta-fill" style="width:${Math.abs(percent) / scale * 50}%"></i></span>
        <span class="delta-value${row === reference ? "" : " mono"}">${text}</span></span>`;
    }
    const higher = rows.filter(row => difference(row) > 0).length;
    const lower = rows.filter(row => difference(row) < 0).length;
    const summary = locale === "ko"
      ? `<span class="delta-summary">${esc(reference.label)} 기준 · 높은 직업 ${higher}개, 낮은 직업 ${lower}개</span>` : "";
    return { axis, plot, reference, summary };
  }

  function renderDistribution(currentBoss) {
    const distribution = cpNoMatch === null ? snapshot.rows : [];
    const rows = distribution.filter(row => row.n > 0);
    const sort = selectedMetric();
    if (sort !== "p10") rows.sort((a, b) => b[sort] - a[sort]);
    const unranked = distribution.find(row => row.n === 0);
    const pendingJobs = cpNoMatch === null && snapshot.summaryUnavailable ? snapshot.rankingJobs || [] : [];
    const stageLabels = { ko: "단계", en: "Stage", "zh-TW": "階段", ja: "段階", th: "ด่าน", de: "Stufe", fr: "Palier", es: "Nivel", pt: "Estágio", ru: "Этап", vi: "Tầng" };
    const stageLabel = stageLabels[locale] || stageLabels[locale.split("-")[0]] || stageLabels.en;
    const metric = snapshot.metric === "ndps" ? "nDPS" : "DPS";
    const period = source("period-filter").selectedOptions[0]?.textContent;
    const total = rows.reduce((sum, row) => sum + row.n, 0);
    const count = total ? integer(total) + (locale === "ko" ? "명" : " " + label("캐릭터", "Characters")) : "";
    const comparison = jobComparison(rows, sort);
    const title = comparison && locale === "ko"
      ? comparison.reference.label + " 대비 " + (sort === "n" ? "캐릭터 수" : metric) + " 차이"
      : snapshot.stageBased ? words()[3] : locale === "ko" ? "직업별 " + metric + " 분포" : metric + " · " + words()[3];
    distributionHeader(title,
      [currentBoss, count, period], snapshot.stageBased);
    setMarkup($(".rank-top"), filterIcon("up") + esc($(".nm-card-head h2").textContent));
    const limit = snapshot.stageBased ? (snapshot.timeBased ? 10 : 24) : Math.max(1, ...rows.map(row => row.max || 0)) * 1.04;
    const peak = Math.max(1, ...rows.map(row => row[sort] || 0));
    const targetStep = snapshot.stageBased ? 2 : Math.max(limit / 5, limit > 400000 ? 100000 : 50000);
    const unit = 10 ** Math.floor(Math.log10(targetStep));
    const step = [1, 2, 2.5, 5, 10].map(size => size * unit).find(size => size >= targetStep);
    const ticks = Array.from({ length: Math.floor(limit / step) + 1 }, (_, index) => index * step);
    const x = number => ((Number(number) || 0) / limit * 100) + "%";
    const plot = (className, left, right) => `<i class="${className}" style="left:${x(left)}${right == null ? "" : ";width:calc(" + x(right) + " - " + x(left) + ")"}"></i>`;
    const value = (row, key) => snapshot.stageBased ? row.stageValues?.[key]?.stage || 0 : row[key];
    const number = (row, key) => {
      if (!snapshot.stageBased) return compact(row[key]);
      const stage = row.stageValues?.[key];
      if (!stage) return "—";
      const detail = snapshot.timeBased
        ? `<small title="${esc(api.stageDuration(stage.milliseconds))}">${compactDuration(stage.milliseconds)}</small>`
        : `<small>${compact(stage.dps)} DPS</small>`;
      return `<span>${esc(api.trialStageLabel(stage.stage))}</span>${detail}`;
    };
    const dist = $(".nm-dist");
    dist.className = "nm-dist view-" + view + (snapshot.stageBased ? " by-stage" : comparison ? " has-delta" : "");
    const coverage = snapshot.historyAvailableFrom;
    const coverageText = {
      ko: "보존된 실제 기록으로 집계했습니다. {date} 이전 일부 기록이 없어 이 기간 전체를 나타내지는 않습니다.",
      "zh-TW": "依已保留的實際紀錄統計。{date} 之前部分紀錄缺失，結果不代表此期間的完整資料。",
      en: "Based on preserved battle records. Some records before {date} are missing, so this is not the complete period.",
      ja: "保存済みの実際の記録から集計しています。{date} より前の一部記録がなく、期間全体の結果ではありません。",
      de: "Aus erhaltenen Kampfaufzeichnungen berechnet. Einige Aufzeichnungen vor {date} fehlen; der Zeitraum ist nicht vollständig.",
      fr: "Calculé à partir des combats conservés. Certains combats antérieurs au {date} manquent : la période est incomplète.",
      es: "Calculado con los combates conservados. Faltan algunos anteriores a {date}; el período está incompleto.",
      pt: "Calculado com os combates preservados. Faltam alguns registros anteriores a {date}; o período está incompleto.",
      ru: "Расчёт по сохранённым боям. Часть записей до {date} отсутствует; данные за период неполные.",
      th: "คำนวณจากบันทึกการต่อสู้ที่เก็บไว้ บางบันทึกก่อน {date} สูญหาย จึงไม่ใช่ข้อมูลครบทั้งช่วงเวลา",
      vi: "Tính từ các trận được lưu giữ. Thiếu một số bản ghi trước {date}, nên dữ liệu chưa đủ toàn bộ khoảng thời gian.",
    };
    const coverageNotice = coverage && Number.isFinite(Date.parse(coverage)) ? `<div class="nm-message" data-period-coverage role="status">${esc((coverageText[locale] || coverageText[locale.split("-")[0]] || coverageText.en).replace("{date}", new Date(coverage).toLocaleString(locale)))}</div>` : "";
    const periodNotice = snapshot.periodRange ? `<div class="nm-message mono" data-ranking-period-range>${esc(snapshot.periodRange)}</div>` : "";
    const noRecords = { ko: "기록 없음", en: "No records", "zh-TW": "尚無紀錄", ja: "記録なし", de: "Keine Einträge",
      fr: "Aucun résultat", es: "Sin registros", pt: "Sem registros", ru: "Нет записей", th: "ยังไม่มีบันทึก", vi: "Chưa có bản ghi" };
    const unrankedRow = unranked ? `<button type="button" class="dist-row${unranked.job === selectedJob ? " on" : ""}"
      data-action="job" data-value="${esc(unranked.job)}" aria-pressed="${unranked.job === selectedJob}" style="--tint:${hue(unranked.job)}">
      <span class="c-rank mono">—</span><span class="c-cls"><img src="${esc(unranked.icon)}" alt=""><b>${esc(unranked.label)}</b></span>
      <span class="c-plot axis-label" style="height:auto">${esc(noRecords[locale] || noRecords[locale.split("-")[0]] || noRecords.en)}</span>
      ${distColumns(distKeys.map(key => key === "n" ? integer(0) : "—"))}</button>` : "";
    const html = `${periodNotice}${coverageNotice}<div class="dist-head"><span class="c-rank">#</span><span class="c-cls">${esc(tr("job"))}</span><span class="c-plot">
      ${view === "chart" ? '<span class="axis">' + ticks.map(tick => `<span class="tick mono" style="left:${x(tick)}">${tick ? snapshot.stageBased ? esc(api.trialStageLabel(tick)) : compact(tick) : "0"}</span>`).join("") + '</span>' :
        comparison?.axis ?? '<span class="axis-label">' + esc(snapshot.stageBased ? stageLabel : distLabels()[distKeys.indexOf(sort)] + (locale === "ko" ? " 비교" : "")) + '</span>'}</span>
      ${distColumns(distLabels().map(esc), true)}</div>
      ${pendingJobs.length ? `<div class="nm-message" role="status">${esc(cpSummaryPending[locale] || cpSummaryPending[locale.split("-")[0]] || cpSummaryPending.en)}</div>` + pendingJobs.map(row =>
        `<button class="dist-row${row.job === selectedJob ? " on" : ""}" type="button" data-action="job" data-value="${esc(row.job)}"
          aria-pressed="${row.job === selectedJob}" style="--tint:${hue(row.job)}">
          <span class="c-rank mono">—</span><span class="c-cls"><img src="${esc(row.icon)}" alt=""><b>${esc(row.label)}</b></span>
          <span class="c-plot"></span>${distColumns(distKeys.map(() => "—"))}</button>`).join("") :
      rows.map((row, index) => `<button class="dist-row${row.job === selectedJob ? " on" : ""}" type="button" data-action="job" data-value="${esc(row.job)}"
        aria-pressed="${row.job === selectedJob}" style="--tint:${hue(row.job)};--d:${index * 35}ms">
        <span class="c-rank mono">${index + 1}</span><span class="c-cls"><img src="${esc(row.icon)}" alt=""><b>${esc(row.label)}</b></span>
        ${comparison ? comparison.plot(row) : `<span class="c-plot"><span>${ticks.map(tick => plot("grid", tick)).join("")}</span>${plot("range", value(row, "min"), value(row, "max"))}${plot("iqr", value(row, "med"), value(row, "p10"))}
          ${plot("p25", value(row, "p25"))}${plot("med", value(row, "med"))}${plot("mx", value(row, "max"))}<i class="tbar" style="width:${snapshot.stageBased ? value(row, "p10") / limit * 100 : (row[sort] || 0) / peak * 100}%"></i></span>`}
        ${distColumns(distKeys.map(key => key === "n" ? integer(row.n) : number(row, key)), false, row)}</button>`).join("") || notice()}
      ${unrankedRow}
      <div class="dist-legend">${[["range", label("최저 – 최고", "Lowest – highest")], ["iqr", label("중앙값 – 상위 10%", "Median – top 10%")],
        ["p25", tr("top25")], ["mx", tr("max")]].map(([key, text]) => `<span><i class="lg-${key}"></i>${esc(text)}</span>`).join("")}
        ${comparison?.summary ?? ""}
        <span class="lg-note" title="${esc(snapshot.service === "Global" ? "" : tr("sampleBasisDescription"))}">${esc(snapshot.retainedSample
          ? label("공개된 글로벌 상위 기록 기준", "Distribution of retained global top records")
          : snapshot.service === "Global" ? label("캐릭터별 최고 기록 기준", "Personal best per character")
            : label("캐릭터별 대표값 · 보스 DPS는 합산하지 않습니다", "One representative value per character · boss DPS is not added together"))}</span>${$(".nm-bosses .note").hidden || snapshot.boss ? "" : `<span class="board-notice">${esc($(".nm-bosses .note").textContent)}</span>`}</div>`;
    if (markup.get(dist) === html) return;
    markup.set(dist, html);
    const template = document.createElement("template");
    template.innerHTML = html;
    const currentRows = new Map([...dist.querySelectorAll(".dist-row")].map(row => [row.dataset.value, row]));
    const nextRows = [...template.content.querySelectorAll(".dist-row")];
    if (!currentRows.size || !nextRows.length || dist.querySelector(".nm-message") || template.content.querySelector(".nm-message")) {
      dist.replaceChildren(template.content);
      return;
    }
    if (periodNotice || dist.querySelector("[data-ranking-period-range]")) {
      dist.replaceChildren(template.content);
      return;
    }
    const currentHead = dist.firstElementChild;
    const nextHead = template.content.firstElementChild;
    if (!currentHead.isEqualNode(nextHead)) currentHead.replaceWith(nextHead);
    let previous = dist.firstElementChild;
    for (const next of nextRows) {
      const row = currentRows.get(next.dataset.value) || next;
      currentRows.delete(next.dataset.value);
      const cursor = previous.nextElementSibling;
      if (cursor !== row) {
        if (row.parentNode === dist && typeof dist.moveBefore === "function") dist.moveBefore(row, cursor);
        else dist.insertBefore(row, cursor);
      }
      previous = row;
      if (row === next || row.isEqualNode(next)) continue;
      for (const attr of next.attributes) row.setAttribute(attr.name, attr.value);
      for (const [index, cell] of [...row.children].entries()) {
        const nextCell = next.children[index];
        if (cell.isEqualNode(nextCell)) continue;
        if (comparison || !cell.classList.contains("c-plot") || !cell.firstElementChild || cell.children.length !== nextCell.children.length) {
          cell.replaceWith(nextCell.cloneNode(true));
          continue;
        }
        const grid = cell.firstElementChild;
        if (!grid.isEqualNode(nextCell.firstElementChild)) grid.replaceWith(nextCell.firstElementChild.cloneNode(true));
        for (let i = 1; i < cell.children.length; i++) cell.children[i].style.cssText = nextCell.children[i].style.cssText;
      }
    }
    for (const row of currentRows.values()) row.remove();
    const legend = template.content.lastElementChild;
    if (!dist.lastElementChild.isEqualNode(legend)) dist.lastElementChild.replaceWith(legend);
  }


  const leaderPortraits = new Map();
  let portraitHero, portraitHref;

  function stopLeaderPortrait(entry) {
    entry.controller?.abort();
    entry.controller = null;
    if (!entry.layer) entry.image?.removeAttribute?.("src");
  }

  function clearLeaderPortrait() {
    for (const entry of leaderPortraits.values()) {
      stopLeaderPortrait(entry);
      entry.layer?.remove();
    }
    leaderPortraits.clear();
    portraitHero = portraitHref = null;
  }

  function attachLeaderPortrait() {
    const entry = leaderPortraits.get(portraitHref);
    if (!entry || !portraitHero?.isConnected) return;
    if (entry.image) entry.image.fetchPriority = "high";
    if (entry.layer && entry.hero !== portraitHero) {
      portraitHero.prepend(entry.layer);
      entry.hero = portraitHero;
    }
  }

  async function loadLeaderPortrait(href, entry, signal) {
    const current = () => !signal.aborted && leaderPortraits.get(href) === entry &&
      surface === "ranking" && !host.hidden && !document.hidden;
    const src = await globalThis.NotMeterCharacter.rankingPortrait(href, {
      signal, current, prefetch: href !== portraitHref, selected: () => href === portraitHref,
    });
    if (!src || !current()) return;
    const image = new Image();
    entry.image = image;
    image.alt = "";
    image.decoding = "async";
    image.fetchPriority = href === portraitHref ? "high" : "low";
    image.referrerPolicy = "no-referrer";
    image.draggable = false;
    image.src = src;
    await image.decode();
    if (!current()) return;
    const layer = document.createElement("span");
    layer.className = "t20-portrait";
    layer.setAttribute("aria-hidden", "true");
    layer.append(image);
    entry.layer = layer;
    if (href === portraitHref) attachLeaderPortrait();
  }

  function pumpLeaderPortraits() {
    if (surface !== "ranking" || host.hidden || document.hidden) return;
    let pending = 0;
    for (const entry of leaderPortraits.values()) if (entry.controller) pending++;
    for (const href of new Set([portraitHref, ...leaderPortraits.keys()])) {
      if (pending >= 3 || (pending >= 2 && !leaderPortraits.get(portraitHref)?.controller && href !== portraitHref)) break;
      const entry = leaderPortraits.get(href);
      if (!entry || entry.layer || entry.controller || entry.failed) continue;
      entry.controller = new AbortController();
      const { signal } = entry.controller;
      pending++;
      loadLeaderPortrait(href, entry, signal).catch(() => {}).finally(() => {
        if (signal.aborted) return;
        entry.controller = null;
        entry.failed = !entry.layer;
        pumpLeaderPortraits();
      });
    }
  }

  function publicLeaderProfile(record) {
    return record?.profileHref && !record.nameHidden && record.name?.trim() && !/[*＊]/u.test(record.name) &&
      (!record.chapterNameStatus || record.chapterNameStatus === "public") ? record.profileHref : "";
  }

  function syncLeaderPortrait(panel, record) {
    if (surface !== "ranking" || cpNoMatch !== null) return clearLeaderPortrait();
    const hero = panel.querySelector(".t20-hero");
    const href = hero ? publicLeaderProfile(record) : "";
    const profiles = snapshot.scoreEligible && scoreOrder ? snapshot.scoreLeaderProfiles : snapshot.leaderProfiles;
    const wanted = new Set();
    if (href) wanted.add(href);
    for (const [job, profile] of Object.entries(profiles || {})) {
      if (job !== selectedJob && profile) wanted.add(profile);
    }
    if (portraitHero !== hero || portraitHref !== href) {
      const previous = leaderPortraits.get(portraitHref);
      previous?.layer?.remove();
      if (previous) previous.hero = null;
    }
    for (const [key, entry] of leaderPortraits) {
      if (wanted.has(key)) continue;
      stopLeaderPortrait(entry);
      leaderPortraits.delete(key);
    }
    for (const key of wanted) if (!leaderPortraits.has(key)) leaderPortraits.set(key, {});
    if (href && href !== portraitHref) leaderPortraits.get(href).failed = false;
    portraitHero = hero;
    portraitHref = href;
    attachLeaderPortrait();
    pumpLeaderPortraits();
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      for (const entry of leaderPortraits.values()) stopLeaderPortrait(entry);
    } else pumpLeaderPortraits();
  });

  const overviewLabels = {
    ko: "한눈에 보기", en: "Overview", zh: "總覽", ja: "一覧", de: "Übersicht", fr: "Aperçu",
    es: "Resumen", pt: "Visão geral", ru: "Обзор", th: "ภาพรวม", vi: "Tổng quan",
  };
  function rankStage(record) {
    return snapshot.stageBased && record.trialStage > 0 ? api.trialStageLabel(record.trialStage) : "";
  }

  const rankRegionCodes = { as: "AS", nae: "NAE", naw: "NAW", eu: "EU", la: "SA" };
  const rankServers = new Map();
  for (const world of globalThis.NotMeterGlobalFieldBossCatalog?.serviceRegions || []) {
    for (const server of world.servers) rankServers.set(server.id, { world, server });
  }
  function rankServer({ serverId, server: fullName }) {
    if (!serverId) return fullName;
    if (snapshot.service !== "Global") {
      if (locale === "ko") return fullName;
      return i18n.serverShortName?.(serverId, locale) ||
        globalThis.NotMeterServerName?.(serverId, locale === "zh-TW" ? locale : "en", true) || fullName;
    }
    const entry = rankServers.get(serverId);
    if (!entry) return fullName;
    const { world, server } = entry;
    const region = locale === "ko" ? world.names.ko : rankRegionCodes[world.key] || world.names.en;
    const label = server.shortNames?.[locale] || server.shortNames?.en || server.names[locale] || server.names.en;
    return region + " · " + label;
  }

  function rankDetails(record, stage, separator = " ") {
    const displayServer = rankServer(record);
    if (!snapshot.timeBased || !snapshot.stageBased) {
      return [stage, displayServer].filter(Boolean).map(esc).join(separator);
    }
    return [
      stage ? `<span class="t20-stage">${esc(stage)}</span>` : "",
      displayServer ? `<span class="t20-server" title="${esc(record.server)}">${esc(displayServer)}</span>` : "",
    ].filter(Boolean).join(" ");
  }

  function showRankOverview(panel, records, { job, badge, identity, bossName, cpTag, measure, metric }) {
    const list = panel.querySelector(".t20-list");
    const dialog = document.createElement("dialog");
    dialog.className = "t20-map";
    if (snapshot.service === "Global") dialog.classList.add("global");
    dialog.setAttribute("aria-labelledby", "t20-map-title");
    const bracket = `<span class="t20-cp">${cpIcon("CP")}${esc(cpLabel())}</span>`;
    const rows = records.map((record, i) => {
      const stage = rankStage(record);
      const server = rankServer(record);
      const boss = bossName(record);
      return `<div class="t20-map-row" data-pick="${i}">
        <button type="button" class="t20-map-jump" aria-labelledby="t20-name-${i} t20-meta-${i} t20-value-${i}"></button>
        ${badge(record)}${identity(record, "b", "", `t20-name-${i}`)}
        <small id="t20-meta-${i}">
          ${stage ? `<span class="t20-stage">${esc(stage)}</span>` : ""}
          ${server ? `<span class="t20-server" title="${esc(record.server)}">${esc(server)}</span>` : ""}
          ${cpTag(record)}
          ${boss ? `<span class="t20-boss" title="${esc(boss)}" style="--c:${bossColor(record.boss || snapshot.boss || 1)}"><i></i><span>${esc(briefBoss(boss))}</span></span>` : ""}
        </small>
        <strong id="t20-value-${i}" class="mono">${esc(measure(record))}</strong></div>`;
    });
    const half = Math.ceil(rows.length / 2);
    dialog.innerHTML = `<div class="t20-map-head"><h3 id="t20-map-title">${job?.icon ? `<img src="${esc(job.icon)}" alt="" width="24" height="24">` : ""}${esc(job?.label || words()[10])} TOP 20</h3><span>${esc(metric)}</span>${bracket}
      <button type="button" class="x" aria-label="${esc(words()[13])}" autofocus></button></div>
      <div class="t20-map-cols"><div>${rows.slice(0, half).join("")}</div><div>${rows.slice(half).join("")}</div></div>`;
    const links = document.createDocumentFragment();
    api.projectRankingProfileLinks(links, dialog);
    const profiles = [...links.children];
    dialog.querySelectorAll(".t20-identity slot").forEach((slot, index) => {
      slot.name = profiles[index].slot = "ranking-profile-map-" + index;
    });
    host.append(links);
    dialog.addEventListener("close", () => {
      for (const link of profiles) link.remove();
      dialog.remove();
    }, {once:true});
    dialog.addEventListener("click", event => {
      if (event.target.closest("a")) return;
      if (event.target === dialog || event.target.closest(".x")) return dialog.close();
      const pick = event.target.closest("[data-pick]");
      if (!pick) return;
      const row = list.children[Number(pick.dataset.pick)];
      dialog.close();
      list.scrollTop = list.scrollTop + row.getBoundingClientRect().top -
        list.getBoundingClientRect().top - (list.clientHeight - row.offsetHeight) / 2;
      row.querySelector(".t20-open").focus({preventScroll:true});
      const rect = row.getBoundingClientRect();
      if (rect.top < $(".hd").offsetHeight || rect.bottom > innerHeight - 64) row.scrollIntoView({block:"center"});
      if (pageMotion.matches) row.animate([{backgroundColor:"#73c8f039"},{backgroundColor:"transparent"}], {duration:1050});
    });
    panel.append(dialog);
    dialog.showModal();
  }

  function syncRankList(panel, changed, byScore) {
    const scope = [selection, selectedJob, onlyBoss, byScore, cpNoMatch].join("|");
    if (scope !== rankScope) {
      rankScope = scope;
      rankOffset = 0;
      if (!changed) panel.querySelector(".t20-list")?.scrollTo(0, 0);
    }
    if (!changed) return;
    rankObserver?.disconnect();
    const list = panel.querySelector(".t20-list");
    if (!list?.children.length) return;
    const rows = [...list.children];
    const range = panel.querySelector(".t20-range");
    const start = panel.querySelector(".t20-start");
    const total = rows.length;
    const unit = locale === "ko" ? "위" : "";
    const count = total + (locale === "ko" ? "명" : "");
    const separator = onlyBoss ? " · " : " / ";
    function update() {
      if (!list.isConnected || !list.clientHeight) return;
      const {top, bottom} = list.getBoundingClientRect();
      let first, last;
      for (const row of rows) {
        const rect = row.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        if (center < top) continue;
        if (center >= bottom) break;
        first ??= row.value;
        last = row.value;
      }
      const text = (first === last ? first : first + "–" + last) + unit + separator + count;
      if (first != null && range.textContent !== text) range.textContent = text;
      const scrollable = list.scrollHeight > list.clientHeight;
      if (list.hasAttribute("tabindex") !== scrollable) {
        if (scrollable) list.tabIndex = 0;
        else list.removeAttribute("tabindex");
      }
      rankOffset = Math.max(0, list.scrollTop);
      start.hidden = !scrollable || !rankOffset;
    }
    list.scrollTop = rankOffset;
    list.addEventListener("scroll", update, { passive: true });
    rankObserver = new ResizeObserver(update);
    rankObserver.observe(list);
    for (const row of rows) rankObserver.observe(row);
    update();
  }

  function renderTop20(bossOptions, dungeon, currentBoss) {
    const job = cpNoMatch === null ? snapshot.rows.find(row => row.job === selectedJob) ||
      snapshot.rankingJobs?.find(row => row.job === selectedJob) || snapshot.unadjustedJobs?.find(row => row.job === selectedJob) : null;
    const panel = $(".nm-top20");
    panel.style.setProperty("--tint", hue(job?.job));
    panel.style.setProperty("--crest-tint", crestTints[job?.job] || "var(--tint)");
    const byScore = snapshot.scoreEligible && scoreOrder;
    const labels = scoreLabels[locale] || scoreLabels[locale.split("-")[0]] || scoreLabels.en;
    const sourceRecords = byScore ? snapshot.scoreRecords : snapshot.records;
    const records = cpNoMatch === null && snapshot.job === selectedJob ? (sourceRecords || []).filter(Boolean) : [];
    const visible = onlyBoss ? records.filter(record => record.boss === onlyBoss) : records;
    const top = visible[0];
    const bosses = bossOptions.filter(boss => boss.index > 0);
    const merged = !byScore && snapshot.boss === 0 && bosses.length > 1;
    const period = source("period-filter").selectedOptions[0]?.textContent;
    const metric = snapshot.timeBased ? tr("duration") : snapshot.metric === "ndps" ? "nDPS" : "DPS";
    const counts = bosses.map(boss => ({ ...boss, count: records.filter(record => record.boss === boss.index).length }));
    const bossName = record => bosses.find(boss => boss.index === record.boss)?.name || record.bossName || "";
    const bossTag = record => !merged || !bossName(record) ? "" : `<span class="t20-boss" title="${esc(bossName(record))}" style="--c:${bossColor(record.boss)}"><i></i>${esc(briefBoss(bossName(record)))}</span>`;
    const cpTag = record => Number(record.cp) > 0
      ? `<span class="t20-cp" title="${esc(integer(record.cp))} CP">${cpIcon("CP")} ${esc(api.combatPower(record.cp))}</span>` : "";
    const meta = (record, duration) => [rankDetails(record, rankStage(record)), cpTag(record),
      duration ? filterIcon("time") + esc(duration) : ""].filter(Boolean).join(" ");
    const byTime = snapshot.timeBased && !byScore;
    const measure = record => byScore ? integer(record.rankScore) : byTime
      ? (Number.isFinite(record.duration) ? compactDuration(record.duration * 1000) : record.durationText)
      : compact(record.value);
    const orderControl = snapshot.scoreEligible ? seg("top20-order", byScore ? "score" : "damage", [
      ["damage", esc(labels[3].replace("DPS", metric))], ["score", esc(labels[0])]
    ]) : "";
    const profileTitle = tr("characterProfile");
    const privateNames = globalThis.NotMeterPrivateName;
    const identity = (record, tag, className = "", id = "") => `<span class="t20-identity">
      <${tag} class="${className}"${id ? ` id="${id}"` : ""}>${record.nameHidden ? privateNames.create(record, locale).outerHTML : esc(record.name)}</${tag}>${!record.nameHidden && record.profileHref
        ? `<a class="t20-profile" href="${esc(record.profileHref)}" title="${esc(profileTitle)}" aria-label="${esc(record.name + " " + profileTitle)}">${esc(profileTitle)}</a>` : ""}</span>`;
    const openRecord = record => `<button class="t20-open" type="button" data-action="${byScore ? "score-record" : "record"}" data-value="${sourceRecords.indexOf(record)}"${byTime ? ` title="${esc(record.durationText)}"` : ""}
      aria-label="${esc((record.nameHidden ? privateNames.label(locale, record) : record.name) + " · " + label("전투 상세", "Combat details"))}"></button>`;
    const details = [dungeon?.text, dungeon?.key === "global-sunken-temple-stages" ? globalThis.NotMeterGlobalRanking.t("stage" + snapshot.dungeon.slice(-1)) : dungeon?.key?.startsWith("arcanis-") ? tr(snapshot.dungeon.startsWith("arcanis-hard") ? "difficultyHard" : "difficultyNormal") : dungeon?.selectedDiff || dungeon?.diff, snapshot.stageBased ? api.stageRankingLabel(true) : ""].filter(Boolean).map(esc).join(" · ");
    const stats = !job?.n || snapshot.stageBased ? "" : `<div class="t20-stats">${distLabels().map((name, i) =>
      `<div><span>${esc(name)}</span><b>${i === 4 ? integer(job.n) : compact(job[distKeys[i]])}</b></div>`).join("")}</div>`;
    const heading = `<div class="t20-head">${job ? `<img src="${esc(job.icon)}" alt="">` : ""}<h3>${esc(job?.label || words()[10])}</h3>
      <span class="t20-eyebrow" title="${esc([period, byScore ? labels[1] : metric].filter(Boolean).join(" · "))}">TOP 20</span>${orderControl}</div>${stats}`;
    const context = `<div class="t20-ctx${merged && top ? " all" : ""}"><small>${details}</small>${merged && top
      ? `<div class="t20-mix"><span class="t20-mixbar">${counts.filter(boss => boss.count).map(boss => `<i style="flex:${boss.count};background:${bossColor(boss.index)}"></i>`).join("")}</span>
          <div class="t20-mixleg">${counts.map(boss => button("only-boss", boss.index, "<i></i>" + esc(briefBoss(boss.name)) + '<span>' + boss.count + (locale === "ko" ? "명" : "") + '</span>',
            onlyBoss === boss.index, `style="--c:${bossColor(boss.index)}" title="${esc(boss.name)}" ${boss.count ? "" : "disabled"}`)).join("")}</div></div>`
      : `<b>${esc(byScore && top ? bossName(top) || bosses.at(-1)?.name || currentBoss : currentBoss)}</b>
         ${snapshot.boss && bossOptions.some(boss => !boss.index) ? `<button class="t20-ctx-x" type="button" data-action="boss" data-value="0">${esc(label("전체 보스로", "Back to all bosses"))}</button>` : ""}`}</div>`;
    const scoreEmpty = cpNoMatch === null && byScore && ["class", "empty"].includes(snapshot.name);
    const rank = record => record.rank || records.indexOf(record) + 1;
    const badge = record => {
      const place = rank(record);
      if (!job?.icon) return `<span class="t20-score-rank mono">${place}</span>`;
      const tier = place <= 5 ? "gold" : place <= 10 ? "sky" : "purple";
      const diamond = tier === "gold" && snapshot.period === "Weekly";
      const effect = "./assets/ranker-previews/effect-";
      return `<span class="rk rk-${tier}${diamond ? " rk-diamond" : ""}">
        <img class="rk-job" src="${esc(job.icon)}" alt="" width="24" height="24">
        <picture class="rk-effect" aria-hidden="true">
          ${diamond ? `<source media="(prefers-reduced-motion: reduce)" srcset="${effect}diamond.png">` : ""}
          <img src="${effect}${diamond ? "diamond-animated" : tier}.png" alt="" width="144" height="144">
        </picture><span class="rk-n t20-score-rank mono">${place}</span></span>`;
    };
    const body = () => {
      if (!top) return context + (scoreEmpty ? `<div class="nm-message" role="status">${esc(labels[2])}</div>`
        : job && snapshot.name !== "empty" && snapshot.name !== "error"
          ? `<div class="nm-message" role="status">${esc(tr("loading"))}</div>` : notice());
      const listSize = Math.min(6, visible.length);
      const startLabel = rankStartLabels[locale.split("-")[0]] || rankStartLabels.en;
      const caption = bossName(top) || (byScore ? bosses.at(-1)?.name : "") || currentBoss;
      const map = panoramaMap(dungeon?.key || "");
      const scenery = map ? `<img class="t20-scenery" src="${esc(panoramaPath(map))}" alt="" draggable="false">` : "";
      const crest = job?.icon ? `<img class="t20-crest" src="${esc(job.icon)}" alt="" draggable="false">` : "";
      return `<div class="t20-hero">${scenery}${crest}${openRecord(top)}<div>
        <span class="t20-k">${filterIcon("crown")}${esc(locale === "ko" ? rank(top) + "위" : "#" + rank(top))}<i></i>${esc(caption)}</span>${identity(top, "span", "t20-name")}
        <span class="t20-meta">${meta(top, byTime ? "" : top.durationText)}</span></div>
        <span class="t20-big mono">${esc(byTime ? top.durationText : byScore ? measure(top) : integer(top.value))}<small>${esc(byScore || byTime ? "" : metric)}</small></span></div>
        ${context}<ol class="t20-list" aria-label="${esc(words()[10])}" style="--list-size:${listSize}"${byTime ? " data-timed" : ""}>${visible.map(record => `<li value="${esc(rank(record))}"><div class="t20-entry">${openRecord(record)}
          ${badge(record)}<span class="t20-who">${identity(record, "b")}<small>${meta(record)}</small></span>
          ${bossTag(record)}<span class="t20-dps mono"${byTime ? ` title="${esc(record.durationText)}"` : ""}>${esc(measure(record))}</span>${filterIcon("right")}</div></li>`).join("")}</ol>
        <div class="t20-foot">
          ${visible.length > listSize ? `<button type="button" class="t20-overview" aria-haspopup="dialog">${filterIcon("boards")}${esc(overviewLabels[locale.split("-")[0]] || overviewLabels.en)}</button>` : ""}
          <span class="t20-range"></span>
          <button type="button" class="t20-start" data-action="rank-start" hidden aria-label="${esc(startLabel)}" title="${esc(startLabel)}">${filterIcon("up")}<span>${esc(startLabel)}</span></button></div>`;
    };
    const changed = setMarkup(panel, heading + body());
    if (changed) {
      api.projectRankingProfileLinks(host, panel);
    }
    const overview = panel.querySelector(".t20-overview");
    if (overview) overview.onclick = () => showRankOverview(panel, visible, {
      job, badge, identity, bossName, cpTag, measure, metric: byScore ? labels[0] : metric,
    });
    syncRankList(panel, changed, byScore);
    syncLeaderPortrait(panel, top);
  }

  function renderRanking() {
    const active = root.activeElement;
    const focus = active?.dataset.action ? [active.dataset.action, active.dataset.value] : null;
    const cpFocused = active?.classList.contains("cp-input");
    const dungeons = dungeonOptions();
    const dungeon = dungeons.find(item => item.active);
    renderPanorama(dungeon, dungeons.indexOf(dungeon));
    const bossOptions = bosses();
    const currentBoss = bossOptions.find(item => item.active)?.name || tr("allBosses");
    renderFilters(dungeons, bossOptions, dungeon);
    const globalScope = snapshot.service === "Global" ? snapshot.locale : "";
    const switchingBoss = cpNoMatch === null && snapshot.name === "loading" && globalScope !== "" && renderedGlobalScope === globalScope;
    const main = $(".nm-main"), status = $(".nm-boss-switch-status");
    if (main.classList.toggle("is-switching-boss", switchingBoss)) {
      status.hidden = false;
      status.textContent = tr("loading");
    } else if (!status.hidden) {
      status.hidden = true;
      status.textContent = "";
    }
    for (const panel of [$(".nm-card"), $(".nm-top20")]) {
      panel.inert = switchingBoss;
      panel.setAttribute("aria-busy", String(switchingBoss));
    }
    if (switchingBoss) clearLeaderPortrait();
    else {
      renderDistribution(currentBoss);
      renderTop20(bossOptions, dungeon, currentBoss);
      renderedGlobalScope = snapshot.rows.some(row => row.n > 0) ? globalScope : "";
    }
    if (focus && !active.isConnected) {
      const [action, value] = focus;
      root.querySelectorAll("[data-action]").forEach(control => {
        if (control.dataset.action === action && control.dataset.value === value) control.focus({ preventScroll: true });
      });
    } else if (cpFocused && !active.isConnected) $(".cp-input").focus({ preventScroll: true });
  }

  async function selectCp(value) {
    if (cpPending || value == null) return;
    cpNoMatch = null;
    cpError = "";
    if (value === snapshot.cpValue) { renderRanking(); return; }
    cpPending = true;
    renderRanking();
    try {
      await api.selectCp(value);
      if (snapshot.cpValue !== value) cpError = source("custom-cp-result").textContent || tr("cacheUnavailable");
    } finally {
      cpPending = false;
      if (!host.hidden) renderRanking();
    }
  }

  function selectCpBracket(k) {
    const options = cpBrackets();
    if (cpPending || !Number.isFinite(k)) return;
    const exact = options.find(option => k * 1000 >= option.minCombatPower && k * 1000 < option.maxCombatPowerExclusive);
    if (exact) void selectCp(exact.value);
    else if (k * 1000 < (options[0]?.minCombatPower ?? Infinity) && snapshot.cpOptions.some(option => option.value === "preset:99")) void selectCp("preset:99");
    else {
      cpError = "";
      cpNoMatch = k * 1000;
      onlyBoss = 0;
      renderRanking();
    }
  }

  function applyCpInput(input) {
    const value = api.parseCombatPower(input.value, locale);
    if (!Number.isSafeInteger(value) || value <= 0) return;
    input.value = "";
    selectCpBracket(value / 1000);
  }

  function globalGuideCopy() {
    const copy = globalThis.NotMeterGlobalCpNotice?.copy;
    return (hasRankingScope() || surface === "statEfficiency") && rankingService() === "Global" && copy ? copy[locale] || copy.en : null;
  }

  const previewMotion = matchMedia("(prefers-reduced-motion: no-preference)");
  let rankerPreview, previewVisible = false;
  const previewObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target !== rankerPreview) continue;
      previewVisible = entry.isIntersecting;
      syncRankerPreview();
    }
  });
  function syncRankerPreview() {
    if (!rankerPreview) return;
    const animate = previewVisible && !document.hidden && previewMotion.matches &&
      (surface === "statEfficiency" || ["class", "empty", "error"].includes(snapshot?.name));
    const next = animate ? rankerPreview.dataset.motion : rankerPreview.dataset.still;
    if (rankerPreview.getAttribute("src") !== next) rankerPreview.setAttribute("src", next);
  }
  previewMotion.addEventListener("change", syncRankerPreview);
  document.addEventListener("visibilitychange", syncRankerPreview);

  const guideWords = {
    ko: {
      title: "랭커 마크 대상 던전",
      subtitle: "던전별로 인정되는 난이도와 보스를 확인하세요.",
      globalSubtitle: "난이도별로 집계하며, 1분 훈련용 허수아비도 포함합니다.",
      faq: "자주 묻는 질문",
      bosses: "대상 보스",
      record: "대상 기록",
      order: "순위 기준",
      weekly: "주간 순위 혜택",
      details: "판정 기준 전체 보기",
      criteria: "랭커 마크 판정 기준",
      missing: "내 기록이 보이지 않나요?",
      check: "집계 조건 4가지",
      domesticCP: "800K 이상",
      globalCP: "150K 이상 1000K 미만",
      brackets: "25K 단위 · 2M 이상 단일 구간",
      globalBrackets: "25K 단위",
      metric: "주간 DPS·nDPS 중 높은 순위",
      globalMetric: "주간 DPS 순위",
      gold: "금색 다이아몬드",
      animated: "움직이는 테두리 · 닉네임 효과",
      blue: "하늘색 테두리",
      purple: "보라색 테두리",
      fixed: "고정 테두리",
      benefits: "순위별 혜택",
      snow: "델트라스는 2페이즈 기록만 인정합니다.",
      party: "파티와 1인 기록은 따로 집계합니다. 보통 난이도는 혜택에서 제외합니다.",
      solo: "1인 기록끼리 비교합니다. 보통 난이도는 혜택에서 제외합니다.",
      canyon: "3단계에서 처치한 보스별 기록을 비교합니다.",
      nightmare: "더 높은 단계를 우선하고, 단계가 같으면 처치 시간이 짧을수록 앞섭니다.",
      trial: "더 높은 단계를 우선하고, 단계가 같으면 DPS가 높은 기록이 앞섭니다.",
      globalBoss: "보스와 난이도별로 같은 직업·CP 구간에서 캐릭터별 최고 DPS를 비교합니다.",
    },
    en: {
      title: "Dungeons with rank markers",
      subtitle: "Check which bosses and difficulties count in each dungeon.",
      globalSubtitle: "Rankings are separate by difficulty and include the 1-minute Training Scarecrow.",
      faq: "FAQ",
      bosses: "Eligible bosses",
      record: "Eligible record",
      order: "Ranked by",
      weekly: "Weekly rank rewards",
      details: "View all rules",
      criteria: "Rank marker eligibility",
      missing: "Missing a record?",
      check: "4 eligibility checks",
      domesticCP: "800K+",
      globalCP: "150K to under 1000K",
      brackets: "25K brackets · One bracket at 2M+",
      globalBrackets: "25K brackets",
      metric: "Better weekly DPS or nDPS rank",
      globalMetric: "Weekly DPS rank",
      gold: "Gold diamond",
      animated: "Animated frame · Nickname effects",
      blue: "Sky-blue frame",
      purple: "Purple frame",
      fixed: "Static frame",
      benefits: "Rewards by rank",
      snow: "Only phase 2 counts for the final boss.",
      party: "Party and solo runs are ranked separately. Normal difficulty gives no rewards.",
      solo: "Only solo runs are compared. Normal difficulty gives no rewards.",
      canyon: "Stage 3 clears are ranked separately for each boss.",
      nightmare: "Higher stages rank first. On the same stage, the fastest clear wins.",
      trial: "Higher stages rank first. On the same stage, higher DPS wins.",
      globalBoss: "For each boss and difficulty, we compare each character’s best DPS within the same class and CP bracket.",
    },
    "zh-TW": {
      title: "可獲得排名標記的副本",
      subtitle: "查看各副本採計的難度與首領。",
      globalSubtitle: "依難度分開統計，也包含 1 分鐘訓練用稻草人。",
      faq: "FAQ",
      bosses: "採計首領",
      record: "採計紀錄",
      order: "排名依據",
      weekly: "每週排名獎勵",
      details: "查看完整規則",
      criteria: "排名標記判定規則",
      missing: "找不到自己的紀錄嗎？",
      check: "4 項統計條件",
      domesticCP: "800K 以上",
      globalCP: "150K 以上、未滿 1000K",
      brackets: "每 25K 一區間 · 2M 以上合併",
      globalBrackets: "每 25K 一區間",
      metric: "每週 DPS、nDPS 取較高名次",
      globalMetric: "每週 DPS 排名",
      gold: "金色菱形",
      animated: "動態外框 · 暱稱特效",
      blue: "天藍色外框",
      purple: "紫色外框",
      fixed: "靜態外框",
      benefits: "各名次獎勵",
      snow: "德爾特拉斯僅採計第 2 階段的紀錄。",
      party: "組隊與單人紀錄分開統計。普通難度不發放獎勵。",
      solo: "僅比較單人紀錄。普通難度不發放獎勵。",
      canyon: "依第 3 階段擊敗的首領分別比較紀錄。",
      nightmare: "階段越高，排名越前。同階段以討伐時間較短者優先。",
      trial: "階段越高，排名越前。同階段以 DPS 較高者優先。",
      globalBoss: "依首領與難度分組，比較相同職業、相同 CP 區間內各角色的最高 DPS。",
    },
    "ja-JP": {
      title: "ランカーマーク対象ダンジョン",
      subtitle: "ダンジョンごとに対象の難易度とボスを確認できます。",
      globalSubtitle: "難易度別に集計します。訓練用カカシ（1分）も対象です。",
      faq: "FAQ",
      bosses: "対象ボス",
      record: "対象記録",
      order: "順位の基準",
      weekly: "週間ランキング特典",
      details: "判定基準をすべて見る",
      criteria: "ランカーマークの判定基準",
      missing: "記録が見つかりませんか？",
      check: "4つの集計条件",
      domesticCP: "800K以上",
      globalCP: "150K以上1000K未満",
      brackets: "25K刻み · 2M以上は同一区分",
      globalBrackets: "25K刻み",
      metric: "週間DPS・nDPSのうち高い順位",
      globalMetric: "週間DPS順位",
      gold: "金色のダイヤ",
      animated: "動くフレーム · ニックネーム効果",
      blue: "水色のフレーム",
      purple: "紫色のフレーム",
      fixed: "静止フレーム",
      benefits: "順位別の特典",
      snow: "最終ボスは第2フェーズの記録のみが対象です。",
      party: "パーティーとソロの記録は別々に集計します。難易度「普通」は特典の対象外です。",
      solo: "ソロの記録のみを比較します。難易度「普通」は特典の対象外です。",
      canyon: "第3段階で討伐したボスごとに記録を比較します。",
      nightmare: "段階が高い順に並び、同じ段階では討伐時間が短いほど上位になります。",
      trial: "段階が高い順に並び、同じ段階ではDPSが高いほど上位になります。",
      globalBoss: "ボスと難易度ごとに、同じクラス・CP帯の各キャラクターの最高DPSを比較します。",
    },
    "de-DE": {
      title: "Dungeons mit Rangabzeichen",
      subtitle: "Prüfe, welche Bosse und Schwierigkeitsgrade je Dungeon zählen.",
      globalSubtitle: "Die Wertung erfolgt je Schwierigkeitsgrad. Auch die Trainingspuppe (1 Min.) zählt.",
      faq: "FAQ",
      bosses: "Gewertete Bosse",
      record: "Gewerteter Kampf",
      order: "Rangkriterium",
      weekly: "Wochenbelohnungen",
      details: "Alle Regeln anzeigen",
      criteria: "Regeln für Rangabzeichen",
      missing: "Dein Eintrag fehlt?",
      check: "4 Voraussetzungen",
      domesticCP: "Ab 800K",
      globalCP: "150K bis unter 1000K",
      brackets: "25K-Schritte · Eine Gruppe ab 2M",
      globalBrackets: "25K-Schritte",
      metric: "Besserer Wochenrang aus DPS und nDPS",
      globalMetric: "DPS-Wochenrang",
      gold: "Goldene Raute",
      animated: "Animierter Rahmen · Namenseffekte",
      blue: "Hellblauer Rahmen",
      purple: "Violetter Rahmen",
      fixed: "Statischer Rahmen",
      benefits: "Belohnungen nach Rang",
      snow: "Beim letzten Boss zählt nur die zweite Phase.",
      party: "Gruppen- und Sololäufe werden getrennt gewertet. Auf „Mittel“ gibt es keine Belohnungen.",
      solo: "Nur Sololäufe werden verglichen. Auf „Mittel“ gibt es keine Belohnungen.",
      canyon: "Auf Stufe 3 wird jeder besiegte Boss einzeln gewertet.",
      nightmare: "Die höhere Stufe zählt zuerst. Bei gleicher Stufe gewinnt die kürzere Kampfzeit.",
      trial: "Die höhere Stufe zählt zuerst. Bei gleicher Stufe gewinnt der höhere DPS-Wert.",
      globalBoss: "Pro Boss und Schwierigkeit zählt der beste DPS-Wert jedes Charakters derselben Klasse und CP-Gruppe.",
    },
    "fr-FR": {
      title: "Donjons avec insigne de rang",
      subtitle: "Consultez les boss et les difficultés retenus pour chaque donjon.",
      globalSubtitle: "Le classement distingue les difficultés et inclut le mannequin d’entraînement (1 min).",
      faq: "FAQ",
      bosses: "Boss retenus",
      record: "Résultat retenu",
      order: "Classement",
      weekly: "Récompenses hebdomadaires",
      details: "Voir toutes les règles",
      criteria: "Attribution des insignes",
      missing: "Un résultat manque ?",
      check: "4 conditions à vérifier",
      domesticCP: "Dès 800K",
      globalCP: "De 150K à moins de 1000K",
      brackets: "Par 25K · Tranche unique dès 2M",
      globalBrackets: "Par 25K",
      metric: "Meilleur rang hebdo entre DPS et nDPS",
      globalMetric: "Rang DPS hebdomadaire",
      gold: "Losange doré",
      animated: "Cadre animé · Effets de pseudo",
      blue: "Cadre bleu ciel",
      purple: "Cadre violet",
      fixed: "Cadre fixe",
      benefits: "Récompenses par rang",
      snow: "Seule la phase 2 du dernier boss compte.",
      party: "Les groupes et les joueurs solo sont classés séparément. Le mode Normal ne donne aucune récompense.",
      solo: "Seuls les résultats en solo sont comparés. Le mode Normal ne donne aucune récompense.",
      canyon: "Les résultats du niveau 3 sont comparés par boss vaincu.",
      nightmare: "Le niveau le plus élevé passe en premier. À niveau égal, le temps le plus court l’emporte.",
      trial: "Le niveau le plus élevé passe en premier. À niveau égal, le meilleur DPS l’emporte.",
      globalBoss: "Pour chaque boss et difficulté, on compare le meilleur DPS de chaque personnage de même classe et de même tranche de CP.",
    },
    "es-ES": {
      title: "Mazmorras con insignia de rango",
      subtitle: "Consulta qué jefes y dificultades cuentan en cada mazmorra.",
      globalSubtitle: "Hay una clasificación por dificultad. También cuenta el muñeco de entrenamiento (1 min).",
      faq: "FAQ",
      bosses: "Jefes válidos",
      record: "Registro válido",
      order: "Criterio",
      weekly: "Premios semanales",
      details: "Ver todas las reglas",
      criteria: "Requisitos de la insignia",
      missing: "¿Falta tu registro?",
      check: "4 requisitos",
      domesticCP: "Desde 800K",
      globalCP: "De 150K a menos de 1000K",
      brackets: "Tramos de 25K · Uno solo desde 2M",
      globalBrackets: "Tramos de 25K",
      metric: "Mejor puesto semanal entre DPS y nDPS",
      globalMetric: "Puesto semanal de DPS",
      gold: "Rombo dorado",
      animated: "Marco animado · Efectos de nombre",
      blue: "Marco celeste",
      purple: "Marco morado",
      fixed: "Marco fijo",
      benefits: "Premios por puesto",
      snow: "Solo cuenta la segunda fase del jefe final.",
      party: "Las partidas en grupo e individuales se clasifican por separado. La dificultad Normal no da premios.",
      solo: "Solo se comparan partidas individuales. La dificultad Normal no da premios.",
      canyon: "Se comparan los registros de la fase 3 por cada jefe derrotado.",
      nightmare: "Prima la fase más alta. En la misma fase, gana el menor tiempo de combate.",
      trial: "Prima la fase más alta. En la misma fase, gana el DPS más alto.",
      globalBoss: "Por jefe y dificultad, se compara el mejor DPS de cada personaje de la misma clase y tramo de CP.",
    },
    "pt-BR": {
      title: "Masmorras com insígnia de ranking",
      subtitle: "Confira quais chefes e dificuldades contam em cada masmorra.",
      globalSubtitle: "O ranking separa as dificuldades e inclui o Espantalho de Treinamento (1 min).",
      faq: "FAQ",
      bosses: "Chefes válidos",
      record: "Registro válido",
      order: "Critério",
      weekly: "Prêmios semanais",
      details: "Ver todas as regras",
      criteria: "Regras da insígnia",
      missing: "Seu registro não aparece?",
      check: "4 requisitos",
      domesticCP: "A partir de 800K",
      globalCP: "De 150K a menos de 1000K",
      brackets: "Faixas de 25K · Faixa única a partir de 2M",
      globalBrackets: "Faixas de 25K",
      metric: "Melhor posição semanal entre DPS e nDPS",
      globalMetric: "Posição semanal de DPS",
      gold: "Losango dourado",
      animated: "Moldura animada · Efeitos de apelido",
      blue: "Moldura azul-clara",
      purple: "Moldura roxa",
      fixed: "Moldura fixa",
      benefits: "Prêmios por posição",
      snow: "Só a segunda fase do chefe final conta.",
      party: "Grupos e jogadores solo têm rankings separados. A dificuldade Médio não dá prêmios.",
      solo: "Só comparamos registros solo. A dificuldade Médio não dá prêmios.",
      canyon: "Os registros da etapa 3 são comparados por chefe derrotado.",
      nightmare: "A etapa mais alta vem primeiro. Na mesma etapa, vence o menor tempo de combate.",
      trial: "A etapa mais alta vem primeiro. Na mesma etapa, vence o maior DPS.",
      globalBoss: "Para cada chefe e dificuldade, comparamos o melhor DPS de cada personagem da mesma classe e faixa de CP.",
    },
    vi: {
      title: "Phó bản có huy hiệu xếp hạng",
      subtitle: "Xem độ khó và boss được tính trong từng phó bản.",
      globalSubtitle: "Xếp hạng riêng theo độ khó, bao gồm cả thử thách 1 phút với hình nộm luyện tập.",
      faq: "FAQ",
      bosses: "Boss được tính",
      record: "Thành tích hợp lệ",
      order: "Tiêu chí xếp hạng",
      weekly: "Thưởng xếp hạng tuần",
      details: "Xem toàn bộ quy tắc",
      criteria: "Điều kiện nhận huy hiệu",
      missing: "Không thấy thành tích của bạn?",
      check: "4 điều kiện cần kiểm tra",
      domesticCP: "Từ 800K",
      globalCP: "Từ 150K đến dưới 1000K",
      brackets: "Mỗi nhóm 25K · Từ 2M tính chung",
      globalBrackets: "Mỗi nhóm 25K",
      metric: "Hạng tuần cao hơn giữa DPS và nDPS",
      globalMetric: "Hạng DPS tuần",
      gold: "Hình thoi vàng",
      animated: "Khung động · Hiệu ứng biệt danh",
      blue: "Khung xanh da trời",
      purple: "Khung tím",
      fixed: "Khung tĩnh",
      benefits: "Thưởng theo hạng",
      snow: "Chỉ tính giai đoạn 2 của boss cuối.",
      party: "Xếp hạng tổ đội và cá nhân riêng. Độ khó thường không có thưởng.",
      solo: "Chỉ so sánh thành tích cá nhân khi chơi một mình. Độ khó thường không có thưởng.",
      canyon: "So sánh thành tích theo từng boss đã hạ ở tầng 3.",
      nightmare: "Ưu tiên tầng cao hơn. Cùng tầng thì ai hạ boss nhanh hơn sẽ xếp trên.",
      trial: "Ưu tiên tầng cao hơn. Cùng tầng thì ai có DPS cao hơn sẽ xếp trên.",
      globalBoss: "Với từng boss và độ khó, so sánh DPS cao nhất của mỗi nhân vật cùng lớp và nhóm CP.",
    },
    "ru-RU": {
      title: "Подземелья со знаком рейтинга",
      subtitle: "Проверьте, какие боссы и уровни сложности учитываются в каждом подземелье.",
      globalSubtitle: "Для каждой сложности свой рейтинг. Бой с тренировочным чучелом (1 мин) тоже учитывается.",
      faq: "FAQ",
      bosses: "Боссы",
      record: "Результат",
      order: "Критерий",
      weekly: "Награды за неделю",
      details: "Все правила",
      criteria: "Условия получения знака",
      missing: "Нет вашего результата?",
      check: "4 условия зачёта",
      domesticCP: "От 800K",
      globalCP: "От 150K до 1000K, не включая 1000K",
      brackets: "Шаг 25K · От 2M одна группа",
      globalBrackets: "Шаг 25K",
      metric: "Лучшее место недели по DPS или nDPS",
      globalMetric: "Место за неделю по DPS",
      gold: "Золотой ромб",
      animated: "Анимированная рамка · Эффекты имени",
      blue: "Голубая рамка",
      purple: "Фиолетовая рамка",
      fixed: "Статичная рамка",
      benefits: "Награды по местам",
      snow: "У последнего босса учитывается только вторая фаза.",
      party: "Групповые и одиночные бои учитываются отдельно. На средней сложности наград нет.",
      solo: "Учитываются только одиночные бои. На средней сложности наград нет.",
      canyon: "На этапе 3 результаты сравниваются отдельно по каждому побеждённому боссу.",
      nightmare: "Сначала учитывается самый высокий этап. На одном этапе побеждает тот, кто быстрее убил босса.",
      trial: "Сначала учитывается самый высокий этап. На одном этапе побеждает тот, у кого выше DPS.",
      globalBoss: "Для каждого босса и уровня сложности сравнивается лучший DPS каждого персонажа одного класса и диапазона CP.",
    },
  };

  let guide, guideJob = "검성";

  function guideDungeons(global, text) {
    if (!global) {
      const details = {
        "sorrow-snowfield-hard": ["sorrow-snowfield", tr("difficultyHard"), text.snow],
        "arcanis-hard": ["arcanis-party", tr("difficultyHard"), text.party],
        "arcanis-hard-solo": ["arcanis-solo", tr("difficultyHard"), text.solo],
        "frostwind-canyon-3": ["frostwind-canyon-3", api.trialStageLabel(3), text.canyon],
        "nightmare-armael-10": ["nightmare-armael-10", api.trialStageLabel("1–10"), text.nightmare],
        "fire-temple-trial": ["fire-temple-stages", api.fireTempleRankingLabel(), text.trial],
      };
      return api.domesticRankerDungeons().map(entry => {
        const [key, level, detail] = details[entry.key] || [entry.key, "", ""];
        const name = key === "nightmare-armael-10" ? tr("rankerDungeonNightmareTitle")
          : entry.name.replace(/\s*[（(][^）)]+[）)]$/, "");
        return { name, level, detail, map: panoramaMap(key), bosses: entry.bossList, order: entry.order || text.metric };
      });
    }
    const ranking = globalThis.NotMeterGlobalRanking;
    const { catalog } = ranking;
    const groups = new Map();
    for (const dungeon of catalog.dungeons) {
      if (dungeon.available === false) continue;
      const key = api.rankerDungeonGroup(dungeon.key);
      const time = dungeon.kind === "nightmare10";
      const dummy = dungeon.kind === "dummy60";
      const level = time ? tr("rankerDungeonNightmareTitle") + " " + api.trialStageLabel("1–10")
        : key === "global-sunken-temple-stages" ? api.trialStageLabel("1–3")
        : dungeon.kind === "raidNormal" ? ranking.label(catalog.raidDifficultyNames.normal)
        : dungeon.kind === "raidHard" ? ranking.label(catalog.raidDifficultyNames.hard)
        : dungeon.kind === "expeditionNormal" ? ranking.label(catalog.normalDifficultyNames)
        : dungeon.kind === "expeditionHard" ? ranking.label(catalog.hardDifficultyNames) : ranking.t(dungeon.kind);
      const group = groups.get(key);
      if (group) {
        if (group.level !== level) group.level += " · " + level;
        continue;
      }
      groups.set(key, {
        name: ranking.label(dungeon.names), level, map: panoramaMap(key), dummy,
        bosses: dungeon.bosses.map(boss => ranking.label(boss.names)),
        order: time ? api.stageRankingLabel(true, dungeon.key) : text.globalMetric,
        detail: time ? text.nightmare : dummy ? global.dummy : text.globalBoss,
      });
    }
    return [...groups.values()];
  }

  function guideArt(dungeon) {
    return dungeon.map ? `<img src="${panoramaPath(dungeon.map)}" alt="" loading="lazy" decoding="async">` : "";
  }

  function guideProfile(dungeon) {
    const { text } = guide;
    return `<div class="panorama ${esc(dungeon.map)}">${guideArt(dungeon)}
        <div><div class="eyeline">${filterIcon("pin")}${esc(dungeon.level)}</div><h2>${esc(dungeon.name)}</h2></div>
      </div><div class="dBody"><h3>${esc(dungeon.dummy ? text.record : text.bosses)}</h3>
        <div class="bosslist">${dungeon.bosses.map((boss, i) => `<div><em class="mono">${String(i + 1).padStart(2, "0")}</em><b>${esc(boss)}</b></div>`).join("")}</div>
        <div class="order"><span>${filterIcon(dungeon.map === "BossChallenge" ? "time" : "chart")}${esc(text.order)}</span><strong>${esc(dungeon.order)}</strong></div>
        <p>${esc(dungeon.detail)}</p></div>`;
  }

  function guideMark(tier, large = false) {
    const diamond = tier.color === "gold";
    const effect = "./assets/ranker-previews/effect-" + (diamond ? "diamond" : tier.color);
    const motion = diamond && !large ? `data-still="${effect}.png" data-motion="${effect}-animated.png"` : "";
    return `<span class="rk rk-${tier.color}${diamond ? " rk-diamond" : ""}" aria-hidden="true">
      <img class="rk-job" src="./assets/jobs/${esc(guideJob)}.png" alt="" width="32" height="32" loading="lazy">
      <picture class="rk-effect">${diamond && large ? `<source media="(prefers-reduced-motion: no-preference)" srcset="${effect}-animated.png">` : ""}
        <img src="${effect}.png" ${motion} alt="" width="144" height="144" loading="lazy">
      </picture><span class="rk-n mono">${tier.rank}</span></span>`;
  }

  function guideJobLabel(job) {
    const { jobNames } = globalThis.NotMeterGlobalRanking.catalog;
    return jobNames[locale]?.[job] || jobNames.en[job] || job;
  }

  function guideDialog(view) {
    const { text, global, faqs, rules, tiers, ruleLine } = guide;
    const dialog = $(".guide-dialog");
    const tier = tiers.find(item => item.color === view);
    let title, body;
    if (view === "faq") {
      title = text.faq;
      body = faqs.map(([question, answer], i) => `<div class="fq${i === 0 ? " open" : ""}">
        <button type="button" data-action="faq" aria-expanded="${i === 0}"><span>${esc(question)}</span><span class="el-plus sm"></span></button>
        <div class="fq-a"><div><p>${esc(answer)}</p></div></div></div>`).join("");
    } else if (view === "records") {
      title = text.missing;
      body = `<ol class="record">${rules.map(([, heading, explanation], i) => `<li class="el-card"><b>${i + 1}</b>
        <div><h4>${esc(heading)}</h4><p>${esc(explanation)}</p></div></li>`).join("")}</ol>
        <p class="el-foot">${esc(global ? global.items[7][1] : tr("rankingEntryRankerDisplay"))}</p>`;
    } else {
      title = tier ? text.benefits : text.criteria;
      body = tier ? `<div class="tierHead ${tier.color}">${guideMark(tier, true)}
          <div><strong><span class="guide-job-name">${esc(guideJobLabel(guideJob))}</span> · ${esc(tier.range)}</strong>
          <h2>${esc(tier.title)}</h2></div></div><p>${esc(global ? tier.extra : tr("rankerPreview" + tier.copy + "Body"))}</p>
        <div class="jobs">${globalThis.NotMeterGlobalRanking.catalog.jobs.map(job => `<button type="button"
          data-action="guide-job" data-value="${esc(job)}" aria-pressed="${job === guideJob}" title="${esc(guideJobLabel(job))}">
          <img src="./assets/jobs/${esc(job)}.png" alt="${esc(guideJobLabel(job))}"></button>`).join("")}</div>` : "";
      const introduction = global ? global.guideIntro : locale === "ko"
        ? "대상 보스별로 같은 직업과 현재 CP 구간에서 이번 주 순위를 확인하세요. 전체 기간·전체 CP·전체 보스 순번은 혜택에서 제외합니다. 유효한 쿠폰 혜택은 별도로 유지됩니다."
        : tr("rankerDungeonGuideMarkerBody");
      body += `<div class="detailsRules g-intro">${ruleLine}<p>${esc(introduction)}</p>
        <p>${esc(global ? global.dummy : tr("rankerDungeonGuideDummy"))}</p>
        <p>${esc(global ? global.effectUse : locale === "ko"
          ? "기록이 홈페이지에 올라오고 미터기가 자격을 확인하면 사용할 수 있습니다. 미터기 환경설정에서 ‘랭커 표시’를 켜고, 사용 가능한 닉네임 효과를 선택해 저장하세요."
          : tr("rankerDungeonGuideUseBody"))}</p><p>${esc(tr("rankingEntrySpread"))}</p></div>`;
    }
    dialog.innerHTML = `<div class="sheet"><div class="sheetHead"><h2 id="guide-title">${esc(title)}</h2>
      <button type="button" data-action="guide-close" aria-label="${esc(words()[13])}" autofocus>${filterIcon("close")}</button></div>
      <div class="sheetMain">${body}</div></div>`;
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function renderHelp() {
    if (standalone) return;
    const inactive = surface === "ranking" && (snapshot?.archived || snapshot?.paused);
    $(".help").hidden = Boolean(inactive);
    if (inactive) {
      previewObserver.disconnect();
      previewVisible = false;
      rankerPreview = null;
      $(".help").replaceChildren();
      return;
    }
    const global = globalGuideCopy();
    const faqKeys = ["Use", "Save", "Others", "Retention"];
    const domesticFaqs = faqKeys.map(key => [tr("rankerDungeonGuide" + key + "Title"), tr("rankerDungeonGuide" + key + "Body")]);
    domesticFaqs.push([tr("rankerPreviewCombinedTitle"), tr("rankerPreviewCombinedBody")],
      [label("CP가 올라 구간이 바뀌면?", "What if my CP bracket changes?"), label("현재 CP 구간에서 자격을 다시 판정합니다. 기록은 원래 구간에 남습니다.", "Eligibility is checked in your current CP bracket. Records stay in their original bracket.")]);
    const faqs = global ? [...global.faq, [global.effectTitle, global.effectUse], [global.dummyTitle, global.dummy]] : domesticFaqs;
    const spreadRule = ["200K", tr("rankingEntrySpreadTitle"), tr(global ? "rankingEntryCalculationGlobal" : "rankingEntryCalculation")];
    const rules = global ? [
      ["150K–<1000K", ...global.items[0]],
      ["DPS", ...global.items[2]],
      ["TOP 20", ...global.items[3]],
      spreadRule,
    ] : [
      spreadRule,
      ["PvE", label("처치 확인", "Confirmed kill"), tr("rankingEntryNote")],
      [":00 :30", label("집계 주기", "Aggregation schedule"), label("통계 집계는 매시 정각과 30분에 시작합니다.", "Aggregation starts on the hour and half hour.")],
      ["TOP 20", label("상세 보관", "Combat details"), label("상위 기록의 전투 상세를 확인할 수 있습니다.", "Combat details are available for published top records.")],
    ];
    const text = guideWords[locale] || guideWords.en;
    const metric = global ? text.globalMetric : text.metric;
    const ruleLine = `<p class="rulesline"><span>${cpIcon("CP")}${esc(global ? text.globalCP : text.domesticCP)}</span>
      <span>${esc(global ? text.globalBrackets : text.brackets)}</span><span>${esc(metric)}</span></p>`;
    const tiers = [
      { color: "gold", rank: 5, copy: "Alltime", range: "1–5", title: text.gold, extra: text.animated },
      { color: "sky", rank: 10, copy: "Ten", range: "6–10", title: text.blue, extra: text.fixed },
      { color: "purple", rank: 20, copy: "Twenty", range: "11–20", title: text.purple, extra: text.fixed },
    ];
    for (const tier of tiers) if (locale === "ko") tier.range += "위";
    const dungeons = guideDungeons(global, text);
    const current = guide?.global === global && dungeons[guide.index] ? guide.index : 0;
    guide = { global, text, faqs, rules, tiers, ruleLine, dungeons, index: current };
    const note = locale === "ko"
      ? "1분 훈련용 허수아비는 주간 TOP 5 닉네임 효과만 적용합니다. 실시간 마크와 전투 후 순위·상위 % 배지는 표시하지 않습니다."
      : tr("rankerDungeonGuideDummy");
    $(".help").innerHTML = `<section class="nm-guide" aria-labelledby="guide-heading">
      <div class="head"><div><h2 id="guide-heading">${esc(text.title)}</h2><p>${esc(global ? text.globalSubtitle : text.subtitle)}</p></div>
        <button class="outline" type="button" data-action="guide-open" data-value="faq" aria-haspopup="dialog">${filterIcon("question")}${esc(text.faq)}</button>
      </div>
      <div class="box atlas"><div class="dIndex">${dungeons.map((dungeon, index) => `<button type="button"
        data-action="guide-dungeon" data-value="${index}" aria-pressed="${index === current}" aria-controls="guide-profile">
        ${guideArt(dungeon)}<span><strong>${esc(dungeon.name)}</strong><small>${esc(dungeon.level)}</small></span>${filterIcon("right")}</button>`).join("")}</div>
        <div id="guide-profile" class="dProfile" aria-live="polite" aria-atomic="true">${guideProfile(dungeons[current])}</div>
      </div>
      <div class="box summaryBand"><div><h2>${esc(text.weekly)}</h2>${ruleLine}
        <button class="trigger" type="button" data-action="guide-open" data-value="rules" aria-haspopup="dialog">${esc(text.details)}${filterIcon("right")}</button></div>
        <div class="ranks">${tiers.map(tier => `<button type="button" class="g-tier ${tier.color}" data-action="guide-open" data-value="${tier.color}" aria-haspopup="dialog">
          ${guideMark(tier)}<span class="rankWords"><strong>${esc(tier.range)}</strong><b>${esc(tier.title)}</b><small>${esc(tier.extra)}</small></span></button>`).join("")}</div>
      </div>
      ${global ? "" : `<div class="note">${filterIcon("info")}<span>${esc(note)}</span></div>`}</section>
      <section class="nm-elig"><button class="el-toggle" type="button" data-action="guide-open" data-value="records" aria-haspopup="dialog">
        ${filterIcon("inspect")}<b>${esc(text.missing)}</b><span>${esc(text.check)}</span>${filterIcon("arrow")}</button></section>
      <dialog class="guide-dialog" aria-labelledby="guide-title"></dialog>`;
    const dialog = $(".guide-dialog");
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => dialog.replaceChildren());
    previewObserver.disconnect();
    previewVisible = false;
    rankerPreview = $(".g-tier.gold .rk-effect img");
    previewObserver.observe(rankerPreview);
  }

  function renderFooterSchedule(schedule) {
    const timing = $(".ft-schedule");
    if (!timing) return;
    const inactive = surface === "ranking" && (snapshot?.archived || snapshot?.paused);
    const global = globalGuideCopy();
    const cadence = snapshot?.archived && inactive ? label("챕터 1-1 · 전체 기간 보관본", "Chapter 1-1 · All-time archive") : inactive ? label("챕터 1-2 · 새 던전 등록 대기", "Chapter 1-2 · Awaiting the new dungeon catalog") : global?.items[6][0] || label("매시 정각·30분 집계 시작", "Aggregation starts on the hour and half hour");
    const calendar = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M8 2v4m8-4v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/></svg>';
    const resetText = locale === "ko" ? esc(schedule).replace(/\d{2}:\d{2}/, "<b>$&</b>") + " 초기화" : esc(schedule);
    const cadenceText = locale === "ko" ? esc(cadence).replace("30분", "<b>30</b>분") : esc(cadence);
    setMarkup(timing, `${!inactive && schedule ? `<span>${calendar}<span>${resetText}</span></span>` : ""}
      ${standalone ? "" : `<span>${headerIcon("clock")}<span>${cadenceText}</span></span>`}`);
  }

  function renderFooter() {
    const schedule = surface !== "ranking" && globalGuideCopy() ? globalThis.NotMeterWeeklyReset.schedule(locale) :
      source("weekly-reset")?.querySelector("[data-reset-schedule]").textContent || "";
    const footerBrand = '<a class="nm-logo ft-home" href="./"><strong>NotMeter</strong></a>';
    const description = locale === "ko" ? "아이온2 실시간 딜미터기<br>던전 통계와 DPS / nDPS 분석" :
      esc(shellText("AION 2 damage meter · Dungeon statistics and real-time DPS / nDPS analysis."));
    const streamLabel = {
      ko: "방송 등록 문의", en: "List your stream", "zh-TW": "申請直播登錄", "ja-JP": "配信の掲載依頼",
      "de-DE": "Stream eintragen", "fr-FR": "Ajouter un stream", "es-ES": "Añadir directo",
      "pt-BR": "Cadastrar live", "ru-RU": "Добавить стрим", vi: "Đăng ký phát trực tiếp", th: "ลงทะเบียนสตรีม",
    };
    const discord = extraLinks().find(link => link.id === "notmeter-discord");
    const inquiry = `<a class="ft-inquiry" href="${esc(discord.href)}" target="_blank" rel="noopener noreferrer"
      title="${esc(locale === "ko" ? "방송 등록은 낫미터 디스코드에서 ‘낫포유’에게 DM으로 문의해 주세요." : "NotMeter Discord · DM @Not4You")}">
      ${esc(streamLabel[locale] || streamLabel.en)}<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M7 7h10v10"/></svg></a>`;
    $(".ft").innerHTML = `<div class="ft-top">
      <div class="ft-brand">
        <span class="ft-wings" aria-hidden="true"><i></i><i></i></span>
        ${navigationSlot("footer-brand", footerBrand)}
        <p>${description}</p>${download(true)}
      </div>
      ${menu.map((group, index) => `<div class="ft-col"><h5>${esc(menuGroup(group))}</h5>
        ${navigationSlot("footer-" + index, group[2].map(route => `<a href="${route.href}"${currentLink(route)}>${esc(navLabel(route))}</a>`).join("") +
          (group[2].some(route => route.key === "meter-sharing") ? inquiry : ""))}</div>`).join("")}
      </div>
      <div class="ft-bot">
        ${schedule || !standalone ? `<div class="ft-schedule"></div>` : ""}
        <div class="ft-terms">${navigationSlot("legal", legalLinks().map(([href, text]) => `<a href="${esc(href)}">${esc(text)}</a>`).join(""))}
          <slot name="ad-consent"></slot></div>
      </div>`;
    renderFooterSchedule(schedule);
  }

  const searchRegions = () => [...source("character-search-regions").querySelectorAll("[data-character-region]")].map(input => ({
    key: input.dataset.characterGlobalRegion || input.dataset.characterRegion,
    label: input.parentElement.querySelector("[data-region-name]").textContent,
    checked: input.checked, global: input.dataset.characterRegion === "ww",
  }));
  const searchScope = () => searchRegions().find(region => region.checked);
  function searchServers(key) {
    return globalThis.NotMeterFieldBossServer.servers(key, locale);
  }

  function serverTerm(value) {
    return value.normalize("NFD").replace(/[\p{M}\s]/gu, "").normalize("NFC").toLowerCase();
  }

  function serverKeywords(server) {
    const terms = new Set();
    for (const name of [server.name, ...server.aliases]) {
      if (!name) continue;
      const term = serverTerm(name);
      terms.add(term);
      terms.add(term.replace(/[가-힣]/g, char => "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"[Math.floor((char.charCodeAt(0) - 0xac00) / 588)]));
    }
    return [...terms].join("|");
  }

  function filterSearchServers() {
    const input = $(".hs-sv-head input");
    const query = serverTerm(input.value);
    const grid = $(".hs-sv-grid");
    let matches = 0;
    for (const server of grid.children) {
      server.hidden = Boolean(query) && !server.dataset.serverAliases.split("|").some(term => term.includes(query));
      server.tabIndex = -1;
      if (!server.hidden) matches++;
    }
    $(".hs-sv-clear").hidden = !input.value;
    $(".hs-empty").hidden = matches > 0;
    grid.hidden = !matches;
    grid.scrollTop = 0;
    const selected = grid.querySelector(".on:not([hidden])");
    const first = selected || grid.querySelector("button:not([hidden])");
    if (first) first.tabIndex = 0;
    if (!query && selected) grid.scrollTop = selected.offsetTop - (grid.clientHeight - selected.offsetHeight) / 2;
  }

  function onServerKey(event) {
    const active = event.target;
    const input = $(".hs-sv-head input");
    const grid = $(".hs-sv-grid");
    if (active !== input && !grid.contains(active)) return;
    if (event.isComposing || event.keyCode === 229 || event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Enter" && active === input) {
      event.preventDefault();
      const query = serverTerm(input.value);
      if (!query) return;
      const visible = [...grid.querySelectorAll("button:not([hidden])")];
      const exact = visible.filter(item => serverTerm(item.textContent) === query);
      if (visible.length === 1) visible[0].click();
      else if (exact.length === 1) exact[0].click();
      else visible[0]?.focus();
      return;
    }
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    if (active === input && ["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const entries = [...grid.querySelectorAll("button:not([hidden])")];
    if (!entries.length) return;
    const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    const step = { ArrowUp: -columns, ArrowDown: columns, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    const next = active === input ? (step < 0 ? entries.length - 1 : 0) : entries.indexOf(active) + step;
    if (next < 0) return input.focus({ preventScroll: true });
    entries[Math.min(next, entries.length - 1)].focus();
  }

  function renderScope() {
    const regions = searchRegions();
    const region = regions.find(item => item.checked);
    if (!region) return;
    const scope = $(".hs-scope");
    if (!scope.firstElementChild) {
      scope.innerHTML = `<button class="hs-scope-btn" type="button" data-action="scope" aria-controls="hs-servers">
        <b></b>${filterIcon("right")}<span class="hs-selected-server"></span>${filterIcon("down")}</button>
        <div class="hs-pop" id="hs-servers" hidden>
          <div class="hs-regions" role="group"></div>
          <div class="hs-servers">
            <div class="hs-sv-head">
              <div class="hs-sv-find">${panoramaIcon("search")}<input type="search" spellcheck="false" aria-controls="hs-server-list">
                <button class="hs-sv-clear x" type="button" data-action="clear-server" hidden></button>
              </div>
              <button class="hs-all" type="button" data-action="search-server" data-value="">${filterIcon("tiles")}${filterIcon("check")}<b></b></button>
            </div>
            <div class="hs-sv-grid" id="hs-server-list" role="group"></div>
            <span class="hs-empty" role="status" hidden></span>
          </div>
        </div>`;
      $(".hs-pop").addEventListener("keydown", onServerKey);
      $(".hs-sv-grid").addEventListener("focusin", event => {
        const previous = $(".hs-sv-grid button[tabindex='0']");
        if (previous) previous.tabIndex = -1;
        event.target.tabIndex = 0;
      });
    }
    const servers = searchServers(region.key);
    const all = label("전체 서버", "All servers");
    const serverName = servers.find(server => String(server.id) === searchServer)?.name || all;
    const toggle = $(".hs-scope-btn");
    toggle.classList.toggle("open", scopeOpen);
    toggle.setAttribute("aria-expanded", String(scopeOpen));
    toggle.setAttribute("aria-label", `${label("검색 범위", "Search scope")} · ${region.label} · ${serverName}`);
    toggle.querySelector("b").textContent = region.label;
    $(".hs-selected-server").textContent = serverName;
    const popup = $(".hs-pop");
    popup.hidden = !scopeOpen;
    if (!scopeOpen) return;
    const rail = $(".hs-regions");
    const choice = item => button("search-region", item.key, `<span>${esc(item.label)}</span>${filterIcon("check")}`);
    rail.setAttribute("aria-label", label("지역", "Region"));
    setMarkup(rail, regions.filter(item => !item.global).map(choice).join("") +
      `<div class="hs-region-label">${esc(label("글로벌", "Global"))}</div>` +
      regions.filter(item => item.global).map(choice).join(""));
    updateChoices(rail, [{ value: region.key, active: true }], "search-region");
    const allServers = $(".hs-all");
    allServers.querySelector("b").textContent = all;
    const query = $(".hs-sv-head input");
    query.placeholder = label("서버명 · 초성 검색", "Find a server");
    query.setAttribute("aria-label", query.placeholder);
    $(".hs-sv-clear").setAttribute("aria-label", $(".hs-clear").getAttribute("aria-label"));
    $(".hs-empty").textContent = label("일치하는 서버가 없습니다", "No matching servers");
    const grid = $(".hs-sv-grid");
    grid.setAttribute("aria-label", label("특정 서버", "Specific server"));
    const changed = setMarkup(grid, servers.map(server => button("search-server", server.id,
      `<span>${esc(server.name)}</span>${filterIcon("check")}`, false,
      `data-server-aliases="${esc(serverKeywords(server))}"`)).join(""));
    const previous = popup.querySelector('[data-action="search-server"].on')?.dataset.value;
    updateChoices(popup, [{ value: searchServer, active: true }], "search-server");
    if (changed || previous !== searchServer) filterSearchServers();
  }

  function applySearchScope(region, server = "") {
    searchServer = server;
    globalThis.NotMeterCharacter.setHomepageScope(region.key, server);
    globalThis.NotMeterFieldBossServer.setScope(region.key, server);
    api.selectFieldBossScope(region.key, server);
    const service = region.global ? "Global" : "KR/TW";
    if (surface === "ranking" && service !== rankingService()) actions.region(service);
    renderScope();
  }

  function renderSearchSuggestions() {
    const query = $(".hs-input").value.trim();
    $(".hs-clear").hidden = !query;
    $(".hs-shortcut").hidden = Boolean(query);
    if (standalone) {
      $(".hs-drop").hidden = true;
      return;
    }
    const scope = searchScope();
    const where = [scope?.label, searchServers(scope?.key).find(server => String(server.id) === searchServer)?.name ||
      label("전체 서버", "All servers")].filter(Boolean).join(" · ");
    const matches = (text) => String(text || "").toLocaleLowerCase().includes(query.toLocaleLowerCase());
    const jobs = (surface === "ranking" ? snapshot?.rows || [] : []).filter(job => matches(job.label));
    const dungeons = (surface === "ranking" ? dungeonOptions() : []).filter(dungeon => matches(dungeon.text)).slice(0, 3);
    const views = routes.filter(route => matches(navLabel(route))).slice(0, 3);
    const section = (title, items) => items.length ? `<div class="pal-sec"><h4>${esc(title)}</h4>${items.join("")}</div>` : "";
    $(".hs-suggestions").innerHTML = !query ? "" :
      section(label("캐릭터", "Character"), [`<button class="pal-item on" type="submit"><span class="pal-av">${esc(query[0])}</span>
        ‘${esc(query)}’ ${esc(label("검색", "Search"))}<small>${esc(where)}</small><kbd class="hs-enter">Enter</kbd></button>`]) +
      section(tr("job"), jobs.map(job => `<button type="button" class="pal-item" data-action="job" data-value="${esc(job.job)}"><img src="${esc(job.icon)}" alt="">
        ${esc(job.label)}<small>${esc(words()[2])}</small></button>`)) +
      section(label("던전", "Dungeon"), dungeons.map(dungeon => `<button type="button" class="pal-item" data-action="dungeon" data-value="${esc(dungeon.key)}">
        <span class="pal-av sq"></span>${esc(dungeon.text)}<small>${esc(dungeon.diff)}</small></button>`)) +
      section(label("메뉴", "Menu"), views.map(route => navLink(route, "pal-item"))) +
      `<div class="pal-hint">${esc(label("검색 범위", "Search scope"))} <b>${esc(where)}</b></div>`;
    $(".hs-drop").hidden = scopeOpen || (!searchSuggestion && source("character-search-popover").hidden);
    $(".hs-input").setAttribute("aria-expanded", String(!$(".hs-drop").hidden));
  }

  function submitSearch(event) {
    event.preventDefault();
    if (scopeOpen) return;
    const query = $(".hs-input").value.trim();
    if (!query) return;
    if (standalone) {
      location.assign("./#character-search=" + encodeURIComponent(query));
      return;
    }
    searchSuggestion = false;
    $(".hs-suggestions").replaceChildren();
    globalThis.NotMeterCharacter.homepageSearch(query);
  }

  function renderSurface(nextSurface, nextLocale = i18n.read()) {
    const active = nextSurface === "ranking";
    if (!active) clearLeaderPortrait();
    if (surface !== nextSurface || locale !== nextLocale) {
      if (!standalone || surface !== nextSurface) {
        menuOpen = false;
        langOpen = false;
      }
      scopeOpen = false;
      searchSuggestion = false;
      if (locale !== nextLocale) searchServer = "";
    }
    const scopeChanged = surface !== nextSurface || locale !== nextLocale;
    surface = nextSurface;
    locale = nextLocale;
    if (!standalone && scopeChanged) restoreFieldBossSearchScope();
    host.hidden = false;
    if (!host.dataset.surfaceReady) host.dataset.surfaceReady = "true";
    document.body.classList.add("notmeter-shared-shell");
    document.body.classList.toggle("notmeter-homepage", active);
    $(".nm-app").classList.toggle("rank-home", active);
    $(".nm-ranking").hidden = !active;
    showStreams?.(active ? snapshot?.service : null, locale);
    const serviceSlot = $('slot[name="service"]');
    serviceSlot.hidden = active;
    if (!host.querySelector('[slot="service"]')) {
      const style = getComputedStyle(document.body);
      for (const prop of ["fontFamily", "fontSize", "lineHeight", "fontWeight", "color"]) serviceSlot.style[prop] = style[prop];
      const content = standalone ? [...document.querySelectorAll("[data-shell-content]")] : [document.querySelector(".app-shell")];
      for (const node of content) {
        node.slot = "service";
        host.append(node);
      }
      for (const [id, slot] of [["character-search-popover", "character-results"], ["legal-consent", "ad-consent"]]) {
        const node = source(id);
        if (!node) continue;
        node.slot = slot;
        host.append(node);
      }
    }
    const discord = !standalone && source("notmeter-discord");
    if (discord && !host.querySelector('[slot="ranking-discord"]')) {
      const banner = document.createElement("div");
      banner.className = "topbar grouped-topbar";
      banner.slot = "ranking-discord";
      banner.append(discord);
      host.append(banner);
    }
    const sponsor = document.querySelector(".sponsor-mobile");
    if (active && sponsor?.parentElement !== host && sponsor) {
      sponsor.slot = "sponsor";
      host.append(sponsor);
    } else if (!active && sponsor?.parentElement === host) {
      sponsor.removeAttribute("slot");
      host.querySelector(".app-shell").insertBefore(sponsor, source("optimization-surface"));
    }
    const signature = [surface, locale, rankingService(), hasRankingScope()].join("|");
    if (chromeSignature !== signature) {
      chromeSignature = signature;
      renderHeader();
      renderFooter();
      const calculatorGuide = $(".nm-calculator-guide");
      calculatorGuide.hidden = surface !== "statEfficiency";
      if (!calculatorGuide.hidden) {
        calculatorGuide.append($(".help"));
        renderHelp();
      } else if (active && calculatorGuide.firstElementChild) {
        $(".stream-notice").before($(".help"));
        if (snapshot) renderHelp();
      }
    }
  }

  const clickLegacy = (id, key, value) => {
    [...source(id).querySelectorAll("button")].find(control => control.dataset[key] === value)?.click();
  };

  const downloadWords = {
    ko: [
      "아이온2 실시간 딜미터기 · DPS / nDPS 분석", "미터기 다운로드", "다운로드", "무료", "필수", "전투 데이터 수집 드라이버", "받기", "다운로드 링크 복사",
      "설치 순서", "사용 가이드", "게임과 같은 PC에서 진행하세요.", "Npcap을 기본 옵션으로 설치하세요.", "NotMeter.zip의 압축을 푸세요.", "NotMeter.exe를 실행하세요.", "아이온2에서 전투를 시작하세요.",
      "기존 사용자", "미터기 설정", "업데이트 확인", "쿠폰", "링크 복사됨", "다시 다운로드", "다운로드를 요청했습니다. 설치 순서를 확인하세요."
    ],
    en: [
      "AION 2 live meter · DPS / nDPS analysis", "Download NotMeter", "Download", "Free", "Required", "Combat data capture driver", "Get Npcap", "Copy download link",
      "Installation", "User guide", "Use the PC you play on.", "Install Npcap with the default options.", "Extract NotMeter.zip.", "Run NotMeter.exe.", "Start combat in AION 2.",
      "Already installed?", "Meter settings", "Check for updates", "Coupon", "Link copied", "Download again", "Download requested. Follow the installation steps."
    ],
    "zh-TW": [
      "AION 2 即時傷害統計 · DPS / nDPS 分析", "下載 NotMeter", "下載", "免費", "必要", "戰鬥資料擷取驅動程式", "下載", "複製下載連結",
      "安裝步驟", "使用指南", "請在玩遊戲的電腦上操作。", "使用預設選項安裝 Npcap。", "解壓縮 NotMeter.zip。", "執行 NotMeter.exe。", "在 AION 2 中開始戰鬥。",
      "已安裝", "統計器設定", "檢查更新", "優惠碼", "已複製連結", "重新下載", "已要求下載。請依安裝步驟操作。"
    ],
    "ja-JP": [
      "AION 2 リアルタイム計測 · DPS / nDPS 分析", "NotMeter のダウンロード", "ダウンロード", "無料", "必須", "戦闘データ取得用ドライバー", "入手", "ダウンロードリンクをコピー",
      "インストール手順", "ガイド", "ゲームと同じ PC で行ってください。", "既定の設定で Npcap をインストールします。", "NotMeter.zip を展開します。", "NotMeter.exe を実行します。", "AION 2 で戦闘を開始します。",
      "導入済みの方", "メーター設定", "更新を確認", "クーポン", "コピーしました", "再ダウンロード", "ダウンロードをリクエストしました。手順に沿って進めてください。"
    ],
    vi: [
      "Đo sát thương AION 2 · Phân tích DPS / nDPS", "Tải NotMeter", "Tải xuống", "Miễn phí", "Bắt buộc", "Trình điều khiển thu dữ liệu chiến đấu", "Tải về", "Sao chép liên kết tải",
      "Cách cài đặt", "Hướng dẫn", "Cài trên máy tính dùng để chơi game.", "Cài Npcap với tùy chọn mặc định.", "Giải nén NotMeter.zip.", "Chạy NotMeter.exe.", "Bắt đầu chiến đấu trong AION 2.",
      "Đã cài đặt", "Cài đặt NotMeter", "Kiểm tra cập nhật", "Mã", "Đã sao chép", "Tải lại", "Đã yêu cầu tải xuống. Hãy làm theo các bước cài đặt."
    ],
    "de-DE": [
      "AION 2 in Echtzeit · DPS- und nDPS-Analyse", "NotMeter herunterladen", "Download", "Kostenlos", "Erforderlich", "Treiber zur Erfassung von Kampfdaten", "Laden", "Downloadlink kopieren",
      "Installation", "Anleitung", "Auf dem PC installieren, auf dem du spielst.", "Npcap mit den Standardoptionen installieren.", "NotMeter.zip entpacken.", "NotMeter.exe starten.", "In AION 2 einen Kampf beginnen.",
      "Bereits installiert?", "Einstellungen", "Nach Updates suchen", "Code", "Link kopiert", "Erneut laden", "Download angefordert. Folge der Installationsanleitung."
    ],
    "fr-FR": [
      "Suivi en direct sur AION 2 · Analyse DPS / nDPS", "Télécharger NotMeter", "Télécharger", "Gratuit", "Requis", "Pilote de capture des données de combat", "Obtenir", "Copier le lien de téléchargement",
      "Installation", "Guide", "Utilisez le PC sur lequel vous jouez.", "Installez Npcap avec les options par défaut.", "Décompressez NotMeter.zip.", "Lancez NotMeter.exe.", "Engagez un combat dans AION 2.",
      "Déjà installé ?", "Paramètres", "Rechercher des mises à jour", "Code", "Lien copié", "Retélécharger", "Téléchargement demandé. Suivez les étapes d’installation."
    ],
    "es-ES": [
      "Medidor de AION 2 en vivo · Análisis de DPS / nDPS", "Descargar NotMeter", "Descargar", "Gratis", "Obligatorio", "Controlador de captura de datos de combate", "Obtener", "Copiar enlace de descarga",
      "Instalación", "Guía", "Usa el PC en el que juegas.", "Instala Npcap con las opciones predeterminadas.", "Descomprime NotMeter.zip.", "Ejecuta NotMeter.exe.", "Inicia un combate en AION 2.",
      "¿Ya lo tienes?", "Ajustes", "Buscar actualizaciones", "Cupón", "Enlace copiado", "Volver a descargar", "Descarga solicitada. Sigue los pasos de instalación."
    ],
    "pt-BR": [
      "Medidor de AION 2 ao vivo · Análise de DPS / nDPS", "Baixar NotMeter", "Baixar", "Grátis", "Obrigatório", "Driver de captura de dados de combate", "Baixar", "Copiar link de download",
      "Instalação", "Guia", "Use o PC em que você joga.", "Instale o Npcap com as opções padrão.", "Extraia NotMeter.zip.", "Execute NotMeter.exe.", "Inicie um combate no AION 2.",
      "Já instalou?", "Configurações", "Verificar atualizações", "Cupom", "Link copiado", "Baixar novamente", "Download solicitado. Siga as etapas de instalação."
    ],
    "ru-RU": [
      "Урон в AION 2 в реальном времени · Анализ DPS / nDPS", "Скачать NotMeter", "Скачать", "Бесплатно", "Обязательно", "Драйвер для сбора боевых данных", "Скачать", "Скопировать ссылку",
      "Установка", "Руководство", "Используйте тот же ПК, на котором играете.", "Установите Npcap с настройками по умолчанию.", "Распакуйте NotMeter.zip.", "Запустите NotMeter.exe.", "Начните бой в AION 2.",
      "Уже установлено?", "Настройки", "Проверить обновления", "Купон", "Ссылка скопирована", "Скачать ещё раз", "Загрузка запрошена. Следуйте инструкции по установке."
    ],
  };

  function downloadText() {
    const [subtitle, title, getMeter, free, required, driver, getDriver, copyLink, installation, guide, computer,
      npcap, unzip, run, combat, returning, settings, update, coupon, copied, retry, requested] = downloadWords[locale] || downloadWords.en;
    return { subtitle, title, getMeter, free, required, driver, getDriver, copyLink, installation, guide, computer,
      steps: [npcap, unzip, run, combat], returning, settings, update, coupon, copied, retry, requested };
  }

  function mountDownloadSponsor(coupon) {
    host.querySelector('[slot="download-ad"]')?.remove();
    if (!globalThis.NotMeterExitLag?.makeCard) return;
    const card = globalThis.NotMeterExitLag.makeCard("exitlag-download-title");
    const brand = card.querySelector(".exitlag-promotion-brand");
    const link = card.querySelector("a");
    const button = card.querySelector("button");
    const code = card.querySelector("code");
    const status = card.querySelector("[role=status]");
    link.title = card.querySelector('[data-exitlag-text="2"]').textContent;
    link.replaceChildren(card.querySelector("h3"));
    link.insertAdjacentHTML("beforeend", filterIcon("external"));
    button.setAttribute("aria-label", button.textContent + " " + code.textContent);
    const caption = document.createElement("span");
    caption.textContent = coupon;
    button.replaceChildren(caption, code);
    button.insertAdjacentHTML("beforeend", filterIcon("copy"));
    let reset;
    button.addEventListener("click", () => {
      clearTimeout(reset);
      reset = setTimeout(() => { status.textContent = ""; }, 2600);
    });
    card.classList.add("dl-sponsor");
    card.slot = "download-ad";
    card.replaceChildren(brand, link, button, status);
    host.append(card);
  }

  function openDownload() {
    const dialog = $(".dl-overlay");
    if (dialog.open) return;
    const link = source("meter-download-link");
    const npcap = source("npcap-download-link");
    const release = new URL(link.href);
    // A cached GitHub /latest redirect can point to an asset removed during a release.
    release.searchParams.set("t", String(Math.floor(Date.now() / 60000)));
    const text = downloadText();
    const arch = locale === "ko" ? "64비트" : "64-bit";
    const guide = navigationSlot("download-guide",
      `<a href="./tutorial.html">${filterIcon("book")}${esc(text.guide)}${filterIcon("external")}</a>`);
    dialog.setAttribute("aria-label", text.title);
    dialog.innerHTML = `<div class="dl" lang="${esc(locale)}">
      <button class="dl-x" type="button" data-action="close-download" aria-label="${esc(words()[13])}">${filterIcon("close")}</button>
      <div class="dl-scroll" tabindex="-1" autofocus>
        <header class="dl-poster">
          <img src="./assets/backgrounds/tower.webp" alt="" fetchpriority="high">
          <div><h2>NotMeter</h2><p>${esc(text.subtitle)}</p></div>
        </header>
        <div class="dl-body">
          <section class="dl-files">
            <h3>${esc(text.title)}</h3>
            <div class="dl-specs"><span class="dl-win" aria-hidden="true"></span>Windows 10 · 11 (${arch})<i></i>${esc(text.free)}</div>
            <a class="dl-btn" href="${esc(release.href)}" download="${esc(link.download)}">
              ${filterIcon("download")}<b>${esc(text.getMeter)}</b><code>${esc(link.download)}</code>
            </a>
            <div class="dl-done" role="status" hidden>${esc(text.requested)}</div>
            <div class="dl-driver">
              <div><strong>Npcap <em>${esc(text.required)}</em></strong><p>${esc(text.driver)}</p></div>
              <a class="dl-pre-btn" href="${esc(npcap.href)}" download="${esc(npcap.download)}" aria-label="Npcap · ${esc(text.getDriver)}">
                ${filterIcon("save")}${esc(text.getDriver)}
              </a>
            </div>
            <button class="dl-share" type="button" data-action="copy-download">${filterIcon("link")}<span aria-live="polite">${esc(text.copyLink)}</span></button>
          </section>
          <section class="dl-install">
            <div class="dl-heading"><h3>${esc(text.installation)}</h3>${guide}</div>
            <p>${esc(text.computer)}</p>
            <ol class="dl-steps">${text.steps.map((step, i) =>
              `<li><span class="dl-n" aria-hidden="true">${i + 1}</span><p>${esc(step)}</p></li>`).join("")}</ol>
            <div class="dl-note">${filterIcon("refresh")}<span>${esc(text.returning)}</span>
              <strong>${esc(text.settings)} ${filterIcon("right")} ${esc(text.update)}</strong>
            </div>
          </section>
        </div>
        <slot name="download-ad"></slot>
      </div>
    </div>`;
    mountDownloadSponsor(text.coupon);
    dialog.showModal();
    document.body.classList.add("download-open");
  }


  const actions = {
    home() {
      if (surface !== "ranking") {
        location.assign("./");
        return;
      }
      menuOpen = false;
      renderMenu();
      scrollTo(0, 0);
    },
    menu() {
      if (menuOpen) return actions["close-menu"]();
      closeTransient();
      menuOpen = true;
      renderMenu();
      $(".menu-layer .sheet").focus({ preventScroll: true });
    },
    "close-menu"() {
      if (langOpen) showLanguageMenu(false);
      menuOpen = false;
      renderMenu();
      ($(".nv-all").getClientRects().length ? $(".nv-all") : $(".hd-burger")).focus({ preventScroll: true });
    },
    languages() {
      showLanguageMenu(!langOpen);
      $(".hd-chip").focus({ preventScroll: true });
    },
    language(value) {
      const fromHeader = langOpen;
      showLanguageMenu(false);
      menuOpen = false;
      const select = languageControl();
      if (select.value !== value) {
        searchServer = "";
        select.value = value;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      } else renderHeader();
      if (fromHeader) $(".hd-chip").focus({ preventScroll: true });
    },
    region(value) {
      if (surface === "classTop10") {
        if (menuOpen) actions["close-menu"]();
        api.selectTop10Service(value);
        return;
      }
      if (surface === "classPerformance") {
        document.querySelector('[data-performance-service="' + value + '"]')?.click();
        renderSurface(surface, locale);
        return;
      }
      const current = searchScope();
      if (surface === "ranking" && current && current.global !== (value === "Global")) {
        const target = value === "Global" ? globalThis.NotMeterCharacter.homepageWorld() : locale === "zh-TW" ? "tw" : "kr";
        searchServer = "";
        globalThis.NotMeterCharacter.setHomepageScope(target, "");
        renderScope();
      }
      const buttons = source("ranking-service-switch").querySelectorAll("button");
      buttons[value === "Global" ? 1 : 0]?.click();
    },
    download() {
      if (standalone) { location.assign("./?download=1"); return; }
      menuOpen = false;
      renderMenu();
      openDownload();
    },
    "close-download"() { $(".dl-overlay").close(); },
    async "copy-download"(value, control) {
      const url = new URL("./?download=1", location.href);
      const caption = control.querySelector("span");
      try {
        await navigator.clipboard.writeText(url.href);
        caption.textContent = downloadText().copied;
        setTimeout(() => { caption.textContent = downloadText().copyLink; }, 2200);
      } catch {
        window.prompt(downloadText().copyLink, url.href);
      }
    },
    "clear-search"() {
      const input = $(".hs-input");
      input.value = "";
      if (root.activeElement === input) showSearchChoices();
      else input.focus();
    },
    scope() {
      scopeOpen = !scopeOpen;
      searchSuggestion = false;
      $(".hs").classList.remove("focus");
      source("character-search-popover").hidden = true;
      renderScope();
      if (scopeOpen) {
        const query = $(".hs-sv-head input");
        query.value = "";
        filterSearchServers();
        if (matchMedia("(pointer: fine)").matches) query.focus({ preventScroll: true });
      }
      renderSearchSuggestions();
    },
    "clear-server"() {
      const query = $(".hs-sv-head input");
      query.value = "";
      filterSearchServers();
      query.focus({ preventScroll: true });
    },
    "search-region"(value) {
      const region = searchRegions().find(item => item.key === value);
      if (!region || region.checked) return;
      $(".hs-sv-head input").value = "";
      applySearchScope(region);
      filterSearchServers();
      if (matchMedia("(pointer: fine)").matches) $(".hs-sv-head input").focus({ preventScroll: true });
    },
    "search-server"(value) {
      const region = searchScope();
      if (!region) return;
      scopeOpen = false;
      applySearchScope(region, value);
      $(".hs-input").focus();
    },
    dungeon(value, control) {
      clickLegacy("dungeon-filter-buttons", "dungeonKey", value);
      if (control.closest(".hs-drop, .g-ex")) {
        closeTransient();
        $(".nm-filters").scrollIntoView({ block: "center" });
      }
    },
    difficulty(value) { clickLegacy("dungeon-difficulty-buttons", "difficultyKey", value); },
    boss(value) { clickLegacy("boss-filter-buttons", "bossIndex", value); },
    period(value) { clickLegacy("period-filter-buttons", "rankingPeriod", value); },
    metric(value) { source("ranking-metric-" + value).click(); },
    view(value) { view = value; renderRanking(); },
    job(value, control, event) {
      if (matchMedia("(max-width: 912px)").matches && !event.target.closest(".has-delta .c-plot")) {
        requestAnimationFrame(() => $(".nm-top20").scrollIntoView({ block: "start" }));
      }
      if (selectedJob === value && snapshot.job === value) return;
      closeTransient();
      selectedJob = value;
      onlyBoss = 0;
      api.selectJob(value);
    },
    "cp-all"() { void selectCp(snapshot.cpOptions.find(option => !option.minCombatPower)?.value); },
    "cp-step"(value) {
      const options = cpBrackets();
      if (!options.length || cpPending) return;
      const under = snapshot.cpOptions.find(option => option.value === "preset:99");
      const first = options[0].minCombatPower / 1000;
      const current = (cpNoMatch ?? snapshot.cpOptions.find(option => option.value === snapshot.cpValue)?.minCombatPower) / 1000;
      if (!current || current < first) {
        if (Number(value) > 0) selectCpBracket(first);
        else if (under && snapshot.cpValue !== under.value) void selectCp(under.value);
        else actions["cp-all"]();
        return;
      }
      const next = Math.min(options.at(-1).minCombatPower / 1000, current + Number(value));
      selectCpBracket(under ? next : Math.max(first, next));
    },
    "only-boss"(value) { onlyBoss = onlyBoss === Number(value) ? 0 : Number(value); renderRanking(); },
    "top20-order"(value) {
      if (!snapshot.scoreEligible) return;
      scoreOrder = value === "score";
      if (scoreOrder && !selectedJob) selectedJob = snapshot.unadjustedJobs?.[0]?.job;
      if (scoreOrder && selectedJob && snapshot.job !== selectedJob) api.selectJob(selectedJob);
      onlyBoss = 0;
      renderRanking();
    },
    "score-record"(value, control) {
      snapshot.scoreRecords?.[Number(value)]?.open(control);
    },
    "dist-sort"(value, control) {
      showDistSort(control.getAttribute("aria-expanded") !== "true");
    },
    "dist-metric"(value, control) {
      if (!distKeys.includes(value) || snapshot.stageBased || snapshot.timeBased || snapshot.summaryUnavailable) return;
      const fromMenu = control.closest(".dist-sort");
      showDistSort(false);
      distributionSort = value;
      renderRanking();
      const selector = fromMenu ? '[data-action="dist-sort"]' : '.dist-head [aria-pressed="true"]';
      $(selector)?.focus({ preventScroll: true });
    },
    "rank-start"() {
      const list = $(".t20-list");
      list.scrollTop = 0;
      list.focus({ preventScroll: true });
    },
    "rank-top"() {
      ($(".nm-stage").hidden ? $(".nm-main") : $(".nm-stage")).scrollIntoView({ block: "start" });
      $(".nm-bosses .on")?.focus({ preventScroll: true });
    },
    record(value, control) { snapshot.records[Number(value)]?.open(control); },
    retry() { source("retry-button").click(); },
    faq(value, control) {
      const open = !control.closest(".fq").classList.contains("open");
      for (const item of root.querySelectorAll(".fq")) {
        item.classList.toggle("open", open && item.contains(control));
        item.querySelector("button").setAttribute("aria-expanded", String(item.classList.contains("open")));
      }
    },
    "guide-dungeon"(value, control) {
      const index = Number(value);
      if (index === guide.index || !guide.dungeons[index]) return;
      guide.index = index;
      $(".dIndex [aria-pressed=true]").setAttribute("aria-pressed", "false");
      control.setAttribute("aria-pressed", "true");
      $(".dProfile").innerHTML = guideProfile(guide.dungeons[index]);
    },
    "guide-open": guideDialog,
    "guide-close"() { $(".guide-dialog").close(); },
    "guide-job"(job, control) {
      if (job === guideJob || !globalThis.NotMeterGlobalRanking.catalog.jobs.includes(job)) return;
      guideJob = job;
      $(".guide-dialog .jobs [aria-pressed=true]").setAttribute("aria-pressed", "false");
      control.setAttribute("aria-pressed", "true");
      $(".guide-job-name").textContent = guideJobLabel(job);
      for (const img of root.querySelectorAll(".help .rk-job")) img.src = "./assets/jobs/" + job + ".png";
    },
  };

  root.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (link && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    if (link?.closest(".nm-navigation-links")) {
      if (api?.isProfileRanking?.() && new URL(link.href).searchParams.get("view") === "class-top10") return;
      const current = link.getAttribute("aria-current") === "page" || link.href === location.href;
      const home = link.classList.contains("nm-logo") && surface === "ranking";
      if ((!link.target || link.target === "_self") && (current || home)) {
        event.preventDefault();
        // The homepage already displays dungeon rankings. Keep this a same-document
        // action; only subsequent organic impressions can be attributed to it.
        if (current && !home && globalThis.NotMeterAdRoutes?.isHome() &&
            new URL(link.href).searchParams.get("nm_from") === "home-ranking") {
          globalThis.NotMeterAdRoutes.onHomeRankingSelected();
        }
        if (surface === "ranking") actions.home();
        else if (menuOpen) actions["close-menu"]();
        closeTransient();
      }
      return;
    }
    const control = event.target.closest("[data-action]");
    if (!control || !root.contains(control) || (control.classList.contains("sheet-ov") && event.target !== control)) return;
    event.preventDefault();
    actions[control.dataset.action]?.(control.dataset.value, control, event);
  });
  host.addEventListener("notmeter:download", openDownload);
  $(".dl-overlay").addEventListener("click", event => {
    if (event.target === event.currentTarget) event.currentTarget.close();
    if (event.target.closest(".dl-btn")) {
      $(".dl").classList.add("started");
      $(".dl-steps li").classList.add("now");
      $(".dl-done").hidden = false;
      $(".dl-btn b").textContent = downloadText().retry;
    }
  });
  $(".dl-overlay").addEventListener("close", event => {
    if (event.currentTarget.open) return;
    host.querySelector('[slot="download-ad"]')?.remove();
    host.querySelector('[slot="navigation-download-guide"]')?.remove();
    document.body.classList.remove("download-open");
  });
  root.addEventListener("submit", event => { if (event.target === $(".hs")) submitSearch(event); });
  function showSearchChoices() {
    if (!standalone) {
      $(".hs").classList.add("focus");
      searchSuggestion = true;
      if (scopeOpen) {
        scopeOpen = false;
        renderScope();
      }
      globalThis.NotMeterCharacter.homepageRecent($(".hs-input").value.trim());
    }
    renderSearchSuggestions();
    $(".hs-drop").scrollTop = 0;
  }

  root.addEventListener("focusin", event => {
    if (!event.target.closest(".dist-sort")) showDistSort(false);
    if (langOpen && !event.target.closest(".hd-pop")) showLanguageMenu(false);
    if (menuOpen && !event.composedPath().includes($(".menu-layer")) && !event.composedPath().includes($(".hd-row1"))) {
      menuOpen = false;
      renderMenu();
    }
    if (event.target === $(".hs-input")) showSearchChoices();
  });
  root.addEventListener("input", event => {
    if (event.target === $(".hs-input")) showSearchChoices();
    if (event.target.matches(".hs-sv-head input")) filterSearchServers();
  });
  root.addEventListener("focusout", event => {
    if (event.target.matches(".cp-input") && event.target.isConnected) applyCpInput(event.target);
  });

  function closeTransient() {
    if (root.activeElement?.closest?.("#dist-options")) $('[data-action="dist-sort"]')?.focus({ preventScroll: true });
    showDistSort(false);
    if (scopeOpen) { scopeOpen = false; renderScope(); }
    if (langOpen) showLanguageMenu(false);
    searchSuggestion = false;
    $(".hs").classList.remove("focus");
    if (!standalone) source("character-search-popover").hidden = true;
    renderSearchSuggestions();
  }

  document.addEventListener("pointerdown", event => {
    if (host.hidden) return;
    const inside = event.composedPath();
    if (menuOpen && inside.includes($(".hs"))) {
      menuOpen = false;
      renderMenu();
    }
    if (!inside.includes($(".dist-sort"))) showDistSort(false);
    if ((langOpen && !inside.includes($(".hd-pop"))) ||
        ((scopeOpen || searchSuggestion || source("character-search-popover")?.hidden === false) && !inside.includes($(".hs")))) closeTransient();
  });
  document.addEventListener("keydown", event => {
    if (host.hidden || event.isComposing || $(".t20-map[open], .guide-dialog[open]")) return;
    const inSearch = event.composedPath().includes($(".hs"));
    if (root.activeElement?.closest(".hd-pop") && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (event.key === "Escape" && langOpen) {
        event.preventDefault();
        showLanguageMenu(false);
        $(".hd-chip").focus({ preventScroll: true });
        return;
      }
      const steps = { ArrowDown: 2, ArrowUp: -2, ArrowLeft: -1, ArrowRight: 1 };
      if (Object.hasOwn(steps, event.key) || event.key === "Home" || event.key === "End") {
        const options = [...root.querySelectorAll(".hd-menu button")];
        if (!options.length) return;
        event.preventDefault();
        showLanguageMenu(true);
        const index = options.indexOf(root.activeElement);
        const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 :
          index < 0 ? (steps[event.key] < 0 ? options.length - 1 : 0) :
          (index + steps[event.key] + options.length) % options.length;
        options[next].focus();
        return;
      }
    }
    if (inSearch && !$(".hs-drop").hidden && ["ArrowDown", "ArrowUp"].includes(event.key)) {
      const rows = [...host.querySelectorAll("#character-search-popover:not([hidden]) .character-search-open")];
      const index = rows.indexOf(document.activeElement);
      if (rows.length && (index >= 0 || root.activeElement === $(".hs-input"))) {
        event.preventDefault();
        const next = event.key === "ArrowDown" ? (index + 1) % rows.length : (index < 1 ? rows.length - 1 : index - 1);
        rows[next].focus({ preventScroll: true });
        rows[next].scrollIntoView({ block: "nearest" });
        return;
      }
    }
    const sortControl = root.activeElement?.closest(".dist-sort");
    if (sortControl && ["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const options = [...sortControl.querySelectorAll('[role="menuitemradio"]')];
      const current = options.indexOf(root.activeElement);
      if (current < 0) return showDistSort(true);
      const next = event.key === "Home" ? 0 : event.key === "End" ? options.length - 1 :
        (current + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
      options[next].focus({ preventScroll: true });
      return;
    }
    if (root.activeElement?.matches(".dg, .nm-bosses .boss") && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const tabs = [...root.querySelectorAll(root.activeElement.matches(".dg") ? ".nm-rail .dg" : ".nm-bosses .boss")];
      const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
      const index = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 :
        (tabs.indexOf(root.activeElement) + step + tabs.length) % tabs.length;
      tabs[index].focus({ preventScroll: true });
      tabs[index].click();
    }
    if (event.key === "/" && standalone !== "tutorial" && !event.ctrlKey && !event.metaKey && !event.altKey && !(root.activeElement || document.activeElement)?.matches("input,textarea,select,[contenteditable]")) {
      event.preventDefault();
      $(".hs-input").focus();
    }
    if (event.key === "Escape" && sortControl) {
      event.preventDefault();
      showDistSort(false);
      $('[data-action="dist-sort"]').focus({ preventScroll: true });
      return;
    }
    if (event.key === "Escape" && !$(".dl-overlay").open) {
      if (menuOpen) actions["close-menu"]();
      if (inSearch) {
        event.preventDefault();
        if (scopeOpen) $(".hs-scope-btn").focus({ preventScroll: true });
        else root.activeElement?.blur();
      }
      closeTransient();
    }
    if (event.key === "Enter" && root.activeElement?.matches(".cp-input")) {
      event.preventDefault();
      applyCpInput(root.activeElement);
    }
  });

  new ResizeObserver(() => {
    if (menuOpen) positionMenu();
    const height = $(".hd").offsetHeight + "px";
    host.style.setProperty("--hd-h", height);
    if (standalone === "tutorial") document.body.style.setProperty("--nm-shell-height", height);
  }).observe($(".hd"));
  addEventListener("scroll", () => {
    const app = $(".nm-app");
    app.classList.toggle("scrolled", scrollY > (app.classList.contains("scrolled") ? 0 : 40));
  }, { passive: true });
  function restoreFieldBossSearchScope() {
    const saved = globalThis.NotMeterFieldBossServer?.scope();
    if (!saved) return;
    const server = saved.id ? String(saved.id) : "";
    if (searchScope()?.key === saved.key && searchServer === server) return;
    searchServer = server;
    globalThis.NotMeterCharacter.setHomepageScope(saved.key, server);
  }

  document.addEventListener("notmeter:field-boss-scope", () => {
    if (standalone) return;
    restoreFieldBossSearchScope();
    renderScope();
  });
  document.addEventListener("notmeter:surface", event => renderSurface(event.detail.surface, event.detail.locale));
  window.addEventListener("notmeter-stat-region-change", () => {
    if (surface === "statEfficiency") renderSurface(surface, locale);
  });
  window.addEventListener("notmeter-performance-service-change", () => {
    if (surface === "classPerformance") renderSurface(surface, locale);
  });
  document.addEventListener("notmeter:ranking-render", event => {
    const previous = snapshot;
    snapshot = event.detail;
    if (!snapshot.scoreEligible) scoreOrder = false;
    locale = snapshot.locale;
    const next = [snapshot.service, snapshot.chapter, snapshot.dungeon, snapshot.boss, snapshot.metric, snapshot.period, snapshot.cpValue].join("|");
    if (next !== selection) {
      onlyBoss = 0;
      cpError = "";
      selection = next;
      cpNoMatch = null;
    }
    const jobs = snapshot.rows.length ? snapshot.rows : snapshot.rankingJobs || [];
    if (jobs.length && !jobs.some(row => row.job === selectedJob)) selectedJob = jobs[0].job;
    renderSurface("ranking", snapshot.locale);
    if (!previous || previous.locale !== locale || previous.service !== snapshot.service || previous.chapter !== snapshot.chapter) {
      renderCopy();
    }
    renderRanking();
    syncRankerPreview();
    renderStatus();
    if (selectedJob && (snapshot.name === "summary" ||
        ((scoreOrder || snapshot.summaryUnavailable) && snapshot.name === "empty" && !snapshot.job))) {
      const current = snapshot;
      queueMicrotask(() => {
        if (current === snapshot && !host.hidden) api.selectJob(selectedJob);
      });
    }
  });
  document.addEventListener("DOMContentLoaded", () => {
    if (standalone) {
      const language = languageControl();
      const sync = () => {
        chromeSignature = "";
        renderSurface(standalone, language.value || i18n.read());
      };
      sync();
      language.addEventListener("change", sync);
      const observer = new MutationObserver(sync);
      observer.observe(language, { childList: true, subtree: true });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } else {
      chromeSignature = "";
      renderSurface(api.surface(), i18n.normalize(document.documentElement.lang) || i18n.read());
      const popover = source("character-search-popover");
      new MutationObserver(() => {
        $(".hs-drop").hidden = scopeOpen || (popover.hidden && !searchSuggestion);
        $(".hs-input").setAttribute("aria-expanded", String(!$(".hs-drop").hidden));
      }).observe(popover, { attributes: true, attributeFilter: ["hidden"] });
      if (location.hash.startsWith("#character-search=")) {
        let query = "";
        try { query = decodeURIComponent(location.hash.slice("#character-search=".length)).trim().slice(0, 20); } catch {}
        history.replaceState(history.state, "", location.pathname + location.search);
        if (query) {
          $(".hs-input").value = query;
          $(".hs-clear").hidden = false;
          $(".hs-shortcut").hidden = true;
          globalThis.NotMeterCharacter.homepageSearch(query);
        }
      }
    }
    renderStatus();
    revealWhenStyled();
    setInterval(() => { if (!host.hidden && !document.hidden) renderStatus(); }, 1000);
  });
})();
