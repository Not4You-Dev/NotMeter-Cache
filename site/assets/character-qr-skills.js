(() => {
  "use strict";
  function el(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = "cqs-" + cls;
    if (value != null) node.textContent = value;
    return node;
  }
  const compact = value => {
    let id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1) return 0;
    while (id > 99999999) id = Math.floor(id/10);
    return id < 10000 ? id * 10000 : id;
  };
  const family = value => Math.floor(compact(value)/10000)*10000;
  const validLevel = n => n > 0 && n <= 99;
  async function load(snapshot,lang,read) {
    const global = snapshot.Profile.Key.Region === "WW", region = global ? "WW" : "KR";
    const [catalog,strings,atlas] = await Promise.all([read(region),read(region+"."+lang),read("atlas")]);
    const all = new Map(catalog.meta.map(item => [item.Id,item]));
    const sprite = index => {
      const img = el("span","sprite");
      if (index >= 0 && index < atlas.rows*atlas.columns) {
        img.style.backgroundSize = atlas.columns*100 + "% " + atlas.rows*100 + "%";
        img.style.backgroundPosition = (index%atlas.columns)/(atlas.columns-1)*100 + "% " +
          Math.floor(index/atlas.columns)/(atlas.rows-1)*100 + "%";
      }
      return img;
    };
    const tree = snapshot.QuickBar?.Tree;
    function resolve(value,original) {
      const origin = family(value);
      let id = origin;
      if (!all.has(id) && (global || Math.floor(id/1000000) === 19)) id = catalog.aliases[id] || id;
      const meta = all.get(id);
      const profile = original || snapshot.Profile.Skills.find(s => family(s.Id) === id);
      let level = tree?.Skills.find(s => s.SkillId === id)?.Level;
      if (!level && tree) {
        const variants = tree.Skills.filter(s => family(s.SkillId) === id && s.SkillId%10 === 0);
        level = variants.find(s => s.SkillId === compact(value))?.Level;
        if (!level && new Set(variants.map(s => s.Level)).size === 1) level = variants[0].Level;
      }
      if (original || !validLevel(level)) level = profile?.Level || 0;
      const words = strings.terms[id] || [];
      const selected = tree?.Specializations.find(s => s.SkillId === id);
      const traits = (meta?.traits || []).map(([index,required,icon],i) => {
        const slot = selected?.Slots.find(s => s.PartId === id + index*10);
        const automatic = meta.Category === "Stigma";
        return {icon, required, value:words[i+1], order:slot?.Slot || index,
          chosen:automatic ? level ? level >= required : null : selected ? Boolean(slot) : null};
      });
      const group = meta?.Category || (profile?.Category === "Dp" ? "Stigma" : profile?.Category);
      return {id,level,traits,icon:meta?.icon,condition:meta?.condition,category:group,
        name:strings.terms[origin]?.[0] || words[0] || profile?.Name || "#" + value};
    }
    return {...strings,...catalog,lang,resolve,sprite};
  }
  const presetsByCharacter = new WeakMap();
  function tile(id,c,original) {
    if (!id) return el("span","empty");
    const skill = c.resolve(id,original);
    const box = el("button","tile");
    box.type = "button";
    const level = skill.level ? "Lv." + skill.level : "—";
    box.setAttribute("aria-label",skill.name + " " + level);
    if (skill.icon >= 0) box.append(c.sprite(skill.icon));
    else box.append(el("span","unknown",skill.name.slice(0,2)));
    if (!original && skill.condition >= 0) {
      const mark = el("span","condition");
      mark.append(c.sprite(skill.condition));
      box.append(mark);
    }
    box.append(el("span","level",level));
    if (original && skill.level >= 20) box.classList.add("cqs-high");
    let tip;
    function hide() {
      tip?.cleanup();
      tip?.remove();
      tip = null;
    }
    function open() {
      if (tip?.isConnected) return;
      const pane = box.closest(".cqr-pane");
      if (!pane) return;
      tip = el("aside","tooltip");
      tip.setAttribute("role","tooltip");
      const title = el("div","title");
      const caption = el("div");
      if (skill.icon >= 0) title.append(c.sprite(skill.icon));
      caption.append(el("small",null,c.groups[skill.category] || c.groups.Skills),el("strong",null,skill.name));
      title.append(caption,el("span",null,level));
      tip.append(title);
      const selected = skill.traits.filter(t => t.chosen).sort((a,b) => a.order-b.order);
      if (skill.traits.length) {
        const bar = el("div","traits");
        bar.append(el("b",null,c.quick.Traits), ...selected.map(t => c.sprite(t.icon)));
        if (skill.traits.every(t => t.chosen == null)) bar.append(el("small",null,c.quick.Unknown));
        tip.append(bar);
        for (const t of skill.traits) {
          const line = el("div","trait");
          line.dataset.picked = String(t.chosen);
          const description = el("span",null,t.value || c.quick.Unknown);
          if (skill.level && t.required > skill.level) description.append(el("small",null,"Lv."+t.required));
          line.append(c.sprite(t.icon),description);
          tip.append(line);
        }
      }
      const previous = pane.querySelector(".cqs-tooltip");
      previous?.cleanup();
      previous?.remove();
      pane.append(tip);
      const scroller = box.closest(".cqr-content");
      function place() {
        const rect = box.getBoundingClientRect(), viewport = scroller.getBoundingClientRect();
        if (!box.isConnected || rect.bottom <= Math.max(0,viewport.top) || rect.top >= Math.min(innerHeight,viewport.bottom)) return hide();
        const left = rect.right + 10 + tip.offsetWidth < innerWidth ? rect.right + 10 : rect.left - tip.offsetWidth - 10;
        tip.style.left = Math.max(8,left)+"px";
        tip.style.top = Math.max(8,Math.min(rect.top-8,innerHeight-tip.offsetHeight-8))+"px";
      }
      const observer = new MutationObserver(() => { if (!box.isConnected || !tip?.isConnected) hide(); });
      observer.observe(document.getElementById("character-qr-root"),{childList:true,subtree:true});
      window.addEventListener("scroll",place,true);
      tip.cleanup = () => {
        observer.disconnect();
        window.removeEventListener("scroll",place,true);
      };
      place();
    }
    box.onpointerenter = open;
    box.onfocus = open;
    box.onblur = box.onpointerleave = hide;
    return box;
  }
  function group(parent,category,entries,c) {
    if (!entries.length) return;
    const row = el("div","row"), list = el("div","list");
    const heading = el("div","category");
    heading.append(el("strong",null,c.groups[category]),el("small",null,entries.length));
    row.append(heading,list);
    for (const item of entries) list.append(tile(item.Id,c,item.Category ? item : null));
    parent.append(row);
  }
  function profile(root,snapshot,c) {
    const skills = snapshot.Profile.Skills;
    if (!skills.length) return;
    const section = el("details","fold"), heading = el("summary","summary");
    section.classList.add("cqg-fold");
    heading.classList.add("cqg-bar");
    section.open = true;
    const title = el("span",null,c.groups.Skills), count = el("span",null,skills.length), legend = el("span",null,c.groups.HighLevel);
    title.className = "cqg-title";
    count.className = "cqg-number";
    legend.className = "cqg-legend";
    heading.append(title,count,legend);
    section.append(heading);
    const categoryOf = s => s.Category === "Dp" ? "Stigma" : s.Category || "Passive";
    for (const category of new Set(skills.map(categoryOf))) {
      const items = skills.filter(s => categoryOf(s) === category);
      group(section,category,items.sort((a,b) => b.Level-a.Level),c);
    }
    root.append(section);
  }
  function quick(root,snapshot,c,using) {
    const bar = snapshot.QuickBar, preset = el("div","presets"), display = el("div","quick");
    preset.append(el("strong",null,c.quick.Preset));
    root.classList.add("cqs-layout");
    root.append(preset,display);
    function draw(page) {
      presetsByCharacter.set(snapshot,page.Number);
      for (const b of preset.querySelectorAll("button")) b.setAttribute("aria-pressed",String(Number(b.value) === page.Number));
      const grid = el("div","grid");
      for (let r = 3; r >= -1; r--) {
        const row = el("div","slots");
        for (const slot of page.Slots) {
          const id = r === -1 ? slot.Primary : slot.Contexts[r];
          const node = tile(id,c);
          if (!id && slot.SlotId === 0 && r > 0) node.style.visibility = "hidden";
          row.append(node);
        }
        if (r !== -1) row.append(el("span","index",r));
        grid.append(row);
      }
      display.replaceChildren(grid);
      const presets = bar.Macros?.Presets;
      const title = el("div","macro-head");
      title.append(el("strong",null,c.quick.Macro),el("small",null,presets && page.Number ? c.quick.MacroSource : c.quick.Unknown));
      const steps = presets?.find(p => p.Number === page.Number)?.Steps;
      const list = el("div","sequence");
      if (!steps?.length && presets && page.Number) list.append(el("span",null,c.quick.Empty));
      for (const [i,step] of (steps || []).entries()) {
        const id = page.Slots.find(s => s.SlotId === step.SlotId)?.Primary;
        const cell = el("div","step"), label = el("div");
        const delay = el("small",null,c.quick.Delay);
        delay.append(el("strong",null,step.DelayMs + " ms"));
        label.append(el("b",null,id ? c.resolve(id).name : "—"),delay);
        cell.append(el("span",null,String(i+1).padStart(2,"0")),tile(id,c),label);
        list.append(cell);
      }
      display.append(title,list);
      if (page.Number !== bar.Active) display.prepend(el("p","note",c.quick.ActiveOnly));
      const sample = bar.Pages.flatMap(p => p.Slots.flatMap(s => [s.Primary,...s.Contexts])).find(Boolean) || bar.Tree?.Skills[0]?.SkillId;
      for (const category of ["Active","Passive","Stigma"]) {
        group(display,category,c.meta.filter(s => s.Category === category &&
          Math.floor(s.Id / 1000000) === Math.floor(compact(sample) / 1000000)).map(s => ({Id:s.Id})),c);
      }
    }
    for (const page of bar.Pages) {
      if (!page.Number) continue;
      const choice = el("button","preset",page.Number);
      choice.type = "button";
      choice.value = page.Number;
      if (page.Number === bar.Active) choice.classList.add("in-use");
      choice.onclick = () => { if (choice.getAttribute("aria-pressed") !== "true") draw(page); };
      preset.append(choice);
    }
    preset.append(el("span","using",bar.Active ? using + "  " + bar.Active : using));
    draw(bar.Pages.find(p => p.Number === (presetsByCharacter.get(snapshot) ?? bar.Active)) || bar.Pages[0]);
  }
  window.NotMeterCharacterQrSkills = Object.freeze({load,profile,quick});
})();
