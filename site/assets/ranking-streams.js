(() => {
  "use strict";
  const feed = "https://raw.githubusercontent.com/Not4You-Dev/NotMeter-Cache/";
  const discord = "https://discord.com/invite/DuAuuhdrwy";
  const maxAge = 12 * 60 * 1000;
  const interval = 60000;
  const labels = {
    "ko": {"count":"{n}개 방송 중","header":"라이브","dm":"방송 등록은 낫미터 디스코드에서 ‘낫포유’에게 DM으로 문의해 주세요.","close":"닫기","watch":"방송 보기","live":"방송 중"},
    "en": {"count":"{n} live","header":"Live streams","dm":"To list your stream, DM Not4You on the NotMeter Discord server.","close":"Close","watch":"Watch stream","live":"Live"},
    "zh-TW": {"count":"{n} 台直播中","header":"直播","dm":"想加入直播列表，請到 NotMeter 的 Discord 伺服器私訊「낫포유」。","close":"關閉","watch":"觀看直播","live":"直播中"},
    "ja": {"count":"{n}件配信中","header":"ライブ配信","dm":"配信の掲載をご希望の方は、NotMeter の Discord サーバーで「낫포유」に DM をお送りください。","close":"閉じる","watch":"配信を見る","live":"配信中"},
    "de": {"count":"{n} live","header":"Livestreams","dm":"Um deinen Stream einzutragen, schick Not4You eine Direktnachricht auf dem Discord-Server von NotMeter.","close":"Schließen","watch":"Stream ansehen","live":"Live"},
    "fr": {"count":"{n} en direct","header":"En direct","dm":"Pour ajouter votre chaîne, envoyez un message privé à Not4You sur le serveur Discord de NotMeter.","close":"Fermer","watch":"Voir le direct","live":"En direct"},
    "es": {"count":"{n} en directo","header":"En directo","dm":"Para añadir tu canal, envía un mensaje directo a Not4You en el servidor de Discord de NotMeter.","close":"Cerrar","watch":"Ver directo","live":"En directo"},
    "pt": {"count":"{n} ao vivo","header":"Ao vivo","dm":"Para cadastrar seu canal, envie uma mensagem direta para Not4You no servidor do NotMeter no Discord.","close":"Fechar","watch":"Assistir ao vivo","live":"Ao vivo"},
    "ru": {"count":"В эфире {n}","header":"Прямые эфиры","dm":"Чтобы добавить свой канал, напишите Not4You в личные сообщения на сервере NotMeter в Discord.","close":"Закрыть","watch":"Смотреть эфир","live":"В эфире"},
    "vi": {"count":"{n} kênh live","header":"Phát trực tiếp","dm":"Để đăng ký kênh, hãy nhắn tin riêng cho Not4You trên máy chủ Discord của NotMeter.","close":"Đóng","watch":"Xem trực tiếp","live":"Đang phát"},
    "th": {"count":"สด {n} ช่อง","header":"ถ่ายทอดสด","dm":"หากต้องการลงทะเบียนช่อง โปรดส่งข้อความส่วนตัวถึง Not4You ในเซิร์ฟเวอร์ Discord ของ NotMeter","close":"ปิด","watch":"ดูถ่ายทอดสด","live":"กำลังถ่ายทอดสด"},
  };
  const brands = { youtube: "YouTube", twitch: "Twitch" };
  const logos = {
    youtube: '<svg viewBox="0 0 24 20" width="22" height="20" aria-hidden="true"><rect x=".3" y="1.8" width="23.4" height="16.4" rx="4.65" fill="#ff1633"/><path fill="#fff" d="M10 6.3l6.4 3.7-6.4 3.7Z"/></svg>',
    twitch: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#ad79ff" d="M5 0h18v13l-5.7 5.7h-4.5L7.2 24v-5.3H1V4z"/><path fill="#170e24" d="M6.2 1.8h15v10.4l-3.6 3.6h-4.7l-3.5 3.5v-3.5H6.2Z"/><path fill="#e9d9ff" d="M11 5.2h1.9v5.4H11zm5 0h1.9v5.4H16z"/></svg>',
  };

  function element(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  }

  function link(cls, href, text) {
    const node = element("a", cls, text);
    node.href = href;
    node.target = "_blank";
    node.rel = "noopener noreferrer";
    return node;
  }

  function avatar(row) {
    const node = element("span", "stream-face", Array.from(row.name)[0]);
    node.setAttribute("aria-hidden", "true");
    if (!/^https:\/\/(yt3\.googleusercontent\.com|yt3\.ggpht\.com|static-cdn\.jtvnw\.net)\//i.test(row.avatar)) return node;
    const image = new Image();
    image.referrerPolicy = "no-referrer";
    image.alt = "";
    image.decoding = "async";
    image.fetchPriority = "low";
    image.addEventListener("error", () => image.remove(), { once: true });
    image.src = row.avatar;
    node.append(image);
    return node;
  }

  function fresh(data) {
    const age = Date.now() - Date.parse(data?.updatedAt);
    return age >= -90000 && age < maxAge && Array.isArray(data?.streams);
  }

  const channelKey = row => row.platform + ":" + row.id;

  function available(data, region, order) {
    if (!region || !fresh(data)) return [];
    const seen = new Set();
    return data.streams.filter(row => {
      if (!row || typeof row.name !== "string" || !row.name.trim() || row.live === false) return false;
      if (row.platform === "youtube") {
        if (row.region !== region || !/^UC[\w-]{22}$/.test(row.id) || !/^[\w-]{11}$/.test(row.video)) return false;
      } else if (row.platform !== "twitch" || !/^\d+$/.test(row.id) || !/^\w{1,25}$/.test(row.handle)) return false;
      const key = channelKey(row);
      if (seen.has(key)) return false;
      seen.add(key);
      if (!order.has(key)) order.set(key, Math.random());
      return true;
    }).sort((a, b) => order.get(channelKey(a)) - order.get(channelKey(b)));
  }

  function create(root, notice) {
    let region, locale, copy, timer, controller, data, drawn, active, panel, hoverTimer, leaveTimer, lastFetch = 0;
    const groups = new Map();
    const order = new Map();
    const inquiry = link("stream-dm", discord);
    notice.append(inquiry);

    function fitPanel() {
      const height = Math.floor(root.getBoundingClientRect().top) - 16;
      panel.style.maxHeight = Math.min(520, Math.max(0, height)) + "px";
      panel.classList.toggle("compact", height < 190);
    }

    function close(restore = false) {
      clearTimeout(hoverTimer);
      clearTimeout(leaveTimer);
      const trigger = active;
      if (!trigger) return;
      window.removeEventListener("resize", fitPanel);
      window.removeEventListener("scroll", fitPanel);
      active = null;
      trigger.setAttribute("aria-expanded", "false");
      panel.remove();
      panel = null;
      if (restore) trigger.focus({ preventScroll: true });
    }

    function open(button, keyboard, position) {
      close();
      const platform = button.dataset.platform;
      const group = groups.get(platform);
      if (!group?.length) return;
      active = button;
      button.setAttribute("aria-expanded", "true");
      panel = element("section", "stream-popup");
      panel.id = "ranking-stream-list";
      panel.setAttribute("aria-label", brands[platform] + " " + copy.header);
      const head = element("div", "stream-heading");
      const mark = element("span", "stream-brand");
      mark.innerHTML = logos[platform];
      const dismiss = element("button", "stream-close", "×");
      dismiss.type = "button";
      dismiss.setAttribute("aria-label", copy.close);
      dismiss.onclick = () => close(true);
      head.append(mark, element("strong", "", brands[platform] + " " + copy.header), element("b", "", String(group.length)), dismiss);
      const list = element("div", "stream-list");
      for (const row of group) {
        const href = platform === "youtube" ? "https://www.youtube.com/watch?v=" + row.video : "https://www.twitch.tv/" + row.handle;
        const item = link("stream-link", href);
        const words = element("span", "stream-words");
        const name = element("span", "stream-name");
        name.append(element("strong", "", row.name), element("span", "stream-now", copy.live));
        words.append(name, element("span", "stream-topic", row.title || copy.watch));
        item.title = row.name + " · " + (row.title || copy.watch);
        item.append(avatar(row), words);
        if (Number.isSafeInteger(row.viewers) && row.viewers > 0) {
          const watchers = element("span", "stream-watchers");
          watchers.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" fill="none" stroke-width="1.8" aria-hidden="true"><path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
          watchers.append(row.viewers.toLocaleString(locale));
          item.append(watchers);
        }
        list.append(item);
      }
      panel.append(head, list, link("stream-dm", discord, copy.dm));
      root.append(panel);
      if (root.closest(".hero-intro")) {
        fitPanel();
        window.addEventListener("resize", fitPanel);
        window.addEventListener("scroll", fitPanel, { passive: true });
      }
      if (position?.top) list.scrollTop = position.top;
      if (keyboard) {
        const target = position?.href && Array.from(list.children).find(item => item.href === position.href);
        (target || list.firstElementChild)?.focus({ preventScroll: true });
      }
    }

    function render() {
      const rows = available(data, region, order);
      const key = JSON.stringify([region, locale, rows]);
      if (key === drawn) return;
      drawn = key;
      const previous = active?.dataset.platform;
      const focused = root.getRootNode().activeElement;
      const position = panel && {
        top: panel.querySelector(".stream-list").scrollTop,
        href: focused?.closest(".stream-link")?.href,
      };
      const keyboard = root.contains(focused);
      close();
      root.replaceChildren();
      groups.clear();
      for (const platform of Object.keys(brands)) {
        const group = rows.filter(row => row.platform === platform);
        if (!group.length) continue;
        groups.set(platform, group);
        const button = element("button", "stream-platform");
        button.type = "button";
        button.dataset.platform = platform;
        button.setAttribute("aria-expanded", "false");
        button.setAttribute("aria-controls", "ranking-stream-list");
        const brand = element("span", "stream-brand");
        brand.innerHTML = logos[platform];
        brand.append(brands[platform]);
        const faces = element("span", "stream-faces");
        faces.append(...group.slice(0, 4).map(avatar));
        button.append(brand, element("span", "stream-count", copy.count.replace("{n}", group.length)), faces);
        button.onpointerenter = button.onpointermove = event => {
          if (event.pointerType !== "mouse" || active === button) return;
          clearTimeout(hoverTimer);
          hoverTimer = setTimeout(() => open(button, false), 160);
        };
        button.onpointerleave = () => clearTimeout(hoverTimer);
        button.onclick = event => {
          if (active !== button) open(button, !event.detail);
          else if (!event.detail || event.pointerType !== "mouse") close();
        };
        root.append(button);
      }
      root.hidden = !groups.size;
      if (previous && groups.has(previous)) open(root.querySelector('[data-platform="' + previous + '"]'), keyboard, position);
    }

    async function refresh() {
      clearTimeout(timer);
      if (!region || document.hidden) return;
      render();
      if (controller) return;
      const delay = interval - (Date.now() - lastFetch);
      if (delay > 0) {
        timer = setTimeout(refresh, delay);
        return;
      }
      const pending = new AbortController();
      controller = pending;
      const timeout = setTimeout(() => pending.abort(), 9000);
      lastFetch = Date.now();
      try {
        const slot = Math.floor(lastFetch / interval) % 6;
        for (const path of ["live-streams/streams-" + slot + ".json", "refs/heads/live-streams/streams.json"]) {
          const result = await fetch(feed + path, {
            signal: pending.signal, credentials: "omit", referrerPolicy: "no-referrer", priority: "low",
          }).then(response => response.ok ? response.json() : null).catch(() => null);
          if (controller !== pending || pending.signal.aborted) return;
          if (fresh(result) && (!fresh(data) || Date.parse(result.updatedAt) >= Date.parse(data.updatedAt))) data = result;
          if (fresh(data)) break;
        }
      } finally {
        clearTimeout(timeout);
        if (controller === pending) {
          controller = null;
          render();
          timer = setTimeout(refresh, interval);
        }
      }
    }

    document.addEventListener("pointerdown", event => {
      if (!event.composedPath().includes(root)) close();
    }, true);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") close(true);
    });
    root.addEventListener("pointerenter", () => clearTimeout(leaveTimer));
    root.addEventListener("pointerleave", event => {
      if (event.pointerType === "mouse" && active) leaveTimer = setTimeout(() => close(), 150);
    });
    root.addEventListener("focusout", event => {
      if (active && event.relatedTarget && !root.contains(event.relatedTarget)) close();
    });
    document.addEventListener("visibilitychange", refresh);
    return (service, language) => {
      const next = service === "KR/TW" || service === "Global" ? service : null;
      if (region === next && locale === language) return;
      close();
      region = next;
      locale = language || "en";
      copy = labels[locale] || labels[locale.split("-")[0]] || labels.en;
      inquiry.textContent = copy.dm;
      notice.hidden = !region;
      if (region) {
        refresh();
      } else {
        clearTimeout(timer);
        controller?.abort();
        controller = null;
        if (!data) lastFetch = 0;
        render();
      }
    };
  }

  globalThis.NotMeterRankingStreams = { create };
})();
