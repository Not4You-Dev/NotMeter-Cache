(() => {
  "use strict";

  const codecSrc = new URL("character-qr-codecs.min.js", document.currentScript.src);
  let codec;
  async function settings(code) {
    if (!globalThis.NotMeterPreviewOptions) return null;
    if (!globalThis.NotMeterQrCodecs) {
      codec ??= new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.onload = resolve; script.onerror = reject;
        script.src = codecSrc; document.head.append(script);
      });
      try { await codec; } catch { codec = null; return null; }
    }
    return globalThis.NotMeterPreviewOptions.decode(code);
  }

  async function combatThumbnail(svg, data, options) {
    const dimensions = /^<svg\b[^>]*\bwidth="([\d.]+)"[^>]*\bheight="([\d.]+)"/.exec(svg);
    if (!dimensions || +dimensions[2] <= +dimensions[1] || !globalThis.NotMeterPreviewParts) return svg;
    const meter = options === undefined ? await settings(data.settingsCode) : options;
    if (!meter || meter.HideMeterDuringBossCombat) return svg;
    const parts = globalThis.NotMeterPreviewParts.split(svg,"combat",meter,data.job,data.region);
    return parts.find(part => part.id === "combat")?.svg || svg;
  }

  const groups = {
    meter: ["combat","idle","pvp"],
    support: ["assist","boss-target","pvp-target","protection-screen","self-debuff","self-buff","party-debuff",
      "personal-vitals","hidden-cube","damage-floater","boss-target-of-target","attack-direction","buff","cooldown","buff-alert"],
    windows: ["boss-hp","resource","alert-overlay","split-alerts","party-dps","party-groggy","party-lookup"],
    jobs: ["class"],
  };
  const category = id => Object.keys(groups).find(group => groups[group].includes(id)) || "support";
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));
  const preferred = {
    combat:[.19,.65], idle:[.18,.22], pvp:[.82,.42], "boss-hp":[.5,.13], assist:[.52,.83],
    "personal-vitals":[.5,.65], "self-buff":[.18,.34], "damage-floater":[.62,.37], class:[.83,.7],
    "alert-overlay":[.81,.25], "boss-target":[.53,.3], "boss-target-of-target":[.55,.2],
    "attack-direction":[.5,.47], buff:[.42,.7], cooldown:[.55,.83], "protection-screen":[.83,.53],
  };

  // Sharing omits desktop coordinates. Keep a common scale and fit the exported windows around their anchors.
  function arrange(items) {
    const sorted = [...items].sort((a,b) => b.width*b.height - a.width*a.height);
    for (let scale = 1; scale > .01; scale *= .88) {
      const boxes = [];
      for (const item of sorted) {
        const w = item.width * scale / 1600, h = item.height * scale / 820;
        if (w > .96 || h > .87) break;
        const [cx,cy] = preferred[item.id] || [.78,.47];
        const left = .02 + w/2, right = .98 - w/2, top = .1 + h/2, bottom = .97 - h/2;
        const xs = [clamp(cx,left,right),left,right], ys = [clamp(cy,top,bottom),top,bottom];
        for (const b of boxes) {
          xs.push(b.x-(w+b.w)/2-.018,b.x+(w+b.w)/2+.018);
          ys.push(b.y-(h+b.h)/2-.036,b.y+(h+b.h)/2+.036);
        }
        let best, distance = Infinity;
        for (const x of xs) for (const y of ys) {
          const score = (x-cx)**2 + (y-cy)**2;
          if (x<left || y<top || x>right || y>bottom || score>=distance) continue;
          if (boxes.some(b => Math.abs(x-b.x) < (w+b.w)/2+.017 && Math.abs(y-b.y) < (h+b.h)/2+.035)) continue;
          best = {x,y,w,h}; distance = score;
        }
        if (!best) break;
        boxes.push(best); item.box = best;
      }
      if (boxes.length === items.length) break;
    }
  }

  function create({data, locale, c, actions, icon, current, imageUrl, artwork, apply, inspect, initialPart}) {
    const t = globalThis.NotMeterOverlayLabels(locale);
    const element = make("section", "so-browser");
    const button = (label, click, cls, glyph, compact = false) => {
      const b = make("button", cls);
      b.type = "button"; b.onclick = click;
      if (glyph) b.append(icon(glyph,16));
      if (compact) { b.title = label; b.setAttribute("aria-label", label); }
      else if (label) b.append(document.createTextNode(label));
      return b;
    };
    let disposed = false, active, group = "all", only = false, query = "", page = 0, layout = false, solo = false;
    let background = "dungeon", syncStage = () => {}, items = [], layers = [];
    const scenes = ["combat","idle","assist"], originals = new Map();
    const alive = () => !disposed && current();
    const screen = button(t.screen, original, "ct-btn so-original", "monitor");
    const how = button(t.apply, apply, "ct-btn primary so-apply", "duplicate");
    for (const b of [screen,how]) b.setAttribute("aria-haspopup","dialog");
    actions.prepend(screen,how); screen.disabled = true;
    const modes = make("div","so-modes"), content = make("div","so-content");
    const galleryBtn = button(t.gallery, () => switchMode(false), "", "grid");
    const layoutBtn = button(t.layout, () => switchMode(true), "", "layers");
    modes.append(galleryBtn,layoutBtn);
    element.append(make("p","so-empty", c.loading));
    element.setAttribute("aria-busy","true");
    const actual = value => value === "on" || value === "off" ? t[value] : value;
    const summarize = row => `${t[row[0]] || row[0]} ${actual(row[1])}`;
    function values(item, count) {
      const list = make("dl","so-values");
      for (const [key,val] of item.values.slice(0,count)) list.append(make("dt","",t[key] || key),make("dd","",actual(val)));
      return list;
    }
    function original() {
      inspect(t.screen, (host,zoom) => {
        const tabs = make("div","so-options"), caption = make("p","ct-caption");
        const pick = scene => {
          for (const b of tabs.children) b.setAttribute("aria-pressed", String(b.dataset.scene === scene));
          zoom.element.className = "ct-zoom meter scene-" + scene;
          zoom.show(originals.get(scene),c[scene]);
          caption.textContent = scene === "assist" ? c.selectionNote : c.note;
        };
        for (const id of ["idle","combat","assist"]) {
          const b = button(c[id], () => pick(id)); b.dataset.scene = id; tabs.append(b);
        }
        host.append(tabs,zoom.element,caption); pick(originals.has("combat") ? "combat" : originals.keys().next().value);
      });
    }
    function backgroundBar(target) {
      const bar = make("div","so-options so-background");
      function update(key) {
        background = key; target.dataset.bg = key;
        for (const b of bar.children) b.setAttribute("aria-pressed",String(b.dataset.bg === key));
      }
      for (const key of ["dungeon","dark","light"]) {
        const b = button(t[key], () => { update(key); syncStage(); }, "", key, true);
        b.dataset.bg = key; b.append(make("span","",t[key])); bar.append(b);
      }
      update(background);
      return bar;
    }
    function steppers(set, selected, step) {
      const pair = make("div","so-steps");
      const next = delta => step(set[(set.indexOf(selected)+delta+set.length)%set.length]);
      if (set.length>1) pair.append(button(t.prev,()=>next(-1),"ct-ico","left",true),button(t.next,()=>next(1),"ct-ico","right",true));
      return pair;
    }
    function picture(item) {
      const img = make("img"); img.alt = ""; img.draggable = false;
      img.src = item.url; img.style.opacity = item.alpha/100;
      return img;
    }
    function fitPicture(img, size) {
      const extent = size + "%";
      img.style.width = img.style.height = extent;
      img.style.left = img.style.top = (100 - size) / 2 + "%";
    }
    function controls(item, refresh) {
      const panel = make("div","so-controls");
      panel.append(make("strong","",t.screen));
      const reset = button(t.restore, () => {
        item.size = item.alpha = 100;
        panel.replaceWith(controls(item,refresh)); refresh(); syncStage();
      }, "ct-text","reload");
      for (const key of ["size","alpha"]) {
        const field = make("label","so-slider"), output = make("output"), range = make("input");
        range.type = "range"; range.min = key === "size" ? 50 : 0;
        range.max = key === "size" ? 150 : 100; range.step = 1; range.value = item[key];
        range.setAttribute("aria-label",t[key]); range.dataset.tune = key;
        function paint() {
          output.textContent = item[key]+"%";
          range.style.setProperty("--pct", (item[key]-Number(range.min))+"%");
        }
        range.oninput = () => { item[key] = Number(range.value); paint(); refresh(); syncStage(); };
        paint(); field.append(make("span","",t[key]),output,range); panel.append(field);
      }
      const foot = make("div","so-hint");
      foot.append(make("span","",t.local),reset); panel.append(foot); return panel;
    }
    function detail(selected, set) {
      inspect(selected.name, (host,zoom,modal) => {
        const title = modal.querySelector("h3");
        function view(item) {
          title.textContent = item.name; modal.setAttribute("aria-label",item.name);
          const steps = steppers(set,item,view);
          const top = make("div","so-inspect-head");
          const summary = make("div","so-details");
          if (item.url) {
            top.append(backgroundBar(zoom.element),steps);
            zoom.element.classList.add("so-scene");
            host.replaceChildren(top,zoom.element,summary);
            zoom.show(item.url,item.name);
            const adjust = () => {
              zoom.element.querySelector("img").style.opacity = item.alpha/100;
              zoom.magnify(item.size/100);
            };
            adjust(); summary.append(controls(item,adjust));
          } else {
            top.append(make("span","",item.enabled === false ? t.off : t.noImage),steps);
            host.replaceChildren(top,summary);
          }
          if (item.values.length) {
            const facts = make("section","so-facts");
            facts.append(make("strong","",t.shared),values(item)); summary.append(facts);
          }
          if (item.url) host.append(make("p","ct-caption",item.scene === "assist" ? c.selectionNote : c.note));
        }
        view(selected);
      });
    }

    function gallery() {
      const bar = make("div","so-bar"), categories = make("div","so-categories");
      const toggle = button(t.only, () => { only = !only; filter(); },"so-only");
      toggle.setAttribute("role","switch"); toggle.append(make("i"));
      const search = make("label","so-search"), input = make("input");
      input.type = "search"; input.placeholder = t.search; input.setAttribute("aria-label",t.search);
      input.value = query; input.oninput = () => { query = input.value; filter(); };
      search.append(icon("search",16),input);
      const grid = make("div","so-cards"), pages = make("div","so-pages");
      const count = make("small");
      for (const id of ["all",...Object.keys(groups)]) {
        if (id !== "all" && !items.some(row => category(row.id) === id)) continue;
        const tab = button(t[id], () => { group = id; filter(); });
        tab.dataset.category = id;
        if (id === "all") tab.append(count);
        categories.append(tab);
      }
      bar.append(categories,toggle,search);
      content.replaceChildren(bar,grid,pages);
      function filter(keepPage = false) {
        const all = items.filter(item => !only || item.enabled === true);
        const results = all.filter(item => (group === "all" || category(item.id) === group) &&
          item.name.toLowerCase().includes(query.trim().toLowerCase()));
        count.textContent = all.length; toggle.setAttribute("aria-checked",String(only));
        for (const tab of categories.children) tab.setAttribute("aria-pressed",String(tab.dataset.category === group));
        if (!keepPage) page = 0;
        const total = Math.ceil(results.length/6);
        grid.replaceChildren(); pages.replaceChildren();
        if (!results.length) {
          const empty = make("div","so-empty",t.empty);
          empty.append(button(t.clear, () => { only = false; query = input.value = ""; group = "all"; filter(); },"ct-btn"));
          grid.append(empty);
        }
        for (const item of results.slice(page*6,page*6+6)) {
          const card = button("", () => { if (item.url) active = item.parent || item; detail(item, results); },"so-card");
          card.dataset.part = item.id; card.setAttribute("aria-haspopup","dialog");
          const thumb = make("div","so-art"), large = make("span","so-enlarge");
          large.append(icon("enlarge",15));
          let line = item.values.slice(0,2).map(summarize).join(" · ");
          if (item.url) {
            const img = picture(item);
            fitPicture(img, Math.min(96, .91 * item.size)); thumb.append(img);
            if (item.parent) line = [item.parent.name, item.values.length && summarize(item.values[0])].filter(Boolean).join(" · ");
            if (!line) line = `${Math.round(item.width)} × ${Math.round(item.height)} px`;
          } else {
            card.classList.add("so-no-art");
            thumb.append(item.values.length ? values(item,3) : icon("monitor",30));
            line = item.enabled === false ? t.off : item.enabled ? t.on + " · " + t.noImage : t.noImage;
          }
          thumb.append(large);
          const caption = make("div","so-caption"), text = make("div");
          text.append(make("strong","",item.name),make("small","",line));
          caption.append(text,icon("right",16)); card.append(thumb,caption); grid.append(card);
        }
        if (total>1) for (let i=0; i<total; i++) {
          const b = button(i+1, () => {
            page = i; filter(true);
            pages.children[i].focus({preventScroll:true});
            if (bar.getBoundingClientRect().top<0) bar.scrollIntoView({block:"start"});
          });
          if (i === page) b.setAttribute("aria-current","page");
          pages.append(b);
        }
      }
      filter(true);
    }

    function stage() {
      const world = make("div","so-world"), field = make("section","so-field"), map = make("div","so-map");
      const top = make("div","so-map-tools"), editor = make("section","so-editor"), foot = make("footer");
      const focus = button("", () => { solo = !solo; draw(); },"so-over");
      top.append(focus,button(t.reset, () => { arrange(layers); solo = false; draw(); },"so-over","reload",true));
      const bg = backgroundBar(map);
      foot.append(icon("move",16),make("span","",t.hint),bg);
      map.append(top); field.append(map,foot); world.append(field,editor); content.replaceChildren(world);
      const nodes = new Map();
      function pick(item) {
        if (active === item) return;
        active = item; draw(); inspectLayer();
      }
      function position(item,x,y) {
        const {w,h} = dimensions(item);
        item.box.x = clamp(x,w/2,1-w/2); item.box.y = clamp(y,h/2,1-h/2);
        place(item);
      }
      function dimensions(item) {
        const factor = Math.min(item.size/100,.99/item.box.w,.99/item.box.h);
        return {w:item.box.w*factor,h:item.box.h*factor};
      }
      function place(item) {
        const button = nodes.get(item), selected = item === active;
        button.hidden = solo && !selected;
        button.setAttribute("aria-pressed",String(selected));
        const {w,h} = dimensions(item), {x,y} = item.box;
        const width = solo ? 70 : 100*w, height = solo ? 66 : 100*h;
        button.style.width = width+"%"; button.style.height = height+"%";
        button.style.left = (solo ? 50 : clamp(x*100,width/2,100-width/2))+"%";
        button.style.top = (solo ? 53 : clamp(y*100,height/2,100-height/2))+"%";
        button.classList.toggle("so-flip", !solo && y-h/2 < .1);
        button.firstChild.style.opacity = item.alpha/100;
        button.firstChild.style.scale = solo ? item.size/100 : 1;
      }
      function draw() {
        focus.replaceChildren(icon("layers",16),document.createTextNode(solo ? t.solo : t.layout));
        focus.setAttribute("aria-pressed", String(solo)); focus.title = solo ? t.layout : t.solo;
        for (const item of layers) place(item);
        map.dataset.bg = background;
        for (const b of bg.children) b.setAttribute("aria-pressed",String(b.dataset.bg === background));
      }
      syncStage = draw;
      for (const item of layers) {
        const node = button("", () => pick(item),"so-layer");
        node.append(picture(item),make("b","",item.name));
        node.dataset.part = item.id; node.setAttribute("aria-label",item.name);
        map.append(node); nodes.set(item,node);
        let drag;
        node.onpointerdown = e => {
          if (!e.isPrimary || e.button !== 0 || solo) return;
          pick(item);
          const box = node.getBoundingClientRect();
          drag = {id:e.pointerId,x:box.left+box.width/2-e.clientX,y:box.top+box.height/2-e.clientY};
          node.setPointerCapture(e.pointerId);
        };
        node.onpointermove = e => {
          if (!drag || drag.id !== e.pointerId) return;
          const rect = map.getBoundingClientRect();
          position(item,(e.clientX+drag.x-rect.left)/rect.width,(e.clientY+drag.y-rect.top)/rect.height);
        };
        node.onlostpointercapture = node.onpointercancel = () => { drag = null; };
        node.onkeydown = e => {
          const move = {ArrowUp:[0,-1],ArrowDown:[0,1],ArrowRight:[1,0],ArrowLeft:[-1,0]}[e.key];
          if (!move || solo) return;
          e.preventDefault(); pick(item);
          const delta = e.shiftKey ? 10 : 1;
          position(item,item.box.x+move[0]*delta/map.clientWidth,item.box.y+move[1]*delta/map.clientHeight);
        };
      }
      function inspectLayer() {
        const item = active, head = make("div","so-editor-head"), select = make("select");
        head.append(make("h3","",t.overlay),steppers(layers,item,pick));
        select.setAttribute("aria-label",t.overlay);
        for (const layer of layers) select.add(new Option(layer.name, String(layers.indexOf(layer)),false,layer === item));
        select.onchange = () => { pick(layers[select.selectedIndex]); editor.querySelector("select").focus({preventScroll:true}); };
        const chooser = make("div","so-pick");
        chooser.append(icon("layers",17),select,icon("down",16));
        const mini = button("", () => detail(item,layers),"so-mini");
        mini.setAttribute("aria-label",c.expand); mini.setAttribute("aria-haspopup","dialog");
        const img = picture(item);
        mini.append(img,icon("enlarge",16));
        const refresh = () => { img.style.opacity = item.alpha/100; fitPicture(img, Math.min(96, .86 * item.size)); };
        refresh();
        editor.replaceChildren(head,chooser,mini,values(item,2),controls(item,refresh));
      }
      draw(); inspectLayer();
    }
    function switchMode(next) {
      layout = next;
      galleryBtn.setAttribute("aria-pressed", String(!layout)); layoutBtn.setAttribute("aria-pressed", String(layout));
      syncStage = () => {};
      if (layout) stage(); else gallery();
    }

    async function load() {
      const [meter,...images] = await Promise.all([
        settings(data.settingsCode).catch(() => null),
        ...scenes.map(scene => artwork(scene).catch(() => null)),
      ]);
      if (!alive()) return;
      const options = meter ? globalThis.NotMeterPreviewOptions.list(meter,data.job,data.region) : [];
      const byId = new Map(options.map(option => [option.id,option]));
      const protection = byId.get("protection-screen");
      let effect;
      if (protection?.enabled && meter.ProtectionScreen.Opacity !== 0 && globalThis.NotMeterProtectionPreview) {
        try { effect = await globalThis.NotMeterProtectionPreview.render(meter.ProtectionScreen, locale); }
        catch { effect = ""; }
        if (!alive()) return;
      }
      for (const [i,scene] of scenes.entries()) {
        const svg = images[i];
        const full = svg && imageUrl(svg);
        let parts = [];
        if (svg) {
          originals.set(scene,full);
          try { parts = globalThis.NotMeterPreviewParts?.split(svg,scene,meter,data.job,data.region); } catch { parts = null; }
          if (!parts?.length) parts = [{id:scene,svg}];
        }
        if (scene === "combat" && protection) {
          if (effect || protection.enabled === false || meter.ProtectionScreen.Opacity === 0)
            parts = parts.filter(part => part.id !== "protection-screen");
          if (effect) parts.push({id:"protection-screen",svg:effect});
        }
        for (const part of parts) {
          const id = part.id, option = byId.get(id);
          const width = Number(part.svg.match(/^<svg\b[^>]*\bwidth="([\d.]+)"/)?.[1]) || 0;
          const height = Number(part.svg.match(/^<svg\b[^>]*\bheight="([\d.]+)"/)?.[1]) || 0;
          if (!width || !height) continue;
          const name = t[id] || c[scene];
          const existing = layers.find(item => item.id === id);
          if (existing && existing.scene !== scene) existing.name = name + " · " + c[existing.scene];
          layers.push({id, scene, name:existing ? name + " · " + c[scene] : name,
            url:part.svg === svg ? full : imageUrl(part.svg), enabled:true, values:option?.values || [],
            width,height, size:100,alpha:100});
        }
      }
      const other = [], sharedPanel = layers.find(item => item.id === "assist");
      for (const option of options) {
        const {id,enabled} = option;
        if (layers.some(item => item.id === id)) continue;
        if (id === "assist" && layers.some(item => ["buff","cooldown","buff-alert"].includes(item.id))) continue;
        // Attached skills and alerts share one window. Keep their own settings but move the window only once.
        let parent;
        if (enabled && ["buff","cooldown"].includes(id)) parent = sharedPanel;
        if (enabled && id === "buff-alert" && meter.BuffAlertSplitModeEnabled === false)
          parent = sharedPanel || layers.find(item => item.id === "cooldown");
        const item = {...option,name:t[id]};
        if (parent) {
          Object.assign(item,{parent,scene:parent.scene,url:parent.url});
          for (const key of ["size","alpha"]) Object.defineProperty(item,key,{get:()=>parent[key],set:value=>{parent[key]=value;}});
        }
        other.push(item);
      }
      other.sort((a,b) => Number(!!b.enabled)-Number(!!a.enabled));
      const priority = ["combat","boss-hp","protection-screen","assist","buff","cooldown","class","personal-vitals","self-buff","damage-floater"];
      const rank = id => id === "idle" ? 99 : priority.includes(id) ? priority.indexOf(id) : priority.length;
      layers.sort((a,b) => rank(a.id)-rank(b.id));
      items = layers.concat(other); active = layers.find(item => item.scene === "assist") || layers[0];
      arrange(layers);
      screen.disabled = !originals.size; layoutBtn.disabled = !layers.length;
      element.replaceChildren(modes,content); element.setAttribute("aria-busy","false");
      switchMode(false);
      if (initialPart && alive()) {
        const item = items.find(entry => entry.id === initialPart && entry.url);
        if (item) detail(item,items);
      }
    }
    load().catch(() => {
      if (!alive()) return;
      element.setAttribute("aria-busy","false"); element.replaceChildren(make("p","so-empty",c.error));
    });
    return {element, dispose() { disposed = true; screen.remove(); how.remove(); }};
  }
  globalThis.NotMeterSettingsOverlays = Object.freeze({create, combatThumbnail, settings});
})();
