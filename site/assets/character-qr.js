(() => {
  "use strict";
  const copy = {
    ko: ["캐릭터 QR","NotMeter에서 공유받은 QR 이미지를 열어 생성 당시의 장비, 스킬, 스탯을 확인하세요.","캐릭터 QR 이미지를 여기에 놓으세요","이미지 붙여넣기","QR 이미지 만드는 방법","미터기에서 본인 캐릭터를 조회하고 다음 순서로 선택하세요.","저장한 원본을 여기에 끌어 놓거나, 이미지를 복사한 뒤 Ctrl+V를 누르세요. 캐릭터 정보가 바로 열립니다.","이미지는 이 브라우저에서만 읽습니다.","캐릭터 정보를 읽고 있습니다…","자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.","PC에서 열어 주세요."],
    en: ["Character QR","Open a NotMeter QR image to see the character’s equipment, skills and stats at the time of sharing.","Drop a character QR image here","Paste image","Create a QR image","Look up your own character in NotMeter, then select the following options.","Drop the original file here or copy the image and press Ctrl+V. The character profile opens automatically.","Your browser reads the image locally.","Reading character data…","Couldn’t load the data. Please try again.","Open this page on a PC."],
    "zh-TW": ["角色 QR 碼","開啟 NotMeter 分享的 QR 圖片，查看建立時的裝備、技能與能力值。","將角色 QR 圖片拖曳至此","貼上圖片","如何建立 QR 圖片","在 NotMeter 查詢自己的角色，依序選擇以下項目。","將原始檔案拖曳至此，或複製圖片後按 Ctrl+V，即可自動開啟角色資訊。","圖片僅在此瀏覽器中讀取。","正在讀取角色資訊…","無法載入資料，請稍後再試。","請在電腦上開啟。"],
    "ja-JP": ["キャラクターQR","NotMeterで共有されたQR画像を開くと、作成時の装備・スキル・ステータスを確認できます。","キャラクターのQR画像をここにドロップ","画像を貼り付け","QR画像の作り方","NotMeterで自分のキャラクターを検索し、次の順に選択します。","元の画像をここにドロップするか、画像をコピーしてCtrl+Vを押すと、キャラクター情報が開きます。","画像はこのブラウザ内でのみ読み取ります。","キャラクター情報を読み取り中…","データを読み込めません。もう一度お試しください。","PCで開いてください。"],
    "de-DE": ["Charakter-QR","Öffne ein QR-Bild aus NotMeter, um Ausrüstung, Fertigkeiten und Werte zum Zeitpunkt der Freigabe zu sehen.","QR-Bild des Charakters hier ablegen","Bild einfügen","QR-Bild erstellen","Suche in NotMeter nach deinem Charakter und wähle diese Optionen der Reihe nach aus.","Ziehe die Originaldatei hierher oder kopiere das Bild und drücke Strg+V. Das Profil öffnet sich automatisch.","Das Bild wird lokal im Browser gelesen.","Charakterdaten werden gelesen…","Laden fehlgeschlagen. Bitte versuche es erneut.","Bitte auf dem PC öffnen."],
    "fr-FR": ["QR du personnage","Ouvrez une image QR NotMeter pour voir l’équipement, les compétences et les stats au moment du partage.","Déposez l’image QR du personnage ici","Coller l’image","Créer une image QR","Dans NotMeter, recherchez votre personnage et sélectionnez ces options dans l’ordre.","Déposez le fichier original ici ou copiez l’image et appuyez sur Ctrl+V. La fiche s’ouvre automatiquement.","L’image est lue localement dans votre navigateur.","Lecture des données du personnage…","Impossible de charger les données. Réessayez.","À ouvrir sur PC."],
    "es-ES": ["QR de personaje","Abre una imagen QR de NotMeter para ver el equipo, las habilidades y los atributos al compartirla.","Arrastra aquí la imagen QR del personaje","Pegar imagen","Crear una imagen QR","Busca tu personaje en NotMeter y selecciona estas opciones en orden.","Arrastra aquí el archivo original o copia la imagen y pulsa Ctrl+V. Se abrirá la ficha del personaje.","La imagen se lee en tu navegador.","Leyendo datos del personaje…","No se pudieron cargar los datos. Inténtalo de nuevo.","Abre esta página en un PC."],
    "pt-BR": ["QR do personagem","Abra uma imagem QR do NotMeter para ver os equipamentos, habilidades e atributos no momento do compartilhamento.","Solte a imagem QR do personagem aqui","Colar imagem","Criar uma imagem QR","Busque seu personagem no NotMeter e selecione estas opções na ordem indicada.","Solte o arquivo original aqui ou copie a imagem e pressione Ctrl+V. O perfil abrirá automaticamente.","A imagem é lida localmente no navegador.","Lendo dados do personagem…","Falha ao carregar os dados. Tente novamente.","Abra esta página no computador."],
    "ru-RU": ["QR персонажа","Откройте QR-изображение из NotMeter, чтобы увидеть снаряжение, умения и характеристики на момент создания кода.","Перетащите сюда QR-изображение персонажа","Вставить изображение","Как создать QR-изображение","Найдите своего персонажа в NotMeter и выберите по порядку следующие пункты.","Перетащите сюда исходный файл или скопируйте изображение и нажмите Ctrl+V. Откроется профиль персонажа.","Изображение обрабатывается в браузере.","Чтение данных персонажа…","Не удалось загрузить данные. Повторите попытку.","Откройте страницу на ПК."],
    vi: ["QR nhân vật","Mở ảnh QR từ NotMeter để xem trang bị, kỹ năng và chỉ số tại thời điểm chia sẻ.","Thả ảnh QR nhân vật vào đây","Dán ảnh","Cách tạo ảnh QR","Tìm nhân vật của bạn trong NotMeter rồi chọn lần lượt các mục sau.","Thả tệp gốc vào đây hoặc sao chép ảnh rồi nhấn Ctrl+V. Hồ sơ nhân vật sẽ tự mở.","Ảnh chỉ được đọc trong trình duyệt này.","Đang đọc dữ liệu nhân vật…","Không tải được dữ liệu. Vui lòng thử lại.","Vui lòng mở trên máy tính."]
  };
  const scripts = new Map(), data = new Map();
  const asset = path => "./assets/character-qr-" + path + (path === "decode.js" ? "?v=20261223-front-back"
    : path === "details.js" ? "?v=20261223-front-back-sheet"
    : path === "skills/WW.json" ? "?v=20261223-ww-chains"
    : path.endsWith(".js") ? "?v=20261223-client-141" : "?v=20261220-wings");
  function script(path) {
    if (!scripts.has(path)) scripts.set(path, new Promise((resolve,reject) => {
      const node = document.createElement("script");
      node.src = asset(path + ".js");
      node.onload = resolve;
      node.onerror = () => { scripts.delete(path); node.remove(); reject(new Error(path)); };
      document.head.append(node);
    }));
    return scripts.get(path);
  }
  function read(path) {
    if (!data.has(path)) data.set(path, fetch(asset("skills/" + path + ".json"), {credentials:"omit"}).then(r => {
      if (!r.ok) throw new Error(path);
      return r.json();
    }).catch(error => { data.delete(path); throw error; }));
    return data.get(path);
  }
  function el(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = "cqr-" + cls;
    if (value != null) node.textContent = value;
    return node;
  }
  const button = (cls, value, click) => {
    const control = el("button", cls, value);
    control.type = "button";
    control.addEventListener("click",click);
    return control;
  };
  const lang = locale => locale === "vi" ? "vi-VN" : locale;
  const pageText = locale => ({title:copy[locale][0], subtitle:copy[locale][1]});
  let current, ticket = 0, drawing = 0, busy = false, dialog, page, snapshot, tab, guide, jobs;
  function close() {
    current = null;
    snapshot = null;
    busy = false;
    ticket++;
    drawing++;
    dialog?.close();
    dialog?.remove();
    dialog = null;
    page?.replaceChildren();
  }
  function status(message, error = false) {
    const line = dialog?.querySelector(".cqr-message") || page.querySelector(".cqr-message");
    if (!line) return;
    line.textContent = message;
    line.dataset.error = String(error);
    page.querySelector(".cqr-picker").setAttribute("aria-busy",String(busy));
  }
  async function show(file) {
    if (!current || busy || !file) return;
    const id = ++ticket;
    busy = true;
    status(copy[current][8]);
    try {
      await script("decode");
      if (id !== ticket) return;
      try {
        const decoded = await window.NotMeterCharacterQrDecode.decode(file);
        if (id !== ticket) return;
        snapshot = decoded;
      } catch {
        if (id === ticket) status(guide[lang(current)].Invalid,true);
        return;
      }
      tab = "profile";
      await Promise.all([script("details"),script("skills")]);
      if (id !== ticket) return;
      await present();
      if (id === ticket && dialog?.open) status("");
    } catch {
      if (id === ticket) status(copy[current][9],true);
    } finally {
      if (id === ticket) {
        busy = false;
        page.querySelector(".cqr-picker")?.setAttribute("aria-busy","false");
      }
    }
  }
  function imageInput() {
    const input = el("input");
    input.type = "file";
    input.accept = "image/png,image/jpeg,image/webp";
    input.hidden = true;
    input.addEventListener("change", () => {
      void show(input.files[0]);
      input.value = "";
    });
    return input;
  }
  function landing() {
    const words = copy[current], paths = guide[lang(current)];
    const head = el("header","heading");
    head.append(el("h2","title",words[0]), el("p","subtitle",words[1]));
    if (matchMedia("(pointer:coarse) and (hover:none)").matches) {
      page.replaceChildren(head,el("p","subtitle",words[10]));
      return;
    }
    const grid = el("div","landing"), picker = el("button","picker");
    picker.type = "button";
    const icon = el("span","finder");
    icon.innerHTML = '<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"><path d="M12 12h15v15H12zm25 0h15v15H37zM12 37h15v15H12z"/><path d="M36 34v10h8v9m8-1v-9m-3-7h-6m-7 17v-4"/><path stroke="var(--cq-accent)" d="M2 16V6q0-4 4-4h10m32 0h10q4 0 4 4v10m0 32v10q0 4-4 4H48m-32 0H6q-4 0-4-4V48"/></svg>';
    const input = imageInput();
    const paste = el("span","paste",words[3]);
    paste.append(el("kbd",null,"Ctrl + V"));
    const open = el("span","open",paths.OpenQr);
    open.prepend(actionIcon("open"));
    picker.append(icon,el("strong",null,words[2]),el("span","formats","PNG · JPEG · WebP"),open,paste);
    picker.addEventListener("click",() => { if (!busy) input.click(); });
    picker.ondragover = e => { e.preventDefault(); picker.classList.add("is-over"); };
    picker.ondragleave = () => picker.classList.remove("is-over");
    picker.ondrop = e => {
      e.preventDefault();
      picker.classList.remove("is-over");
      void show(e.dataTransfer.files[0]);
    };
    const help = el("aside","help"), steps = el("ol","steps");
    for (const name of [paths.Title,paths.Create,paths.CreateQr,paths.SaveQr]) steps.append(el("li",null,name));
    help.append(el("h3",null,words[4]),el("p",null,words[5]),steps,el("p",null,words[6]));
    grid.append(picker,help);
    const message = el("div","message",busy ? words[8] : "");
    message.setAttribute("role","status");
    page.replaceChildren(head,input,grid,message,el("p","local",words[7]));
  }
  document.addEventListener("paste", e => {
    if (!current || !page?.querySelector(".cqr-picker") || e.target.closest?.("input,textarea,[contenteditable]")) return;
    const image = Array.from(e.clipboardData?.files || []).find(file => file.type.startsWith("image/"));
    if (image) { e.preventDefault(); void show(image); }
  });
  async function activate(locale, jobName) {
    jobs = jobName;
    if (current === locale && guide) return;
    current = locale;
    page = document.getElementById("character-qr-root");
    try {
      guide ??= await read("guide");
      if (current !== locale) return;
      landing();
      if (snapshot && (dialog?.open || window.NotMeterCharacterQrSkills && window.NotMeterCharacterQrDetails)) await present();
    } catch {
      if (current === locale) page.replaceChildren(button("open",copy[locale][9],() => { current = null; void activate(locale,jobName); }));
    }
  }
  function server(profile) {
    const {Server,Region} = profile.Key;
    if (Region === "WW") {
      const row = window.NotMeterGlobalFieldBossCatalog?.serviceRegions.flatMap(r => r.servers).find(s => s.id === Server);
      return row?.names[current] || row?.names.en || profile.ServerName;
    }
    return window.NotMeterServerName?.(Server,current) || profile.ServerName;
  }
  function encounter(rank, region) {
    const local = window.NotMeterStatsLocalization;
    const global = window.NotMeterGlobalRanking;
    const map = region === "WW" && window.NotMeterGlobalRankingCatalog?.dungeons.find(d => d.mapId === rank.Map);
    const target = map && (map.targets?.find(b => b.code === rank.Mob) || map.bosses.find(b => b.code === rank.Mob));
    const dungeon = map ? global.label(map.names) + " (" + global.t(map.kind) + ")" : local.recordDungeon(rank.Dungeon);
    const boss = target ? global.label(target.names) : local.gameName(rank.Boss,"mob",rank.Mob);
    return [dungeon,boss].filter(Boolean).join(" · ");
  }
  const paths = {
    profile:"M6 5a4 4 0 1 0 8 0 4 4 0 1 0-8 0M2 19v-2c0-7 16-7 16 0v2",
    stats:"M2 19h16M4 15v-5h2v5zM9 15V2h2v13zM14 15V6h2v9z",
    quick:"M2 2h6v6H2zM12 2h6v6h-6zM2 12h6v6H2zM12 12h6v6h-6z",
    open:"M2 16V4q0-2 2-2h4l2 3h6q2 0 2 2M2 16l3-7h14l-3 8H3z",
    close:"M5 5l10 10M15 5 5 15"
  };
  const pictures = {pantheon:"Pantheon", wings:"Wings", insight:"Pet", boards:"Daevanion"};
  function actionIcon(key) {
    if (pictures[key]) {
      const img = el("img","tab-icon");
      img.src = "./assets/character-qr-tabs/" + pictures[key] + ".png";
      img.alt = "";
      return img;
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 20 20");
    svg.setAttribute("aria-hidden","true");
    const path = document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d",paths[key]);
    svg.append(path);
    return svg;
  }
  function jobMark(key) {
    if (!["검성","수호성","살성","궁성","마도성","정령성","치유성","호법성","권성"].includes(key.Job)) return;
    const job = el("img","job");
    job.src = "./assets/jobs/" + encodeURIComponent(key.Job) + ".png";
    job.alt = "";
    return job;
  }
  const displayName = (key,labels) => key.Name === "[Anonymous]" ? labels.Anonymous : key.Name;
  function identity(profile, labels, weekly) {
    const row = el("div","identity"), key = profile.Key;
    const mark = jobMark(key);
    if (mark) row.append(mark);
    const name = el("div","name"), subtitle = el("span"), encounters = [];
    name.append(el("h2",null,displayName(key,labels)),subtitle);
    row.append(name);
    function fact(title,value,style) {
      const group = el("div",style);
      group.append(el("span",null,title),el("strong",null,value));
      row.append(group);
      return group;
    }
    const cp = profile.CombatPower;
    const power = fact("CP", !cp ? "—" : cp >= 1000000 ? Math.floor(cp / 1000).toLocaleString(current) + "M" :
      cp >= 1000 ? +(cp / 1000).toFixed(1) + "K" : cp.toLocaleString(current),"cp");
    if (cp) power.title = "CP   " + cp.toLocaleString(current);
    fact(labels.ItemLevel,profile.ItemLevel.toLocaleString(current),"ilvl");
    const ranking = fact(labels.Weekly,weekly?.length ? "#" + Math.min(...weekly.map(r => r.Rank)) :
      weekly ? labels.NoRank : labels.NoCache,"rank");
    if (!weekly?.length) ranking.dataset.empty = "";
    if (weekly?.length) {
      const list = el("div","ranks");
      for (const r of weekly.toSorted((a,b) => a.Rank - b.Rank)) {
        const line = el("div"), label = el("span");
        line.append(el("b",null,"#" + r.Rank), label);
        encounters.push([label,r]);
        if (r.CpMinimum != null) line.append(el("small",null,r.CpMinimum.toLocaleString(current) + "+"));
        list.append(line);
      }
      ranking.tabIndex = 0;
      ranking.append(list);
    }
    const locale = current;
    function localize() {
      subtitle.textContent = [server(profile), jobs(key.Job)].filter(Boolean).join(" · ");
      for (const [label,r] of encounters) label.textContent = encounter(r,key.Region);
    }
    localize();
    void window.NotMeterStatsLocalization.ready().then(data => {
      if (data && row.isConnected && locale === current) localize();
    });
    return row;
  }
  async function present() {
    const draw = ++drawing, s = snapshot, locale = current, language = lang(locale);
    const info = window.NotMeterCharacterQrDetails, skills = window.NotMeterCharacterQrSkills;
    if (!s || !locale) return;
    let catalog;
    try {
      catalog = await skills.load(s,language,read);
    } catch {
      if (draw !== drawing || locale !== current) return;
      const retry = button("open",copy[locale][9],() => void present());
      const body = dialog?.querySelector(".cqr-content");
      if (body) {
        body.setAttribute("aria-busy","false");
        body.replaceChildren(retry);
      } else status(copy[locale][9],true);
      return;
    }
    if (draw !== drawing || locale !== current || s !== snapshot) return;
    const {labels,quick} = catalog;
    if (!dialog) {
      const view = el("dialog","popup");
      view.addEventListener("dragover", e => e.preventDefault());
      view.addEventListener("drop", e => {
        e.preventDefault();
        void show(e.dataTransfer.files[0]);
      });
      view.addEventListener("click", e => {
        if (e.target === view) {
          const box = view.getBoundingClientRect();
          if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) view.close();
        }
      });
      view.addEventListener("close",() => {
        if (dialog !== view) return;
        ticket++;
        drawing++;
        busy = false;
        snapshot = null;
        dialog = null;
        status("");
        view.remove();
        page.querySelector(".cqr-picker")?.focus({preventScroll:true});
      });
      document.body.append(view);
      dialog = view;
    }
    dialog.setAttribute("aria-label",labels.Info);
    const top = el("header","top"), languageMenu = el("select","locale");
    window.NotMeterI18n.syncSelect(languageMenu,locale);
    languageMenu.setAttribute("aria-label",document.getElementById("language-button")?.getAttribute("aria-label") || "Language");
    languageMenu.addEventListener("change", () => {
      const select = document.getElementById("language-button");
      select.value = languageMenu.value;
      select.dispatchEvent(new Event("change",{bubbles:true}));
    });
    const exit = button("close",null,() => dialog.close());
    exit.append(actionIcon("close"));
    exit.setAttribute("aria-label",labels.Close);
    const subject = el("div","subject"), mark = jobMark(s.Profile.Key);
    const regionLabel = s.Profile.Key.Region === "WW" ? "Global" : s.Profile.Key.Region;
    const stamp = [displayName(s.Profile.Key,labels), server(s.Profile)].filter(Boolean).join("   ·   ") + "   /   " + regionLabel;
    if (mark) subject.append(mark);
    subject.append(el("span",null,stamp));
    subject.title = stamp;
    top.append(el("strong",null,labels.Info),subject,languageMenu,exit);
    const banner = el("div","banner"), picker = imageInput();
    const another = button("another",guide[language].OpenQr,() => { if (!busy) picker.click(); });
    another.prepend(actionIcon("open"));
    const when = new Date(s.CreatedAt);
    const pad = n => String(n).padStart(2,"0");
    const time = el("time",null,when.getFullYear()+"-"+pad(when.getMonth()+1)+"-"+pad(when.getDate())+
      "  "+pad(when.getHours())+":"+pad(when.getMinutes()));
    time.dateTime = when.toISOString();
    const notice = el("div","notice");
    const message = el("div","message");
    message.setAttribute("role","status");
    notice.append(el("strong",null,labels.Banner),time,message);
    banner.append(notice,picker,another);
    const tabs = el("nav","tabs"), body = el("div","content");
    const items = [["profile",labels.Info]];
    for (const key of ["stats","pantheon","quick","wings","insight"]) {
      if (key === "quick") {
        if (s.QuickBar) items.push([key,quick.Title]);
      } else if (info.available(key,s)) items.push([key,info.label(key,language)]);
    }
    if (s.Profile.Daevanion?.length) items.push(["boards",labels.Title]);
    for (const [key,label] of items) {
      const b = button("tab",label,() => {
        if (tab === key) return;
        tab = key;
        void present();
      });
      b.dataset.tab = key;
      b.prepend(actionIcon(key));
      b.setAttribute("aria-pressed",String(key === tab));
      tabs.append(b);
    }
    dialog.replaceChildren(top,banner,tabs,body);
    dialog.dataset.tab = tab;
    if (!dialog.open) dialog.showModal();
    else tabs.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    const content = el("div","pane");
    body.append(content);
    body.setAttribute("aria-busy","true");
    try {
      if (tab === "profile") {
        const node = el("div","profile-skills");
        skills.profile(node,s,catalog);
        await window.NotMeterCharacterQrGear.render(content,s,language,node);
        if (draw === drawing) content.prepend(identity(s.Profile,labels,s.Weekly));
      } else if (tab === "quick") skills.quick(content,s,catalog,await info.using(language));
      else if (tab === "boards") {
        await script("boards");
        await window.NotMeterCharacterQrBoards.render(content,s,catalog);
      }
      else await info.render(content,tab,s,language);
    } catch {
      if (draw === drawing) content.replaceChildren(button("open",copy[locale][9],() => void present()));
    } finally { body.setAttribute("aria-busy","false"); }
  }
  window.NotMeterCharacterQr = Object.freeze({activate,close,pageText});
})();
