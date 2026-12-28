(() => {
  "use strict";
  const jobs = ["검성","수호성","살성","궁성","마도성","정령성","치유성","호법성","권성"];
  const pageSize = 20, storageKey = "notmeter-shared-meter-likes-v1";
  const state = { entries: null, manifest: null, locale: "ko", job: "", region: "", search: "", sort: "likes", scene: "combat", page: 1 };
  const documents = new Map(), votes = new Map(), sceneOverrides = new Map();
  let format = {}, root, grid, status, count, pagination, filters, controls, pending, checked = false, renderToken = 0;
  let thumbnails = null, thumbnailObserver = null, urls = new Set(), modal = null, likes = null;
  const cache = () => globalThis.NotMeterCharacterSettings;
  const c = () => globalThis.NotMeterSharingCopy[state.locale] || globalThis.NotMeterSharingCopy.en;
  const text = (key, values = {}) => Object.entries(values).reduce((s,[k,v]) => s.replaceAll(`{${k}}`,v), c()[key] || key);
  const node = (tag, value, className) => {
    const el = document.createElement(tag); if (value !== undefined) el.textContent = value;
    if (className) el.className = className; return el;
  };
  const identity = entry => `${entry.region}:${entry.serverId}:${entry.characterId}`;
  function serverInfo(entry) {
    if (entry.region !== "WW") return {label:globalThis.NotMeterServerName?.(entry.serverId,state.locale) || format.serverLabel?.(entry.serverId) || String(entry.serverId),globalRegion:""};
    for (const world of globalThis.NotMeterGlobalFieldBossCatalog?.serviceRegions || []) {
      const server = world.servers.find(server => server.id === entry.serverId);
      if (!server) continue;
      const label = names => names[state.locale] || names.en;
      return {label:label(server.names),globalRegion:world.key};
    }
    return {label:String(entry.serverId),globalRegion:""};
  }
  const creatorChannels = new Map([
    ["KR:1001:sGRa94iGhTg4WN-TNJIdgS-Q1gcyFVV-3IW-c7E7Zxc=", "https://www.youtube.com/@%EC%95%84%EC%9D%B4%EC%98%A8%EC%97%B0%EA%B5%AC%EC%86%8C"]
  ]);
  function creatorLink(entry) {
    const url = creatorChannels.get(identity(entry));
    if (!url) return null;
    const link = node("a",undefined,"meter-sharing-creator");
    link.href = url; link.target = "_blank"; link.rel = "noopener noreferrer";
    link.title = text("creatorOpen",{name:entry.characterName}); link.setAttribute("aria-label",link.title);
    const play = icon("play");
    const arrow = node("span","↗"); arrow.setAttribute("aria-hidden","true");
    link.append(play,node("span",text("creator")),arrow); return link;
  }
  const paths = {
    crown:"M2 5l6 5 4-8 4 8 6-5-2 12H4zM5 20h14",
    prev:"M15 5l-7 7 7 7", next:"M9 5l7 7-7 7", down:"M5 9l7 7 7-7",
    idle:"M3 4h18v13H3zM8 21h8m-4-4v4",
    combat:"M3 3l5 1 10 10-4 4L4 8zM19 13l-6 6m3-3 5 5M14.5 7.5 17 4l4-1-1 5-3 2m-8 5-3 3m-1-5 6 6m-4-2-4 4",
    assist:"M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5",
    expand:"M3 9V3h6m12 6V3h-6m0 18h6v-6M3 15v6h6",
    share:"M12 16V3M7.5 7.5 12 3l4.5 4.5M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6",
    import:"M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4",
    all:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    search:"M20.8 20.8l-5.1-5.1M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0",
    effect:"M12 2 3.5 5v6q0 7 8.5 11 8.5-4 8.5-11V5zM8 11l3 3 5-5",
  };
  function icon(kind) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 24 24"); svg.setAttribute("aria-hidden","true");
    const path = document.createElementNS(svg.namespaceURI,"path");
    path.setAttribute("d", kind === "heart" ? "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" : kind === "refresh" ? "M20 7v5h-5M4 17v-5h5M6.1 6a8 8 0 0 1 13.2 3M4.7 15a8 8 0 0 0 13.2 3" : kind === "play" ? "m9 6 9 6-9 6Z" : "m6 6 12 12M6 18 18 6");
    if (paths[kind]) path.setAttribute("d",paths[kind]);
    svg.append(path); return svg;
  }
  function button(label, action, className) {
    const b = node("button",label,className); b.type = "button"; b.onclick = action; return b;
  }
  function tool(glyph, label, action, className) {
    const b = button("",action,className);
    b.title = label; b.setAttribute("aria-label",label); b.append(icon(glyph)); return b;
  }
  async function pool(items, action, concurrency = 4) {
    let i = 0; const values = new Array(items.length);
    await Promise.all(Array.from({length: Math.min(concurrency,items.length)}, async () => {
      for (;;) { const n = i++; if (n >= items.length) return; values[n] = await action(items[n],n); }
    })); return values;
  }
  function validEntry(row, generatedAt) {
    return row && ["KR","TW","WW"].includes(row.region) && Number.isSafeInteger(row.serverId) && row.serverId > 0 &&
      /^[A-Za-z0-9_+/=-]{12,256}$/.test(row.characterId) && typeof row.characterName === "string" && row.characterName.length > 0 && row.characterName.length <= 64 &&
      Number.isSafeInteger(row.updatedAt) && row.updatedAt > 0 && row.updatedAt <= generatedAt &&
      (row.job == null || row.job === "" || jobs.includes(row.job)) &&
      (row.likes == null || Number.isSafeInteger(row.likes) && row.likes >= 0) &&
      row.file && /^[a-f0-9]{64}$/.test(row.file.sha256) && row.file.path === `entries/${row.file.sha256}.json.gz` &&
      Number.isSafeInteger(row.file.size) && row.file.size > 0 && row.file.size <= 1048576;
  }
  async function loadList() {
    return cache().readSnapshot(async (manifest,read) => {
    if (manifest.schema !== "notmeter-settings-cache-v1" || !/^[a-f0-9]{32}$/.test(manifest.generation) ||
        !Number.isSafeInteger(manifest.generatedAt) || manifest.generatedAt > Date.now()/1000+60 ||
        !Number.isSafeInteger(manifest.count) || manifest.count < 0 || manifest.count > 100000 ||
        !Array.isArray(manifest.files) || manifest.files.length > 768 ||
        manifest.catalog != null && (!Array.isArray(manifest.catalog) || manifest.catalog.length > 200)) throw Error("Invalid gallery manifest");
    if (state.manifest && manifest.generatedAt < state.manifest.generatedAt) throw Error("Older gallery");
    const list = manifest.catalog || manifest.files;
    const parts = await pool(list, async file => {
      if (!(manifest.catalog ? /^catalog\/[0-9]{4}\.json\.gz$/ : /^(kr|tw|ww)\/[a-f0-9]{2}\.json\.gz$/).test(file?.path)) throw Error("Invalid gallery index");
      const data = await read(file);
      if (!data.entries || manifest.catalog && !Array.isArray(data.entries)) throw Error("Invalid gallery index");
      return Object.values(data.entries);
    });
    const entries = parts.flat(), seen = new Set();
    if (entries.length !== manifest.count) throw Error("Incomplete gallery");
    for (const row of entries) {
      const key = identity(row);
      if (!validEntry(row,manifest.generatedAt) || seen.has(key)) throw Error("Invalid gallery identity");
      seen.add(key); row.likes ??= 0; row.job ??= "";
    }
    if (!manifest.catalog) {
      try {
        const response = await fetch("./assets/meter-sharing-legacy.json",{credentials:"omit",signal:AbortSignal.timeout(5000)});
        if (response.ok) {
          const legacy = await response.json();
          for (const row of entries) {
            const job = legacy[identity(row)]?.[row.file.sha256];
            if (jobs.includes(job)) row.job = job;
          }
        }
      } catch {}
    }
    return {entries,manifest};
    });
  }
  async function refresh(force = false) {
    if (pending || checked && !force) return pending;
    status.textContent = text("loading"); root.setAttribute("aria-busy","true");
    const refreshButton = root.querySelector(".meter-sharing-refresh"); refreshButton.disabled = true;
    pending = loadList().then(result => {
      state.entries = result.entries; state.manifest = result.manifest; status.textContent = state.manifest.likesEnabled ? "" : text("unavailable");
      if (force) documents.clear();
      paintFilters(); render();
    }).catch(() => {
      status.textContent = text(state.entries ? "stale" : "error");
      if (!state.entries) grid.replaceChildren(button(text("retry"),() => refresh(true),"meter-sharing-retry"));
    }).finally(() => {
      checked = true; pending = null; root.setAttribute("aria-busy","false"); refreshButton.disabled = false;
    }); return pending;
  }
  function readLikes() {
    if (likes) return likes;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && /^[a-f0-9]{32}$/.test(saved.voter) && Array.isArray(saved.entries) && saved.entries.length <= 5000)
        likes = {voter:saved.voter,entries:new Set(saved.entries.filter(x => typeof x === "string" && x.length < 300))};
      else likes = {voter:crypto.randomUUID().replaceAll("-",""),entries:new Set()};
      saveLikes(); return likes;
    } catch { likes = null; return null; }
  }
  function saveLikes() { localStorage.setItem(storageKey,JSON.stringify({voter:likes.voter,entries:[...likes.entries]})); }
  function likeButton(entry) {
    const b = button("",() => like(entry),"meter-sharing-like"); b.dataset.identity = identity(entry); b.append(icon("heart"),node("span"));
    updateLikeButton(b,entry); return b;
  }
  function updateLikeButton(b,entry) {
    const vote = votes.get(identity(entry)), selected = readLikes()?.entries.has(identity(entry));
    const enabled = state.manifest?.likesEnabled === true;
    b.disabled = !enabled || !!selected || !!vote?.pending;
    b.setAttribute("aria-pressed",String(!!selected));
    b.setAttribute("aria-label", text(!enabled ? "unavailable" : selected ? "liked" : "like")); b.title = b.getAttribute("aria-label");
    b.lastElementChild.textContent = (vote?.count != null && vote.at > state.manifest.generatedAt ? vote.count : entry.likes).toLocaleString(state.locale);
  }
  function updateLikes(entry) {
    for (const b of document.querySelectorAll(".meter-sharing-like")) if (b.dataset.identity === identity(entry)) updateLikeButton(b,entry);
  }
  async function like(entry) {
    const local = readLikes(), key = identity(entry);
    if (!local || local.entries.has(key) || votes.get(key)?.pending || !state.manifest?.likesEnabled) return;
    votes.set(key,{...votes.get(key),pending:true}); updateLikes(entry);
    try {
      const endpoints = await globalThis.NotMeterControlEndpoint?.getEndpoints();
      const roots = [...new Set((endpoints || []).map(value => {
        try { const u = new URL(value); return u.protocol === "https:" && !u.username && !u.password ? u.origin : null; } catch { return null; }
      }).filter(Boolean))].slice(0,2);
      if (!roots.length) throw Error("offline");
      let reply;
      for (const origin of roots) {
        try {
          const response = await fetch(`${origin}/custom-settings/v1/like`,{method:"POST",credentials:"omit",headers:{"Content-Type":"application/json"},
            body:JSON.stringify({region:entry.region,serverId:entry.serverId,characterId:entry.characterId,voter:local.voter,liked:true}),signal:AbortSignal.timeout(10000)});
          if (response.status === 429) throw Error("rate_limited");
          if (!response.ok) throw Error("offline");
          reply = await response.json();
          if (reply.status !== "ok" || reply.liked !== true || !Number.isSafeInteger(reply.likes) || reply.likes < 1) throw Error("offline");
          break;
        } catch (error) { if (error.message === "rate_limited" || origin === roots.at(-1)) throw error; }
      }
      local.entries.add(key); saveLikes();
      votes.set(key,{pending:false,count:reply.likes,at:Date.now()/1000}); status.textContent = text("liked");
    } catch (error) {
      votes.set(key,{...votes.get(key),pending:false}); status.textContent = text(error.message === "rate_limited" ? "rateLimited" : "voteError");
    }
    updateLikes(entry);
  }
  async function documentFor(entry,signal) {
    const key = `${entry.region}:${entry.file.sha256}`;
    if (documents.has(key)) {
      const data = documents.get(key); documents.delete(key); documents.set(key,data); return {...data,...entry};
    }
    const data = await cache().loadEntry(entry,signal);
    if (signal?.aborted) throw new DOMException("Aborted","AbortError");
    documents.set(key,data); while (documents.size > 24) documents.delete(documents.keys().next().value);
    return data;
  }
  function closeModal() {
    if (!modal) return;
    cache().close(); modal.close(); modal.remove(); modal = null;
  }
  async function open(entry,trigger,initialPart) {
    closeModal(); const dialog = node("dialog",undefined,"meter-sharing-dialog"), heading = node("header");
    const title = node("h2",entry.characterName); title.id = "meter-sharing-dialog-title";
    const back = button(text("close"),() => dialog.close(),"meter-sharing-close"); back.prepend(icon("close"));
    heading.append(title,likeButton(entry),back); const body = node("div",text("loading"),"meter-sharing-detail");
    const character = node("a",text("open"),"meter-sharing-character");
    const url = new URL("./",location.href); url.search = new URLSearchParams({view:"character",region:entry.region,serverId:entry.serverId,characterId:entry.characterId,name:entry.characterName,lang:state.locale}); url.hash = "character-notmeter-settings";
    const {globalRegion} = serverInfo(entry); if (globalRegion) url.searchParams.set("globalRegion",globalRegion);
    character.href = url.href; character.textContent = entry.characterName;
    title.className = "shared-meter-owner";
    title.replaceChildren(cache().ownerLine(entry.job,character,serverInfo(entry).label));
    const creator = creatorLink(entry); if (creator) title.after(creator);
    dialog.append(heading,body); dialog.setAttribute("aria-labelledby",title.id);
    const cancellation = new AbortController();
    dialog.addEventListener("close",() => { cancellation.abort(); if (modal === dialog) closeModal(); trigger?.focus({preventScroll:true}); },{once:true});
    cache().dismissOnBackdrop(dialog);
    document.body.append(dialog); modal = dialog; dialog.showModal(); back.focus();
    try {
      const data = await documentFor(entry,cancellation.signal); if (modal !== dialog) return;
      cache().prime(entry,data); body.replaceChildren(cache().create({identity:entry,locale:state.locale,gallery:true,initialPart}));
    } catch { if (modal === dialog) body.replaceChildren(node("p",text("error")),button(text("retry"),() => open(entry,trigger,initialPart))); }
  }
  function filtered() {
    return (state.entries || []).filter(row => (!state.job || row.job === state.job) && (!state.region || row.region === state.region) &&
      (!state.search || row.characterName.toLocaleLowerCase(state.locale).includes(state.search.toLocaleLowerCase(state.locale))))
      .sort((a,b) => (state.sort === "likes" ? b.likes-a.likes : 0) || b.updatedAt-a.updatedAt || (identity(a)<identity(b)?-1:1));
  }
  let spotlight = 0;
  function showcase(cards, total, index, direction) {
    const offset = (state.page - 1) * pageSize, position = offset + index;
    const card = cards[index];
    spotlight = index;
    const old = grid.querySelector(".ms-feature");
    if (old) {
      old.classList.remove("ms-feature");
      old.querySelector(".ms-medal").remove();
      old.querySelector(".ms-turn")?.remove();
      const previous = cards.indexOf(old);
      const after = cards.slice(previous + 1).find(el => el !== card);
      grid.insertBefore(old, after || null);
    }
    card.classList.add("ms-feature");
    const medal = node("div",text(state.sort === "likes" ? "showcaseLikes" : "showcaseRecent",
      {rank:(position + 1).toLocaleString(state.locale)}),"ms-medal");
    medal.prepend(icon(state.sort === "likes" ? "crown" : "refresh"));
    card.prepend(medal);
    grid.prepend(card);
    if (total < 2) return;
    const turn = node("div",undefined,"ms-turn");
    const step = delta => {
      const next = (position + total + delta) % total, page = Math.floor(next / pageSize) + 1;
      if (page === state.page) showcase(cards,total,next % pageSize,delta);
      else { state.page = page; render(next % pageSize,delta); }
    };
    const number = node("span",String(position + 1));
    number.append(node("small"," / " + total.toLocaleString(state.locale)));
    number.setAttribute("aria-live","polite");
    turn.append(tool("prev",text("previous"),()=>step(-1)),number,tool("next",text("next"),()=>step(1)));
    card.append(turn);
    if (direction) turn.querySelector(direction < 0 ? "button:first-child" : "button:last-child").focus({preventScroll:true});
  }
  function render(index = 0, direction = 0) {
    thumbnailObserver?.disconnect(); thumbnailObserver = null;
    thumbnails?.abort(); thumbnails = new AbortController(); const signal = thumbnails.signal, token = ++renderToken;
    for (const url of urls) URL.revokeObjectURL(url);
    urls.clear();
    const entries = filtered(), pages = Math.max(1,Math.ceil(entries.length/pageSize)); state.page = Math.min(state.page,pages);
    count.textContent = text("galleryCount",{count:entries.length.toLocaleString(state.locale)});
    pagination.replaceChildren();
    const navigate = page => { state.page = page; render(); root.querySelector(".meter-sharing-results").scrollIntoView({block:"start",behavior:"instant"}); };
    const previous = button(text("previous"),() => navigate(state.page-1)), next = button(text("next"),() => navigate(state.page+1));
    previous.disabled = state.page <= 1; next.disabled = state.page >= pages;
    const label = node("span",text("page",{page:state.page,pages})); label.setAttribute("aria-live","polite");
    pagination.append(previous,label,next); grid.replaceChildren();
    if (!entries.length) {
      const empty = node("div",undefined,"meter-sharing-empty"); empty.append(node("h3",text("empty")),node("p",text("emptyHint"))); grid.append(empty); return;
    }
    const sceneLabels = cache().copy(state.locale), visible = entries.slice((state.page-1)*pageSize,state.page*pageSize), images = [];
    if (visible.length > 1) grid.append(node("h3",text("browse"),"ms-browse"));
    for (const [i,entry] of visible.entries()) {
      const card = node("article",undefined,"meter-sharing-card"); card.dataset.job = entry.job;
      card.dataset.art = String(i % 6);
      const preview = button("",() => open(entry,preview),"meter-sharing-thumbnail"); preview.setAttribute("aria-label",`${entry.characterName}: ${text("open")}`);
      const placeholder = node("span",sceneLabels.loading,"meter-sharing-placeholder"); preview.append(placeholder);
      const sceneTabs = node("div",undefined,"meter-sharing-card-scenes"); sceneTabs.setAttribute("role","group");
      sceneTabs.setAttribute("aria-label",`${entry.characterName}: ${sceneLabels.preview}`);
      let scene = sceneOverrides.get(identity(entry)) || state.scene, loaded = null, imageUrl = null, sceneToken = 0, options;
      const paintScene = async () => {
        if (token !== renderToken || !loaded) return;
        const selected = ++sceneToken;
        if (imageUrl) { URL.revokeObjectURL(imageUrl); urls.delete(imageUrl); imageUrl = null; }
        preview.querySelector("img")?.remove();
        const original = loaded.previews?.[scene];
        if (!original) { placeholder.textContent = sceneLabels.hidden; preview.append(placeholder); return; }
        let svg = original;
        try {
          await globalThis.NotMeterPreviewLocale?.load?.(state.locale);
          svg = globalThis.NotMeterPreviewLocale?.render(original,state.locale) || original;
        } catch {}
        if (selected !== sceneToken || token !== renderToken || signal.aborted) return;
        if (scene === "combat" && globalThis.NotMeterSettingsOverlays?.combatThumbnail)
          svg = await globalThis.NotMeterSettingsOverlays.combatThumbnail(svg,loaded,options).catch(() => svg);
        if (selected !== sceneToken || token !== renderToken || signal.aborted) return;
        if (globalThis.NotMeterPreviewIcons) svg = await globalThis.NotMeterPreviewIcons.restore(svg).catch(() => svg);
        if (selected !== sceneToken || token !== renderToken || signal.aborted) return;
        imageUrl = URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"})); urls.add(imageUrl);
        const img = node("img"); img.alt = `${entry.characterName} · ${sceneLabels[scene]}`; img.draggable = false;
        img.onload = () => { if (token === renderToken && img.isConnected) placeholder.remove(); };
        img.onerror = () => {
          if (!img.isConnected || selected !== sceneToken || token !== renderToken) return;
          if (svg !== original) {
            svg = original;
            URL.revokeObjectURL(imageUrl); urls.delete(imageUrl);
            imageUrl = URL.createObjectURL(new Blob([original],{type:"image/svg+xml"})); urls.add(imageUrl);
            img.src = imageUrl;
            return;
          }
          placeholder.textContent = sceneLabels.error; preview.append(placeholder); img.remove();
        };
        img.src = imageUrl; preview.prepend(img);
      };
      for (const key of ["idle","combat","assist"]) {
        const b = tool(key,sceneLabels[key],() => {
          scene = key; sceneOverrides.set(identity(entry),scene);
          while (sceneOverrides.size > 200) sceneOverrides.delete(sceneOverrides.keys().next().value);
          for (const child of sceneTabs.children) child.setAttribute("aria-pressed",String(child === b));
          paintScene();
        });
        b.setAttribute("aria-pressed",String(scene === key)); sceneTabs.append(b);
      }
      const visual = node("div",undefined,"ms-visual");
      const enlarge = tool("expand",text("enlarge"),() => open(entry,enlarge,scene),"ms-expand");
      visual.append(preview,enlarge,sceneTabs);
      const avatar = node("span",undefined,"meter-sharing-job-icon");
      if (jobs.includes(entry.job)) { const img = node("img"); img.src = `./assets/jobs/${encodeURIComponent(entry.job)}.png`; img.alt = ""; avatar.append(img); }
      const names = node("div",undefined,"meter-sharing-names"), nameLine = node("div",undefined,"meter-sharing-name-line");
      nameLine.append(node("h3",entry.characterName));
      const creator = creatorLink(entry); if (creator) nameLine.append(creator);
      const updated = new Date(entry.updatedAt * 1000);
      const formatted = state.locale === "ko" ? updated.toLocaleDateString("sv-SE").replaceAll("-",".") : updated.toLocaleDateString(state.locale);
      const date = node("time",text("dateLabel",{date:formatted})); date.dateTime = updated.toISOString();
      const server = node("p",serverInfo(entry).label);
      const job = node("span",entry.job ? format.jobName?.(entry.job) || entry.job : text("unknown"),"ms-job");
      names.append(avatar,nameLine,job,server,date);
      const take = button(text("importLabel"),()=>open(entry,take,"import"),"meter-sharing-open");
      take.prepend(icon("import"));
      card.append(visual,names,likeButton(entry),take); grid.append(card);
      images.push({card,entry,placeholder,async show(data) {
        const api = globalThis.NotMeterSettingsOverlays;
        options = await api?.settings?.(data.settingsCode).catch(() => null);
        if (signal.aborted || token !== renderToken) return;
        loaded = data;
        if (options?.ProtectionScreen && options.ProtectionScreen.Opacity !== 0 &&
            globalThis.NotMeterPreviewOptions?.list(options,entry.job,entry.region).some(item => item.id === "protection-screen" && item.enabled)) {
          const title = globalThis.NotMeterOverlayLabels(state.locale)["protection-screen"];
          const shield = tool("effect",title,()=>open(entry,shield,"protection-screen"),"ms-shield");
          visual.append(shield);
        }
        return paintScene();
      }});
    }
    showcase(images.map(item=>item.card),entries.length,Math.min(index,visible.length-1),direction);
    const waiting = new Map(images.map(item => [item.card,item])), queue = [];
    let active = 0;
    const drain = () => {
      while (active < 3 && queue.length && !signal.aborted) {
        const {entry,placeholder,show} = queue.shift(); active++;
        void documentFor(entry,signal).then(data => {
          if (token === renderToken && !signal.aborted) return show(data);
        }).catch(() => {
          if (token === renderToken && !signal.aborted) placeholder.textContent = sceneLabels.error;
        }).finally(() => { active--; drain(); });
      }
    };
    if (typeof IntersectionObserver === "function") {
      thumbnailObserver = new IntersectionObserver(changes => {
        for (const change of changes) {
          if (!change.isIntersecting || !waiting.has(change.target)) continue;
          queue.push(waiting.get(change.target)); waiting.delete(change.target);
          thumbnailObserver?.unobserve(change.target);
        }
        drain();
      },{rootMargin:"160px 0px"});
      for (const item of images) thumbnailObserver.observe(item.card);
    } else { queue.push(...images); waiting.clear(); drain(); }
  }
  function paintFilters() {
    filters.replaceChildren();
    for (const job of ["",...jobs]) {
      const b = button("",() => { state.job = job; state.page = 1; paintFilters(); render(); },"meter-sharing-job");
      if (job) { const img = node("img"); img.src = `./assets/jobs/${encodeURIComponent(job)}.png`; img.alt = ""; b.append(img); }
      else b.append(icon("all"));
      b.append(node("span",job ? format.jobName?.(job) || job : text("all")),node("small",(state.entries || []).filter(row => !job || row.job === job).length.toLocaleString(state.locale)));
      b.setAttribute("aria-pressed",String(state.job === job)); filters.append(b);
    }
  }
  function build() {
    root = document.getElementById("meter-sharing-root"); root.replaceChildren();
    const heading = node("header",undefined,"meter-sharing-heading");
    count = node("strong");
    count.setAttribute("aria-live","polite");
    const guide = globalThis.NotMeterSettingsShareGuide.create(state.locale,{gallery:true});
    const popup = node("dialog",undefined,"ms-guide");
    popup.setAttribute("aria-label",text("shareLabel"));
    popup.append(guide,tool("close",text("close"),()=>popup.close(),"ms-close"));
    cache().dismissOnBackdrop(popup);
    const share = button(text("shareLabel"),() => popup.showModal(),"ms-share");
    share.prepend(icon("share")); share.setAttribute("aria-haspopup","dialog");
    heading.append(node("h2",text("galleryTitle")),count,share);
    filters = node("div",undefined,"meter-sharing-jobs"); filters.setAttribute("role","group"); filters.setAttribute("aria-label",text("all"));
    controls = node("div",undefined,"meter-sharing-controls");
    const search = node("input"); search.type = "search"; search.maxLength = 64; search.placeholder = text("search"); search.setAttribute("aria-label",text("search")); search.value = state.search;
    let timer; search.oninput = () => { clearTimeout(timer); timer = setTimeout(() => {
      if (!search.isConnected) return;
      state.search = search.value.trim(); state.page = 1; render();
    },200); };
    const find = node("label",undefined,"ms-find"); find.append(icon("search"),search);
    const select = node("label",undefined,"ms-region"), region = node("select");
    region.setAttribute("aria-label",text("region"));
    for (const [value,key] of [["","region"],["KR","koRegion"],["TW","twRegion"],["WW","wwRegion"]])
      region.append(new Option(text(key),value));
    region.value = state.region;
    region.onchange = () => { state.region = region.value; state.page = 1; render(); };
    select.append(region,icon("down"));
    const order = node("div",undefined,"ms-order");
    for (const key of ["likes","recent"]) {
      const b = button(text(key === "recent" ? "recentLabel" : key),() => {
        if (state.sort === key) return;
        state.sort = key; state.page = 1;
        for (const child of order.children) child.setAttribute("aria-pressed",String(child === b));
        render();
      });
      b.setAttribute("aria-pressed",String(state.sort === key)); order.append(b);
    }
    const refreshButton = tool("refresh",text("refresh"),() => refresh(true),"meter-sharing-refresh");
    controls.append(find,select,order,refreshButton);
    const results = node("div",undefined,"meter-sharing-results"), scenes = node("div",undefined,"meter-sharing-scenes");
    scenes.setAttribute("role","group");
    const labels = cache().copy(state.locale); scenes.setAttribute("aria-label",labels.preview);
    for (const scene of ["idle","combat","assist"]) {
      const b = button(labels[scene],() => {
        state.scene = scene; sceneOverrides.clear();
        for (const child of scenes.children) child.setAttribute("aria-pressed",String(child === b));
        render(spotlight);
      });
      b.prepend(icon(scene)); b.setAttribute("aria-pressed",String(state.scene === scene)); scenes.append(b);
    }
    results.append(scenes,controls); status = node("p",undefined,"meter-sharing-status"); status.setAttribute("role","status");
    grid = node("div",undefined,"meter-sharing-grid"); pagination = node("nav",undefined,"meter-sharing-pagination"); pagination.setAttribute("aria-label",text("page",{page:"",pages:""}));
    root.append(heading,popup,filters,results,status,grid,pagination,node("p",text("note"),"meter-sharing-note"));
    paintFilters(); if (state.entries) { render(); status.textContent = state.manifest?.likesEnabled ? "" : text("unavailable"); }
    else status.textContent = text(checked ? "error" : "loading");
  }
  globalThis.NotMeterSharing = Object.freeze({
    activate(options = {}) {
      format = {...format,...options}; const locale = options.locale || state.locale, changed = locale !== state.locale; state.locale = locale;
      if (!root || changed) { closeModal(); build(); }
      else { paintFilters(); if (thumbnails?.signal.aborted && state.entries) render(); }
      void refresh();
    },
    close() { closeModal(); thumbnailObserver?.disconnect(); thumbnails?.abort(); },
    pageText(locale) { const value = globalThis.NotMeterSharingCopy[locale] || globalThis.NotMeterSharingCopy.en; return {title:value.title,subtitle:value.description}; }
  });
})();
