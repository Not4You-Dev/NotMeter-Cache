(() => {
  "use strict";
  const copy = {
    "ko": {
      title: "캐릭터 QR", subtitle: "NotMeter에서 공유받은 QR 이미지를 열어 생성 당시의 장비, 스킬, 스탯을 확인하세요.",
      drop: "공유받은 QR 이미지를 여기에 끌어다 놓으세요.", paste: "이미지 붙여넣기", hint: "이미지를 복사한 뒤 이 화면에서 Ctrl + V를 누르세요.",
      create: "내 캐릭터 QR 만들기", guide: "QR 만드는 법", local: "이미지는 이 브라우저에서만 읽습니다.",
      loading: "캐릭터 정보를 읽고 있습니다…", error: "자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.",
      demo: "예시 캐릭터 보기", sample: "예시 캐릭터", shared: "공유 캐릭터 정보",
      created: "QR 생성", power: "전투력", weekly: "주간 순위"
    },
    "en": {
      title: "Character QR", subtitle: "Open a NotMeter QR image to see the character’s equipment, skills and stats at the time of sharing.",
      drop: "Drop a shared QR image here.", paste: "Paste image", hint: "Copy the image and press Ctrl + V on this page.",
      create: "Create my character QR", guide: "Create a QR image", local: "Your browser reads the image locally.",
      loading: "Reading character data…", error: "Couldn’t load the data. Please try again.",
      demo: "View example", sample: "Example character", shared: "Shared character",
      created: "QR created", power: "Combat Power", weekly: "Weekly rank"
    },
    "zh-TW": {
      title: "角色 QR 碼", subtitle: "開啟 NotMeter 分享的 QR 圖片，查看建立時的裝備、技能與能力值。",
      drop: "將分享的 QR 圖片拖曳到這裡。", paste: "貼上圖片", hint: "請複製圖片，然後在本頁按 Ctrl + V。",
      create: "建立我的角色 QR 碼", guide: "如何建立 QR 圖片", local: "圖片僅在此瀏覽器中讀取。",
      loading: "正在讀取角色資訊…", error: "無法載入資料，請稍後再試。",
      demo: "查看範例角色", sample: "範例角色", shared: "分享的角色資訊",
      created: "QR 建立時間", power: "戰鬥力", weekly: "本週排名"
    },
    "ja-JP": {
      title: "キャラクターQR", subtitle: "NotMeterで共有されたQR画像を開くと、作成時の装備・スキル・ステータスを確認できます。",
      drop: "共有されたQR画像をここにドロップしてください。", paste: "画像を貼り付け", hint: "画像をコピーし、この画面でCtrl + Vを押してください。",
      create: "自分のキャラクターQRを作成", guide: "QR画像の作り方", local: "画像はこのブラウザ内でのみ読み取ります。",
      loading: "キャラクター情報を読み取り中…", error: "データを読み込めません。もう一度お試しください。",
      demo: "サンプルを見る", sample: "サンプルキャラクター", shared: "共有キャラクター情報",
      created: "QR作成日時", power: "戦闘力", weekly: "週間順位"
    },
    "de-DE": {
      title: "Charakter-QR", subtitle: "Öffne ein QR-Bild aus NotMeter, um Ausrüstung, Fertigkeiten und Werte zum Zeitpunkt der Freigabe zu sehen.",
      drop: "Geteiltes QR-Bild hier ablegen.", paste: "Bild einfügen", hint: "Bild kopieren und auf dieser Seite Strg + V drücken.",
      create: "Eigenen QR-Code erstellen", guide: "QR-Bild erstellen", local: "Das Bild wird lokal im Browser gelesen.",
      loading: "Charakterdaten werden gelesen…", error: "Laden fehlgeschlagen. Bitte versuche es erneut.",
      demo: "Beispiel ansehen", sample: "Beispielcharakter", shared: "Geteilter Charakter",
      created: "QR erstellt", power: "Kampfkraft", weekly: "Wochenrang"
    },
    "fr-FR": {
      title: "QR du personnage", subtitle: "Ouvrez une image QR NotMeter pour voir l’équipement, les compétences et les stats au moment du partage.",
      drop: "Déposez ici l’image QR partagée.", paste: "Coller l’image", hint: "Copiez l’image et appuyez sur Ctrl + V sur cette page.",
      create: "Créer mon code QR", guide: "Créer une image QR", local: "L’image est lue localement dans votre navigateur.",
      loading: "Lecture des données du personnage…", error: "Impossible de charger les données. Réessayez.",
      demo: "Voir un exemple", sample: "Personnage exemple", shared: "Personnage partagé",
      created: "QR créé le", power: "Puissance de combat", weekly: "Rang hebdomadaire"
    },
    "es-ES": {
      title: "QR de personaje", subtitle: "Abre una imagen QR de NotMeter para ver el equipo, las habilidades y los atributos al compartirla.",
      drop: "Arrastra aquí la imagen QR compartida.", paste: "Pegar imagen", hint: "Copia la imagen y pulsa Ctrl + V en esta página.",
      create: "Crear mi código QR", guide: "Crear una imagen QR", local: "La imagen se lee en tu navegador.",
      loading: "Leyendo datos del personaje…", error: "No se pudieron cargar los datos. Inténtalo de nuevo.",
      demo: "Ver ejemplo", sample: "Personaje de ejemplo", shared: "Personaje compartido",
      created: "QR creado", power: "Poder de combate", weekly: "Puesto semanal"
    },
    "pt-BR": {
      title: "QR do personagem", subtitle: "Abra uma imagem QR do NotMeter para ver os equipamentos, habilidades e atributos no momento do compartilhamento.",
      drop: "Arraste a imagem QR compartilhada para cá.", paste: "Colar imagem", hint: "Copie a imagem e pressione Ctrl + V nesta página.",
      create: "Criar meu código QR", guide: "Criar uma imagem QR", local: "A imagem é lida localmente no navegador.",
      loading: "Lendo dados do personagem…", error: "Falha ao carregar os dados. Tente novamente.",
      demo: "Ver exemplo", sample: "Personagem de exemplo", shared: "Personagem compartilhado",
      created: "QR criado em", power: "Poder de combate", weekly: "Posição semanal"
    },
    "ru-RU": {
      title: "QR персонажа", subtitle: "Откройте QR-изображение из NotMeter, чтобы увидеть снаряжение, умения и характеристики на момент создания кода.",
      drop: "Перетащите сюда полученное QR-изображение.", paste: "Вставить изображение", hint: "Скопируйте изображение и нажмите Ctrl + V на этой странице.",
      create: "Создать свой QR-код", guide: "Как создать QR-изображение", local: "Изображение обрабатывается в браузере.",
      loading: "Чтение данных персонажа…", error: "Не удалось загрузить данные. Повторите попытку.",
      demo: "Посмотреть пример", sample: "Пример персонажа", shared: "Данные персонажа",
      created: "QR создан", power: "Боевая мощь", weekly: "Место за неделю"
    },
    "vi": {
      title: "QR nhân vật", subtitle: "Mở ảnh QR từ NotMeter để xem trang bị, kỹ năng và chỉ số tại thời điểm chia sẻ.",
      drop: "Thả ảnh QR được chia sẻ vào đây.", paste: "Dán ảnh", hint: "Sao chép ảnh rồi nhấn Ctrl + V trên trang này.",
      create: "Tạo mã QR nhân vật", guide: "Cách tạo ảnh QR", local: "Ảnh chỉ được đọc trong trình duyệt này.",
      loading: "Đang đọc dữ liệu nhân vật…", error: "Không tải được dữ liệu. Vui lòng thử lại.",
      demo: "Xem ví dụ", sample: "Nhân vật mẫu", shared: "Nhân vật được chia sẻ",
      created: "Tạo QR lúc", power: "Lực chiến", weekly: "Hạng tuần"
    }
  };
  const scripts = new Map(), data = new Map();
  const asset = path => "./assets/character-qr-" + path + (path === "decode.js" ? "?v=20261223-front-back"
    : path === "skills.js" ? "?v=20261228-qr-inline"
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
  const pageText = locale => ({title:copy[locale].title, subtitle:copy[locale].subtitle});
  function openGuide() {
    if (page.querySelector(".cqr-guide[open]")) return;
    const labels = guide[lang(current)];
    const names = [labels.Title, labels.Create, labels.CreateQr, labels.SaveQr];
    const words = {
      ko: ["이전","다음","처음부터","닫기","캐릭터 정보","코드 불러오기","닉네임 공유","코드 만들고 복사",
        "미터기에서 내 캐릭터를 열고 상단의 공유 버튼을 누르세요.","공유 창에서 코드 만들기를 선택하고 닉네임을 공개할지 정하세요.","QR 이미지 만들기를 누르면 오른쪽에 공유할 이미지가 표시됩니다.","원본 이미지를 저장해 전달하세요. 복사한 이미지는 바로 붙여넣을 수 있습니다."],
      en: ["Back","Next","Start over","Close","Character info","Load code","Share nickname","Create and copy code",
        "Open your character in NotMeter and click the share button at the top.","Select Create code and choose whether to share your nickname.","Click Create QR image to display the image on the right.","Save and send the original image, or copy it and paste it directly."],
      "zh-TW": ["上一步","下一步","重新開始","關閉","角色資訊","匯入代碼","分享暱稱","建立並複製代碼",
        "在 NotMeter 開啟自己的角色，點選上方的分享按鈕。","選擇「建立代碼」，並決定是否分享暱稱。","點選「建立 QR 圖片」後，右側會顯示可分享的圖片。","儲存並傳送原圖，或複製圖片後直接貼上。"],
      "ja-JP": ["前へ","次へ","最初から","閉じる","キャラクター情報","コード読込","名前を共有","作成してコピー",
        "NotMeter で自分のキャラクターを開き、上部の共有ボタンを押します。","「コード作成」を選び、名前を共有するか決めます。","「QR画像を作成」を押すと、右側に画像が表示されます。","元の画像を保存して送信するか、コピーしてそのまま貼り付けます。"],
      "de-DE": ["Zurück","Weiter","Von vorn","Schließen","Charakterinfo","Code laden","Namen teilen","Erstellen und kopieren",
        "Öffne deinen Charakter in NotMeter und klicke oben auf die Schaltfläche zum Teilen.","Wähle „Code erstellen“ und entscheide, ob du deinen Namen teilen möchtest.","Klicke auf „QR-Bild erstellen“. Das Bild erscheint rechts.","Speichere und versende das Originalbild oder kopiere es und füge es direkt ein."],
      "fr-FR": ["Retour","Suivant","Recommencer","Fermer","Personnage","Importer un code","Partager le pseudo","Créer et copier",
        "Ouvrez votre personnage dans NotMeter et cliquez sur le bouton de partage en haut.","Sélectionnez « Créer un code » et indiquez si vous souhaitez partager votre pseudo.","Cliquez sur « Créer un code QR » pour afficher l’image à droite.","Enregistrez et envoyez l’image originale ou copiez-la pour la coller directement."],
      "es-ES": ["Anterior","Siguiente","Reiniciar","Cerrar","Personaje","Cargar código","Compartir nombre","Crear y copiar",
        "Abre tu personaje en NotMeter y pulsa el botón de compartir de la parte superior.","Selecciona «Crear código» y decide si quieres compartir tu nombre.","Pulsa «Crear imagen QR» para ver la imagen a la derecha.","Guarda y envía la imagen original o cópiala y pégala directamente."],
      "pt-BR": ["Voltar","Próximo","Recomeçar","Fechar","Personagem","Carregar código","Compartilhar nome","Criar e copiar",
        "Abra seu personagem no NotMeter e clique no botão de compartilhar na parte superior.","Selecione “Criar código” e escolha se deseja compartilhar seu nome.","Clique em “Criar imagem QR” para ver a imagem à direita.","Salve e envie a imagem original ou copie e cole diretamente."],
      "ru-RU": ["Назад","Далее","Сначала","Закрыть","Персонаж","Загрузить код","Показывать имя","Создать и скопировать",
        "Откройте своего персонажа в NotMeter и нажмите кнопку «Поделиться» вверху.","Выберите «Создать код» и решите, показывать ли имя.","Нажмите «Создать QR-код». Изображение появится справа.","Сохраните и отправьте исходное изображение или скопируйте его и вставьте напрямую."],
      vi: ["Quay lại","Tiếp","Từ đầu","Đóng","Nhân vật","Nhập mã","Chia sẻ tên nhân vật","Tạo và sao chép",
        "Mở nhân vật của bạn trong NotMeter và nhấn nút chia sẻ ở trên cùng.","Chọn “Tạo mã” và quyết định có chia sẻ tên nhân vật hay không.","Nhấn “Tạo ảnh QR” để ảnh xuất hiện bên phải.","Lưu và gửi ảnh gốc hoặc sao chép rồi dán trực tiếp."]
    }[current];
    const view = el("dialog","guide");
    const title = copy[current].create;
    view.setAttribute("aria-label",title);
    const exit = button("guide-close",null,() => view.close());
    exit.setAttribute("aria-label",words[3]);
    exit.append(actionIcon("close"));
    const heading = el("div","guide-heading"), count = el("span");
    heading.append(el("h2",null,title),count,exit);
    const steps = el("div","guide-steps"), picture = el("div","guide-picture");
    picture.setAttribute("aria-hidden","true");
    const text = el("div","guide-text"), actions = el("div","guide-actions");
    text.setAttribute("aria-live","polite");
    text.setAttribute("aria-atomic","true");
    let step = 0;
    const back = button("guide-back",words[0],() => select(step - 1));
    const next = button("guide-next",null,() => select((step + 1) % names.length));
    actions.append(back,next);
    names.forEach((name,i) => {
      const jump = button("guide-jump",null,() => select(i));
      jump.setAttribute("aria-label",name);
      steps.append(jump);
    });
    function image(src) {
      const img = el("img");
      img.alt = "";
      img.src = src;
      img.referrerPolicy = "no-referrer";
      return img;
    }
    function draw() {
      const frame = el("div","guide-frame"), bar = el("div","guide-bar"), body = el("div","guide-body");
      bar.append(image("./assets/notmeter-icon.png"),el("strong",null,step ? labels.Title : words[4]));
      if (!step) {
        bar.append(el("b","guide-target",labels.Title));
        const player = el("div","guide-player"), cp = el("span"), items = el("div","guide-gear");
        cp.append(image("./assets/combat-power.png"),"1127M");
        player.append(image("./assets/jobs/검성.png"),"Not4You",el("small",null,window.NotMeterServerName?.(1001,current) || "시엘"),cp);
        const gear = ["WP_GS_0117_T05","Weapon_Guarder_0117_T05","GM_0079_T06_Helmet","GM_0079_T06_Shoulder","Equip_AR_L_Gerod_01_Torso","Equip_AR_L_Gerod_01_Pants","Equip_AR_L_Gerod_01_Gloves"];
        gear.forEach((icon,i) => {
          const slot = el("div");
          slot.append(image("https://assets.playnccdn.com/static-aion2-gamedata/resources/Icon_" + icon + ".png"),el("b",null,i < 2 ? "+20" : "+15"));
          items.append(slot);
        });
        body.append(player,items);
      } else {
        const tabs = el("div","guide-options");
        tabs.append(el("b",step === 1 ? "guide-target" : null,labels.Create),el("b",null,words[5]));
        body.append(tabs);
        if (step === 3) {
          const save = el("div","guide-save"), menu = el("span",null,labels.CopyQr);
          menu.append(el("b","guide-target",labels.SaveQr));
          save.append(image("./assets/character-qr-example.png"),menu);
          body.append(save);
        } else {
          const buttons = el("div","guide-options");
          buttons.append(el("b",null,words[7]),el("b",step === 2 ? "guide-target" : null,labels.CreateQr));
          body.append(el("div","guide-check",words[6]),buttons);
        }
      }
      bar.append(actionIcon("close"));
      frame.append(bar,body);
      picture.replaceChildren(frame);
    }
    function select(i) {
      step = i;
      count.replaceChildren(String(step + 1),el("i",null,"/"),String(names.length));
      Array.from(steps.children).forEach((jump,index) => {
        jump.classList.toggle("is-lit",index <= step);
        if (index === step) jump.setAttribute("aria-current","step");
        else jump.removeAttribute("aria-current");
      });
      draw();
      const name = el("strong",null,names[step]);
      name.prepend(el("span",null,String(step + 1).padStart(2,"0")));
      text.replaceChildren(name,el("p",null,words[8 + step]));
      if (!step && document.activeElement === back) next.focus({preventScroll:true});
      back.disabled = !step;
      next.classList.toggle("is-restart",step === names.length - 1);
      next.textContent = words[step === names.length - 1 ? 2 : 1];
    }
    view.append(heading,steps,picture,text,actions);
    view.addEventListener("close",() => view.remove(),{once:true});
    view.addEventListener("click",e => {
      if (e.target !== view) return;
      const box = view.getBoundingClientRect();
      if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) view.close();
    });
    select(0);
    page.append(view);
    view.showModal();
  }

  let current, ticket = 0, drawing = 0, busy = false, page, snapshot, tab, guide, jobs, example = false;
  function reset() {
    snapshot = null;
    example = false;
    busy = false;
    ticket++;
    drawing++;
    page?.classList.remove("is-over");
    page?.querySelector("dialog[open]")?.close();
    page?.replaceChildren();
  }
  function close() {
    current = null;
    reset();
  }
  function back() {
    reset();
    landing();
    window.scrollTo(0,0);
    page.querySelector(".cqr-open").focus({preventScroll:true});
  }
  function status(message, error = false) {
    const line = page.querySelector(".cqr-message");
    if (!line) return;
    if (message !== undefined) {
      line.textContent = message;
      line.dataset.error = String(error);
    }
    page.querySelector(".cqr-picker").setAttribute("aria-busy",String(busy));
    for (const control of page.querySelectorAll(".cqr-actions button,.cqr-example")) control.disabled = busy;
  }
  async function show(file, demo = false) {
    if (!current || busy || (!file && !demo)) return;
    const id = ++ticket;
    busy = true;
    status(copy[current].loading);
    try {
      if (demo) {
        const response = await fetch("./assets/character-qr-example.png", {credentials:"omit"});
        if (!response.ok) throw new Error("example");
        file = await response.blob();
      }
      await script("decode");
      if (id !== ticket) return;
      let decoded;
      try {
        decoded = await window.NotMeterCharacterQrDecode.decode(file);
      } catch {
        if (id === ticket) status(guide[lang(current)].Invalid,true);
        return;
      }
      if (id !== ticket) return;
      await Promise.all([script("details"),script("skills")]);
      if (id !== ticket) return;
      const language = lang(current);
      const catalog = await window.NotMeterCharacterQrSkills.load(decoded,language,read);
      if (id !== ticket) return;
      snapshot = decoded;
      example = demo;
      tab = "profile";
      landing();
      window.scrollTo(0,0);
      await present(language === lang(current) ? catalog : null);
    } catch {
      if (id === ticket) status(copy[current].error,true);
    } finally {
      if (id === ticket) {
        busy = false;
        status(page.querySelector(".cqr-message")?.dataset.error === "true" ? undefined : "");
      }
    }
  }
  async function pasteImage() {
    const id = ticket;
    try {
      for (const item of await navigator.clipboard.read()) {
        const format = item.types.find(t => t.startsWith("image/"));
        if (!format) continue;
        const image = await item.getType(format);
        if (id === ticket) void show(image);
        return;
      }
    } catch {}
    if (id === ticket) status(copy[current].hint,true);
  }
  function landing() {
    const text = copy[current], compact = !!snapshot;
    page.classList.toggle("has-result",compact);
    const input = el("input");
    input.type = "file";
    input.accept = "image/png,image/jpeg,image/webp";
    input.hidden = true;
    input.addEventListener("change", () => {
      void show(input.files[0]);
      input.value = "";
    });
    const choose = () => { if (!busy) input.click(); };
    const picker = el("div","picker"), actions = el("div","actions");
    const open = button("open",guide[lang(current)].OpenQr,choose);
    const paste = button("paste",text.paste,pasteImage);
    open.prepend(actionIcon("open"));
    paste.prepend(actionIcon("paste"));
    paste.append(el("kbd",null,"Ctrl + V"));
    actions.append(open,paste);
    picker.addEventListener("click",e => { if (!e.target.closest("button")) choose(); });
    const title = el("h2","title",text.title), formats = el("span","formats");
    formats.append("PNG",el("i"),"JPEG",el("i"),"WebP");
    const privacy = el("span","local",text.local);
    privacy.prepend(actionIcon("lock"));
    const help = button("help",compact ? text.guide : text.create,openGuide);
    help.prepend(actionIcon("book"));
    help.append(actionIcon("next"));
    const message = el("div","message",busy ? text.loading : "");
    message.setAttribute("role","status");
    if (compact) {
      const header = el("div","heading"), drop = el("div","drop"), hint = el("div","hint"), note = el("div","note");
      header.append(title,help);
      note.append(formats,privacy);
      hint.append(el("b",null,current === "ko" ? "공유받은 QR 이미지를 끌어다 놓으세요" : text.drop),note);
      drop.append(actionIcon("scan"),hint);
      picker.append(drop,actions);
      page.replaceChildren(input,header,picker,message,el("section","result"));
    } else {
      const sky = el("div","sky"), icon = el("span","finder"), links = el("div","tools");
      icon.append(actionIcon("qr"));
      sky.append(icon,title,el("p","lead",text.drop),actions,formats);
      picker.append(sky);
      const demo = button("example",text.demo,() => void show(null,true));
      demo.prepend(actionIcon("eye"));
      demo.append(actionIcon("next"));
      links.append(help,el("span"),demo);
      page.replaceChildren(input,picker,message,links,privacy);
    }
    status(message.textContent);
  }
  function acceptsInput() {
    return current && page?.querySelector(".cqr-picker") && !document.querySelector("dialog[open]");
  }
  document.addEventListener("paste",e => {
    if (!acceptsInput() || e.target.closest?.("input,textarea,[contenteditable]")) return;
    const image = Array.from(e.clipboardData?.files || []).find(file => file.type.startsWith("image/"));
    if (image) { e.preventDefault(); void show(image); }
  });
  document.addEventListener("dragover",e => {
    if (!acceptsInput() || !e.dataTransfer.types.includes("Files")) return;
    e.preventDefault();
    page.classList.add("is-over");
  });
  document.addEventListener("dragleave",e => {
    if (current && !e.relatedTarget) page.classList.remove("is-over");
  });
  document.addEventListener("drop",e => {
    if (!current) return;
    page.classList.remove("is-over");
    if (!e.dataTransfer.files.length || !acceptsInput()) return;
    e.preventDefault();
    void show(e.dataTransfer.files[0]);
  });
  document.addEventListener("keydown",e => {
    if (e.key !== "Escape" || e.defaultPrevented || !snapshot || !acceptsInput()) return;
    if (!e.target.closest?.("input,textarea,select,[contenteditable]") && !page.querySelector(".cqg-tooltip,.cqs-tooltip,.cqb-layout.is-large")) back();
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
      if (snapshot) await present();
    } catch {
      if (current === locale) page.replaceChildren(button("open",copy[locale].error,() => { current = null; void activate(locale,jobName); }));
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
    open:"M2 16V4q0-2 2-2h4l2 3h6q2 0 2 2M2 16l3-7h14l-3 8H4q-2 0-2-1",
    qr:"M2 2h5v5H2zM13 2h5v5h-5zM2 13h5v5H2zM10 2v3m0 3v2H7m-5 0h2m9 0h1m4 0v3h-3m-5 0v2h3v3m-3 0h.1m6 0h2v-2",
    paste:"M6 3H4q-2 0-2 2v11q0 2 2 2h4M14 3h1q2 0 2 2v2M6 2h7v3H6zM10 10h6l2 2v6h-8z",
    lock:"M5 8V6a5 5 0 0 1 10 0v2M4 8h12q2 0 2 2v6q0 2-2 2H4q-2 0-2-2v-6q0-2 2-2ZM10 12v2",
    eye:"M1 10q9-14 18 0Q10 24 1 10ZM7 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
    book:"M10 5Q6 2 1 3v13q5-1 9 2 4-3 9-2V3q-5-1-9 2v13",
    next:"M8 5l5 5-5 5",
    scan:"M2 6V4q0-2 2-2h2m8 0h2q2 0 2 2v2m0 8v2q0 2-2 2h-2m-8 0H4q-2 0-2-2v-2M6 6h3v3H6zM12 6h2v2h-2zM6 12h2v2H6zM11 11h2v2h1",
    clock:"M10 2a8 8 0 1 0 0 16 8 8 0 1 0 0-16M10 5v5l3 2",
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
    const power = fact(copy[current].power, !cp ? "—" : cp >= 1000000 ? Math.floor(cp / 1000) + "M" :
      cp >= 1000 ? +(cp / 1000).toFixed(1) + "K" : cp.toLocaleString(current),"cp");
    if (cp) power.title = "CP   " + cp.toLocaleString(current);
    fact(labels.ItemLevel,profile.ItemLevel.toLocaleString(current),"ilvl");
    const rankLabel = n => current === "ko" ? n + "위" : "#" + n;
    const ranking = fact(copy[current].weekly,weekly?.length ? rankLabel(Math.min(...weekly.map(r => r.Rank))) :
      weekly ? labels.NoRank : labels.NoCache,"rank");
    if (!weekly?.length) ranking.dataset.empty = "";
    if (weekly?.length) {
      const list = el("div","ranks");
      for (const r of weekly.toSorted((a,b) => a.Rank - b.Rank)) {
        const line = el("div"), label = el("span");
        line.append(el("b",null,rankLabel(r.Rank)), label);
        encounters.push([label,r]);
        if (r.CpMinimum != null) line.append(el("small",null,r.CpMinimum.toLocaleString(current) + "+"));
        list.append(line);
      }
      ranking.tabIndex = 0;
      ranking.append(list);
    }
    const locale = current;
    function localize() {
      subtitle.textContent = [jobs(key.Job), server(profile), current === "ko" ? {KR:"한국",TW:"대만",WW:"글로벌"}[key.Region] : key.Region === "WW" ? "Global" : key.Region].filter(Boolean).join(" · ");
      for (const [label,r] of encounters) label.textContent = encounter(r,key.Region);
    }
    localize();
    void window.NotMeterStatsLocalization.ready().then(data => {
      if (data && row.isConnected && locale === current) localize();
    });
    return row;
  }

  async function present(loaded = null) {
    const draw = ++drawing, s = snapshot, locale = current, language = lang(locale);
    const info = window.NotMeterCharacterQrDetails, skills = window.NotMeterCharacterQrSkills;
    const view = page.querySelector(".cqr-result");
    if (!s || !locale || !view) return;
    const retry = () => button("open",copy[locale].error,() => void present());
    let catalog;
    try {
      catalog = loaded || await skills.load(s,language,read);
    } catch {
      if (draw === drawing && locale === current) view.replaceChildren(retry());
      return;
    }
    if (draw !== drawing || locale !== current || s !== snapshot) return;
    const {labels,quick} = catalog, text = copy[current];
    const top = el("div","top"), stamp = el("div","stamp");
    const exit = button("close",null,back);
    exit.append(actionIcon("close"));
    exit.setAttribute("aria-label",labels.Close);
    const when = new Date(s.CreatedAt);
    const pad = n => String(n).padStart(2,"0");
    const date = when.toLocaleDateString(current,{year:"numeric",month:"2-digit",day:"2-digit"});
    const time = el("time",null,date+" "+pad(when.getHours())+":"+pad(when.getMinutes()));
    time.dateTime = when.toISOString();
    stamp.append(actionIcon("clock"),el("span",null,text.created),time);
    top.append(el("strong",null,example ? text.sample : text.shared));
    if (!example) top.append(el("span","subject",displayName(s.Profile.Key,labels)));
    top.append(stamp,exit);
    view.setAttribute("aria-label",example ? text.sample : text.shared);
    const tabs = el("div","tabs"), body = el("div","content");
    tabs.setAttribute("role","group");
    tabs.setAttribute("aria-label",labels.Info);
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
    const previous = view.querySelector(".cqr-tabs");
    view.replaceChildren(top,tabs,body);
    view.dataset.tab = tab;
    if (previous) tabs.scrollLeft = previous.scrollLeft;
    const selected = tabs.querySelector('[aria-pressed="true"]');
    if (previous) selected?.focus({preventScroll:true});
    if (selected) {
      const left = selected.offsetLeft, right = left + selected.offsetWidth;
      if (left < tabs.scrollLeft) tabs.scrollLeft = left;
      else if (right > tabs.scrollLeft + tabs.clientWidth) tabs.scrollLeft = right - tabs.clientWidth;
    }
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
      if (draw === drawing) content.replaceChildren(retry());
    } finally { body.setAttribute("aria-busy","false"); }
  }
  window.NotMeterCharacterQr = Object.freeze({activate,close,pageText});
})();
