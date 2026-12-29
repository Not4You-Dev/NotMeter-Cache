(() => {
  const labels = {
    ko: [
      "그래픽카드 선택",
      "모델명 검색",
      "전체",
      "기타",
      "저사양 · 노트북 · 내장 그래픽",
      "일치하는 모델이 없습니다.",
      "검색어 지우기",
      "닫기",
    ],
    en: [
      "Choose a graphics card",
      "Search by model",
      "All",
      "Other",
      "Entry-level, laptop or integrated graphics",
      "No matching models.",
      "Clear search",
      "Close",
    ],
    zh: [
      "選擇顯示卡",
      "搜尋型號",
      "全部",
      "其他",
      "入門級、筆電或內建顯示卡",
      "找不到相符的型號。",
      "清除搜尋",
      "關閉",
    ],
    ja: [
      "グラフィックボードの選択",
      "モデル名で検索",
      "すべて",
      "その他",
      "低スペック・ノートPC・内蔵GPU",
      "一致するモデルがありません。",
      "検索をクリア",
      "閉じる",
    ],
    de: [
      "Grafikkarte auswählen",
      "Modell suchen",
      "Alle",
      "Sonstige",
      "Einsteiger-, Laptop- oder integrierte Grafik",
      "Keine passenden Modelle.",
      "Suche löschen",
      "Schließen",
    ],
    fr: [
      "Choisir une carte graphique",
      "Rechercher un modèle",
      "Toutes",
      "Autres",
      "Entrée de gamme, portable ou carte intégrée",
      "Aucun modèle correspondant.",
      "Effacer la recherche",
      "Fermer",
    ],
    es: [
      "Elegir tarjeta gráfica",
      "Buscar modelo",
      "Todas",
      "Otras",
      "Gama básica, portátil o integrada",
      "No hay modelos que coincidan.",
      "Borrar búsqueda",
      "Cerrar",
    ],
    pt: [
      "Escolher placa de vídeo",
      "Buscar modelo",
      "Todas",
      "Outras",
      "De entrada, de notebook ou integrada",
      "Nenhum modelo encontrado.",
      "Limpar busca",
      "Fechar",
    ],
    vi: [
      "Chọn card đồ họa",
      "Tìm theo tên mẫu",
      "Tất cả",
      "Khác",
      "Cấu hình thấp, laptop hoặc GPU tích hợp",
      "Không tìm thấy mẫu phù hợp.",
      "Xóa tìm kiếm",
      "Đóng",
    ],
    ru: [
      "Выберите видеокарту",
      "Поиск по модели",
      "Все",
      "Другие",
      "Начальный уровень, ноутбук или встроенная графика",
      "Совпадений нет.",
      "Очистить поиск",
      "Закрыть",
    ],
  };

  const compact = (value) =>
    value
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\s./_-]+/g, "");

  window.openOptimizationGpu = ({ profiles, selected, locale, onSelect, trigger }) => {
    if (document.querySelector("dialog.nm-gpu-picker[open]")) return;
    const language = (locale || document.documentElement.lang).split("-")[0].toLowerCase();
    const [title, placeholder, all, other, low, none, clear, close] = labels[language] || labels.en;
    const dialog = document.createElement("dialog");
    dialog.className = "nm-gpu-picker";
    dialog.setAttribute("aria-labelledby", "nm-gpu-title");
    dialog.innerHTML = `
      <div class="ng-head"><h2 id="nm-gpu-title">${title}</h2>
        <button type="button" class="ng-x" aria-label="${close}"></button></div>
      <div class="ng-tools">
        <div class="ng-search"><i aria-hidden="true"></i>
          <input type="text" inputmode="search" autocomplete="off" spellcheck="false" autofocus
            aria-label="${placeholder}" placeholder="${placeholder}">
          <button type="button" class="ng-x" aria-label="${clear}" hidden></button>
        </div>
        <div class="ng-filters" role="group" aria-label="${title}"></div>
      </div>
      <div class="ng-results"></div>`;
    const input = dialog.querySelector("input");
    const erase = dialog.querySelector(".ng-search button");
    const filters = dialog.querySelector(".ng-filters");
    const results = dialog.querySelector(".ng-results");
    const empty = document.createElement("p");
    empty.setAttribute("role", "status");
    empty.textContent = none;

    const vendors = ["NVIDIA GeForce", "AMD Radeon", other];
    const groups = vendors.map((name, index) => {
      const group = document.createElement("section");
      const heading = document.createElement("h3");
      const grid = document.createElement("div");
      heading.textContent = name;
      heading.id = "ng-group-" + index;
      group.setAttribute("aria-labelledby", heading.id);
      group.append(heading, grid);
      results.append(group);
      return { group, grid };
    });

    const rows = Object.entries(profiles).map(([id, profile]) => {
      const vendor = id === "low" ? 2 : id.startsWith("amd") ? 1 : 0;
      const option = document.createElement("button");
      option.type = "button";
      option.dataset.gpu = id;
      option.setAttribute("aria-pressed", String(id === selected));
      const name = document.createElement("span");
      name.textContent = id === "low" ? low : profile.label.replace(/ 이상|^Radeon /g, "").replace("/ RTX ", "/ ");
      const vram = document.createElement("small");
      vram.textContent =
        id === "low"
          ? "≤4 GB"
          : (profile.vram || "").replace(" 이상", "+").replace("GB~", "–").replace("GB", " GB");
      option.append(name, vram);
      groups[vendor].grid.append(option);
      const aliases = id === "amd7900" ? "7900 XT / 7900 XTX" : "";
      const terms = [vendors[vendor], name.textContent, vram.textContent, aliases].map(compact).join(" ");
      return { option, vendor, terms };
    });
    results.append(empty);
    let active = -1;

    function filter() {
      const terms = compact(input.value).replace(/^(?:nvidia|amd)?(?:geforce|radeon)?(?:gtx|rtx|rx)(?=\d)/, "");
      erase.hidden = !input.value;
      const visible = [0, 0, 0];
      for (const { option, vendor, terms: model } of rows) {
        option.hidden = (active !== -1 && active !== vendor) || !model.includes(terms);
        if (!option.hidden) visible[vendor]++;
      }
      groups.forEach(({ group }, index) => {
        group.hidden = !visible[index];
      });
      empty.hidden = visible.some(Boolean);
      results.scrollTop = 0;
    }

    [all, "NVIDIA", "AMD"].forEach((name, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = name;
      button.setAttribute("aria-pressed", String(!index));
      button.addEventListener("click", () => {
        active = index - 1;
        for (const item of filters.children) item.setAttribute("aria-pressed", String(item === button));
        filter();
      });
      filters.append(button);
    });
    input.addEventListener("input", filter);
    input.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      const options = results.querySelectorAll("button:not([hidden])");
      if (event.key === "ArrowDown") {
        event.preventDefault();
        options[0]?.focus();
      }
      if (event.key === "Enter" && options.length === 1) {
        event.preventDefault();
        options[0].click();
      }
    });
    erase.addEventListener("click", () => {
      input.value = "";
      filter();
      input.focus();
    });
    results.addEventListener("click", (event) => {
      const option = event.target.closest("button[data-gpu]");
      if (!option) return;
      dialog.close();
      onSelect(option.dataset.gpu);
    });
    dialog.querySelector(".ng-head button").addEventListener("click", () => dialog.close());
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (event) => {
      pressedOutside = event.target === dialog;
    });
    dialog.addEventListener("click", (event) => {
      if (pressedOutside && event.target === dialog) dialog.close();
    });
    dialog.addEventListener(
      "close",
      () => {
        dialog.remove();
        const origin = trigger?.isConnected ? trigger : document.getElementById("chooseGpu");
        origin?.focus({ preventScroll: true });
      },
      { once: true },
    );
    if (window.matchMedia("(pointer: coarse)").matches) input.removeAttribute("autofocus");
    document.body.append(dialog);
    filter();
    dialog.showModal();
    results.querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest" });
  };
})();
