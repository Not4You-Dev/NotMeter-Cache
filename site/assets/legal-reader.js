(() => {
  "use strict";

  const main = document.querySelector("main.legal-shell");
  if (!main || !globalThis.NotMeterLegalContent || !globalThis.HTMLDialogElement?.prototype.showModal) return;
  const find = selector => main.querySelector(selector);
  const language = find("#legal-language");
  const contents = find("#legal-contents");
  const originalToc = find(".legal-toc");
  const date = find("#legal-date");
  const operator = find("#legal-operator");
  const actions = {
    ko: ["목차", "문서 내 검색", "일치하는 항목이 없습니다.", "닫기", "글자 크게", "기본 글자 크기", "문서 링크 복사", "조항 링크 복사", "인쇄", "링크를 복사했습니다.", "맨 위로", "관련 기관 및 서비스"],
    en: ["Contents", "Search this document", "No matching sections.", "Close", "Larger text", "Default text size", "Copy document link", "Copy section link", "Print", "Link copied.", "Back to top", "Related services and organizations"],
    "zh-TW": ["目錄", "搜尋文件", "找不到符合的項目。", "關閉", "放大文字", "預設文字大小", "複製文件連結", "複製章節連結", "列印", "已複製連結。", "回到頂端", "相關機構與服務"],
    vi: ["Mục lục", "Tìm trong tài liệu", "Không có mục phù hợp.", "Đóng", "Phóng to chữ", "Cỡ chữ mặc định", "Sao chép liên kết tài liệu", "Sao chép liên kết mục", "In", "Đã sao chép liên kết.", "Về đầu trang", "Tổ chức và dịch vụ liên quan"],
    "ja-JP": ["目次", "文書内を検索", "該当する項目がありません。", "閉じる", "文字を拡大", "標準の文字サイズ", "文書のリンクをコピー", "項目のリンクをコピー", "印刷", "リンクをコピーしました。", "先頭へ", "関連機関とサービス"],
    "de-DE": ["Inhalt", "Dokument durchsuchen", "Keine passenden Abschnitte.", "Schließen", "Text vergrößern", "Standardgröße", "Dokumentlink kopieren", "Abschnittslink kopieren", "Drucken", "Link kopiert.", "Nach oben", "Organisationen und Dienste"],
    "fr-FR": ["Sommaire", "Rechercher dans ce document", "Aucune section trouvée.", "Fermer", "Agrandir le texte", "Taille par défaut", "Copier le lien du document", "Copier le lien de la section", "Imprimer", "Lien copié.", "Haut de page", "Organismes et services associés"],
    "es-ES": ["Índice", "Buscar en el documento", "No se encontraron secciones.", "Cerrar", "Aumentar texto", "Tamaño original", "Copiar enlace del documento", "Copiar enlace de la sección", "Imprimir", "Enlace copiado.", "Volver arriba", "Organizaciones y servicios relacionados"],
    "pt-BR": ["Índice", "Pesquisar no documento", "Nenhuma seção encontrada.", "Fechar", "Aumentar texto", "Tamanho padrão", "Copiar link do documento", "Copiar link da seção", "Imprimir", "Link copiado.", "Voltar ao topo", "Organizações e serviços relacionados"],
    "ru-RU": ["Разделы", "Поиск по документу", "Разделы не найдены.", "Закрыть", "Увеличить текст", "Обычный размер", "Копировать ссылку на документ", "Копировать ссылку на раздел", "Печать", "Ссылка скопирована.", "Наверх", "Организации и сервисы"],
  };
  const icons = {
    calendar: "M8 2v4m8-4v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01M5 4h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Z",
    list: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13",
    down: "m6 9 6 6 6-6",
    right: "m9 18 6-6-6-6",
    link: "M9 7H7a5 5 0 0 0 0 10h2m6-10h2a5 5 0 0 1 0 10h-2M8 12h8",
    print: "M6 9V3h12v6M6 17H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M6 14h12v7H6zM18 11.5h.01",
    search: "M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-2.3 5.7L22 22",
    close: "m6 6 12 12M6 18 18 6",
    up: "M12 20V4m-7 7 7-7 7 7",
    back: "M20 12H4m7-7-7 7 7 7",
    external: "M7 17 17 7M7 7h10v10",
    mail: "M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm-2 3 10 6 10-6",
    chat: "M3 21l1.7-4.2A9 9 0 1 1 8 20Z",
    check: "m5 12 4 4L19 6",
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key]}"/></svg>`;
  const number = value => String(value).padStart(2, "0");
  const element = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const describe = (node, label) => {
    node.setAttribute("aria-label", label);
    node.title = label;
  };

  originalToc.insertAdjacentHTML("beforebegin", `
    <div class="legal-tools">
      <button type="button" class="legal-open" aria-haspopup="dialog" aria-controls="legal-index">
        ${icon("list")}<span></span><b><span></span> <i>/</i> <span></span></b>${icon("down")}
      </button>
      <div class="legal-actions">
        <button type="button" class="legal-scale" aria-pressed="false"><span></span><span></span></button>
        <button type="button" class="legal-share">${icon("link")}</button>
        <button type="button" class="legal-print">${icon("print")}</button>
      </div>
    </div>
    <dialog id="legal-index" aria-labelledby="legal-index-title">
      <div class="legal-index-body">
        <div class="legal-index-top"><strong id="legal-index-title"></strong><button type="button" autofocus>${icon("close")}</button></div>
        <label class="legal-search">${icon("search")}<input type="search" autocomplete="off"><kbd>/</kbd></label>
        <p role="status" hidden></p>
      </div>
    </dialog>
    <div class="legal-toast" role="status" hidden>${icon("check")}<span></span></div>`);
  const bar = find(".legal-tools");
  const open = find(".legal-open");
  const scale = find(".legal-scale");
  const dialog = find("#legal-index");
  const search = dialog.querySelector("input");
  const empty = dialog.querySelector("p");
  const close = dialog.querySelector("button");
  const toast = find(".legal-toast");
  const topLink = element("button", "");
  topLink.type = "button";
  find(".legal-tail").append(topLink);
  find(".legal-index-body").append(contents);
  originalToc.hidden = true;

  let words, sections, links, searchText, current, toastTimer;
  function filter() {
    const q = search.value.trim().toLowerCase();
    let matches = 0;
    links.forEach((a, index) => {
      const show = searchText[index].includes(q);
      a.parentElement.hidden = !show;
      if (show) matches++;
    });
    empty.hidden = matches > 0;
  }

  function updatePosition() {
    const threshold = bar.getBoundingClientRect().bottom + 32;
    let next = 0;
    for (let i = 1; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top > threshold) break;
      next = i;
    }
    if (current === next) return;
    if (links[current]) links[current].removeAttribute("aria-current");
    current = next;
    links[current].setAttribute("aria-current", "location");
    open.querySelector("b span").textContent = number(current + 1);
  }

  async function copy(section) {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("lang", language.value);
    if (section) url.hash = section.id;
    try {
      await navigator.clipboard.writeText(url.href);
      toast.querySelector("span").textContent = words[9];
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.hidden = true; }, 2100);
    } catch {
      window.prompt(words[section ? 7 : 6], url.href);
    }
  }

  function refresh() {
    const locale = language.value;
    words = actions[locale] || actions.en;
    const ko = locale === "ko";
    const copyData = globalThis.NotMeterLegalContent;
    const meta = copyData[locale] || copyData.en;
    date.setAttribute("aria-label", meta.updated);
    date.dateTime = copyData.date;
    date.replaceChildren(element("span", ko ? "시행일" : meta.updated));
    if (ko) date.append(element("b", date.dateTime.replaceAll("-", ".")));
    date.insertAdjacentHTML("afterbegin", icon("calendar"));
    if (ko) operator.replaceChildren("개인 운영자 · 개인정보 문의 담당 ", element("strong", copyData.operator));

    sections = [...find("#legal-sections").querySelectorAll("section")];
    links = [...contents.querySelectorAll("a")];
    searchText = sections.map(section => section.textContent.toLowerCase());
    find("#legal-index-title").textContent = find("#legal-title").textContent;
    find(".legal-open > span").textContent = words[0];
    open.querySelector("b span:last-child").textContent = number(sections.length);
    describe(close, words[3]);
    search.placeholder = words[1];
    search.setAttribute("aria-label", words[1]);
    search.value = "";
    empty.textContent = words[2];
    empty.hidden = true;
    scale.firstElementChild.textContent = ko ? "가" : "A";
    scale.lastElementChild.textContent = ko ? "가" : "A";
    describe(scale, words[main.classList.contains("legal-large") ? 5 : 4]);
    describe(find(".legal-share"), words[6]);
    describe(find(".legal-print"), words[8]);
    topLink.textContent = words[10];
    topLink.insertAdjacentHTML("beforeend", icon("up"));
    find(".legal-back").insertAdjacentHTML("afterbegin", icon("back"));
    if (find(".legal-providers")) find(".legal-providers h3").textContent = words[11];
    for (const a of main.querySelectorAll(".legal-provider-links a")) {
      if (!a.querySelector("svg")) a.insertAdjacentHTML("beforeend", icon("external"));
    }
    sections.forEach((section, i) => {
      section.tabIndex = -1;
      const heading = section.querySelector("h2");
      const share = element("button", "");
      share.type = "button";
      share.className = "legal-anchor";
      describe(share, heading.textContent + " · " + words[7]);
      share.innerHTML = icon("link");
      share.addEventListener("click", () => copy(section));
      const row = element("div", "");
      row.className = "legal-heading";
      heading.before(row);
      row.append(heading, share);
      for (const p of section.querySelectorAll("p")) {
        const lead = p.textContent.match(/^[^:]{1,10}: /);
        if (lead) p.replaceChildren(element("strong", lead[0]), p.textContent.slice(lead[0].length));
      }
      links[i].prepend(element("b", number(i + 1)));
      links[i].insertAdjacentHTML("beforeend", icon("right"));
    });
    current = -1;
    updatePosition();
  }

  for (const a of main.querySelectorAll(".legal-contact a")) {
    a.insertAdjacentHTML("afterbegin", icon(a.protocol === "mailto:" ? "mail" : "chat"));
    if (a.protocol !== "mailto:") a.insertAdjacentHTML("beforeend", icon("external"));
  }
  function showContents() {
    search.value = "";
    filter();
    dialog.showModal();
    find(".legal-index-body").scrollTop = 0;
  }
  open.addEventListener("click", showContents);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog || event.target.closest("#legal-contents a")) dialog.close();
  });
  search.addEventListener("input", filter);
  search.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) {
      contents.querySelector("li:not([hidden]) a")?.click();
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "/" || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey ||
        event.isComposing || document.querySelector("dialog[open]") ||
        event.composedPath().some(node => node.matches?.("input, textarea, select, [contenteditable=true]"))) return;
    const shell = document.querySelector("#homepage-redesign")?.shadowRoot;
    if (!main.getBoundingClientRect().height || shell?.activeElement || shell?.querySelector("dialog[open], .hd [aria-expanded=true]")) return;
    event.preventDefault();
    showContents();
    search.focus();
  }, true);
  scale.addEventListener("click", () => {
    const large = main.classList.toggle("legal-large");
    scale.setAttribute("aria-pressed", String(large));
    describe(scale, words[large ? 5 : 4]);
  });
  find(".legal-share").addEventListener("click", () => copy());
  find(".legal-print").addEventListener("click", () => window.print());
  topLink.addEventListener("click", () => {
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: "instant" });
    find(".legal-nav a[aria-current]").focus({ preventScroll: true });
  });
  function preparePrint() {
    const shell = main.assignedSlot?.getRootNode();
    if (!shell || shell.getElementById("legal-print")) return;
    const style = element("style", `
      @media print {
        :host, .nm-app { display: block !important; background: #fff !important; min-height: 0 !important; padding: 0 !important; }
        .nm-app > :not(slot[name="service"]) { display: none !important; }
      }`);
    style.id = "legal-print";
    shell.append(style);
  }
  window.addEventListener("load", preparePrint, { once: true });
  window.addEventListener("beforeprint", preparePrint);
  refresh();
  language.addEventListener("change", refresh);
  let scheduled = false;
  function queuePosition() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      updatePosition();
    });
  }
  window.addEventListener("scroll", queuePosition, { passive: true });
  const resize = new ResizeObserver(() => {
    main.style.setProperty("--reader-tools", bar.offsetHeight + "px");
    queuePosition();
  });
  resize.observe(bar);
  resize.observe(find("#legal-sections"));
  if (location.hash && performance.getEntriesByType("navigation")[0]?.type !== "back_forward") {
    const target = sections.find(s => "#" + s.id === location.hash);
    if (target) window.addEventListener("load", () => requestAnimationFrame(() => {
      if (target.isConnected && target.getBoundingClientRect().top < bar.getBoundingClientRect().bottom) {
        target.scrollIntoView({ block: "start" });
      }
    }), { once: true });
  }
})();
