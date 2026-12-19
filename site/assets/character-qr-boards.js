(() => {
  "use strict";

  const script = new URL(document.currentScript.src);
  const source = new URL("character-qr-skills/boards.json" + script.search, script);
  const languages = ["ko", "en", "zh-TW", "ja-JP", "de-DE", "fr-FR", "es-ES", "pt-BR", "ru-RU"];
  const selections = new WeakMap();
  let pending;

  function load() {
    return pending ??= fetch(source, { credentials: "omit", referrerPolicy: "no-referrer", mode: "same-origin" })
      .then(response => {
        if (!response.ok) throw new Error("Daevanion");
        return response.json();
      })
      .catch(error => { pending = null; throw error; });
  }

  function el(tag, style, text) {
    const node = document.createElement(tag);
    if (style) node.className = "cqb-" + style;
    if (text != null) node.textContent = text;
    return node;
  }

  function button(style, title) {
    const node = el("button", style);
    node.type = "button";
    node.setAttribute("aria-label", title);
    return node;
  }

  function heading(text, count) {
    const line = el("h3", "title", text);
    line.append(el("span", "num", count));
    return line;
  }

  function progress(board) {
    const track = el("span", "track");
    const bar = el("span");
    bar.style.width = (board.Total > 0 ? Math.min(100, 100 * board.Open / board.Total) : 0) + "%";
    track.append(bar);
    return track;
  }

  function key(effect) {
    return JSON.stringify([effect.SkillId, effect.Percent, effect.Name]);
  }

  function totals(nodes) {
    const values = new Map();
    for (const node of nodes) {
      if (!node.Open) continue;
      for (const effect of node.Effects) {
        const id = key(effect);
        if (!values.has(id)) values.set(id, { ...effect, Value: 0 });
        values.get(id).Value += effect.Value;
      }
    }
    return [...values.values()].sort((a, b) =>
      Number(b.SkillId > 0) - Number(a.SkillId > 0) ||
      (a.SkillId > 0 ? b.Value - a.Value : 0) || Number(b.Percent) - Number(a.Percent));
  }

  async function render(root, snapshot, catalog) {
    const boards = snapshot.Profile.Daevanion;
    if (!boards.length) return;
    const data = await load();
    const { labels, lang, terms, art, meta, sprite } = catalog;
    const global = snapshot.Profile.Key.Region === "WW";
    const index = languages.includes(lang) ? languages.indexOf(lang) : 1;
    const numbers = new Intl.NumberFormat(lang, { maximumFractionDigits: 3, signDisplay: "exceptZero" });
    const icons = new Map(meta.map(entry => [entry.Id, entry.icon]));
    const map = new Map();
    for (const row of data.Terms) {
      for (const alias of row.slice(0, 3)) {
        if (alias && !map.has(alias.toLowerCase())) map.set(alias.toLowerCase(), row[index]);
      }
    }
    const lord = board => data.Boards.find(row => row.some(name => name.toLowerCase() === board.Name.toLowerCase()))?.[index] || board.Name;
    const count = board => board.Open + " / " + board.Total;
    const status = node => node.Start ? labels.Start : node.Open ? labels.unlocked : labels.locked;
    const effectName = effect => (effect.SkillId > 0 && terms[effect.SkillId]?.[0]) ||
      (global && Object.hasOwn(data.Global, effect.Name) && data.Global[effect.Name][index]) ||
      map.get(effect.Name.toLowerCase()) || effect.Name;
    const amount = effect => numbers.format(effect.Value) + (effect.Percent ? "%" : "");
    const describe = effect => effectName(effect) + " " + amount(effect);
    function icon(id, style) {
      const wrapper = el("span", style);
      wrapper.setAttribute("aria-hidden", "true");
      if (Number.isInteger(id) && id >= 0) wrapper.append(sprite(id));
      return wrapper;
    }
    const crystal = board => icon(art["board" + board.Id % 10] ?? art.board1, "crystal");
    const pane = el("section", "layout");
    const rail = el("section", "rail"), roster = el("div", "roster");
    const stage = el("section", "stage"), header = el("div", "header");
    const viewport = el("div", "viewport"), field = el("div", "field");
    const foot = el("div", "foot"), effects = el("section", "effects");
    const tip = el("div", "tip");
    tip.hidden = true;
    tip.setAttribute("role", "tooltip");
    foot.setAttribute("aria-live", "polite");
    rail.append(heading(labels.Lords, boards.filter(b => b.Available).length + " / " + boards.length), roster);
    viewport.append(field);
    stage.append(header, viewport, foot);
    pane.append(rail, stage, effects, tip);
    root.replaceChildren(pane);
    let selected = boards.find(b => b.Id === selections.get(snapshot)) || boards.find(b => b.Available) || boards[0];
    let enlarged = false, pinned = null;
    const zoom = button("zoom", labels.zoom);
    zoom.textContent = labels.zoom;
    zoom.setAttribute("aria-pressed", "false");
    zoom.onclick = () => {
      enlarged = !enlarged;
      pane.classList.toggle("is-large", enlarged);
      zoom.textContent = enlarged ? labels.shrink : labels.zoom;
      zoom.setAttribute("aria-label", zoom.textContent);
      zoom.setAttribute("aria-pressed", String(enlarged));
      viewport.scrollLeft = (viewport.scrollWidth - viewport.clientWidth) / 2;
      zoom.scrollIntoView({ block: "nearest" });
    };
    pane.addEventListener("keydown", event => {
      if (event.key !== "Escape" || (!pinned && !enlarged)) return;
      event.preventDefault();
      event.stopPropagation();
      if (pinned) pinned.button.click();
      else zoom.click();
      tip.hidden = true;
    });
    let anchor;
    (root.closest(".cqr-content") || pane).addEventListener("scroll", () => {
      if (!tip.hidden && anchor) placeHint(anchor);
    }, true);

    for (const board of boards) {
      const name = lord(board), quantity = board.Available ? count(board) : labels.locked;
      const item = button("lord", name + " " + quantity);
      const line = el("span", "lord-label");
      line.append(el("strong", null, name), el("span", "qty", quantity), progress(board));
      item.append(crystal(board), line);
      item.onclick = () => {
        if (selected === board) return;
        selected = board;
        selections.set(snapshot, board.Id);
        show();
        item.scrollIntoView({ block: "nearest", inline: "nearest" });
      };
      roster.append(item);
    }

    function hint(target, lines) {
      anchor = target;
      tip.replaceChildren(...lines.map((text, i) => el("div", i ? "" : "hint-title", text)));
      tip.hidden = false;
      placeHint(target);
    }
    function placeHint(target) {
      const rect = target.getBoundingClientRect();
      const bounds = viewport.getBoundingClientRect();
      const frame = (root.closest(".cqr-content") || root).getBoundingClientRect();
      if (rect.bottom <= Math.max(bounds.top, frame.top) || rect.top >= Math.min(bounds.bottom, frame.bottom) ||
          rect.left >= bounds.right || rect.right <= bounds.left) {
        tip.hidden = true;
        return;
      }
      const { width, height } = tip.getBoundingClientRect();
      const left = Math.max(8, Math.min(innerWidth - width - 8, rect.left + (rect.width - width) / 2));
      const top = rect.top >= height + 16 ? rect.top - height - 8 : Math.max(8, Math.min(innerHeight - height - 8, rect.bottom + 8));
      tip.style.left = left + "px";
      tip.style.top = top + "px";
    }

    function show() {
      tip.hidden = true;
      pinned = null;
      boards.forEach((board, i) => roster.children[i].setAttribute("aria-pressed", String(board === selected)));
      const nodes = snapshot.Boards[selected.Id] || [];
      const start = nodes.find(n => n.Start);
      const percent = selected.Total ? Math.round(selected.Open * 100 / selected.Total) : 0;
      zoom.hidden = !start;
      header.replaceChildren(crystal(selected), el("strong", null, lord(selected)), el("span", "qty", count(selected)),
        progress(selected), el("span", "num", percent + "%"), zoom);
      effects.replaceChildren();
      effects.scrollTop = 0;
      foot.replaceChildren();
      field.replaceChildren();
      if (!start) {
        field.append(el("div", "empty", labels.locked));
        return;
      }

      const cells = [], rows = [];
      function highlight(active = pinned) {
        for (const cell of cells) {
          const matched = active === cell || !!active?.effect && cell.keys.includes(active.key);
          cell.button.classList.toggle("is-match", matched);
          cell.button.classList.toggle("is-muted", !!active?.effect && !matched);
        }
        for (const row of rows) row.button.classList.toggle("is-match", active === row || !!active?.keys?.includes(row.key));
      }

      function footer() {
        if (pinned) {
          foot.replaceChildren(...pinned.lines.map(line => el("span", null, line)));
        } else {
          foot.replaceChildren(icon(art.Common, "legend"), el("span", null, labels.unlocked),
            icon(art.CommonOff, "legend"), el("span", null, labels.locked));
        }
      }

      function bind(entry) {
        const { button: b, lines } = entry;
        b.setAttribute("aria-pressed", "false");
        function preview() {
          highlight(entry);
          hint(b, lines);
        }
        function restore() {
          highlight();
          tip.hidden = true;
        }
        b.onpointerenter = event => { if (event.pointerType !== "touch") preview(); };
        b.onpointerleave = restore;
        b.onfocus = () => { if (b.matches(":focus-visible")) preview(); };
        b.onblur = restore;
        b.onclick = () => {
          pinned?.button.setAttribute("aria-pressed", "false");
          pinned = pinned === entry ? null : entry;
          b.setAttribute("aria-pressed", String(!!pinned));
          tip.hidden = true;
          highlight();
          footer();
        };
      }

      const radius = Math.max(...nodes.map(n => Math.max(Math.abs(n.Row - start.Row), Math.abs(n.Col - start.Col))));
      const side = 2 * radius + 1;
      field.style.setProperty("--cqb-side", side);
      for (const node of nodes) {
        const lines = [status(node), ...node.Effects.map(describe)];
        const tile = button("node", lines.join(" · "));
        tile.style.gridArea = (node.Row - start.Row + radius + 1) + "/" + (node.Col - start.Col + radius + 1);
        tile.tabIndex = node.Start ? 0 : -1;
        const grade = node.Start ? "Start" : ["Rare", "Legend", "Unique", "Epic"].includes(node.Grade) ? node.Grade : "Common";
        tile.append(icon(art[grade + (node.Open || node.Start ? "" : "Off")], "frame"));
        const badge = node.Start ? art["job" + Math.floor(selected.Id / 10)] : icons.get(node.Effects[0]?.SkillId);
        if (badge >= 0) {
          const image = icon(badge, node.Start ? "job" : "badge");
          if (!node.Start && !node.Open) image.classList.add("is-locked");
          tile.append(image);
        }
        const cell = { button: tile, node, lines, keys: node.Effects.map(key) };
        bind(cell);
        cells.push(cell);
        field.append(tile);
      }

      field.onkeydown = event => {
        const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
        if (!Object.hasOwn(moves, event.key)) return;
        event.preventDefault();
        const source = cells.find(cell => cell.button === event.target);
        if (!source) return;
        const [dr, dc] = moves[event.key];
        for (let i = 1; i <= side; i++) {
          const target = cells.find(({ node }) => node.Row === source.node.Row + dr * i && node.Col === source.node.Col + dc * i);
          if (!target) continue;
          source.button.tabIndex = -1;
          target.button.tabIndex = 0;
          target.button.focus();
          break;
        }
      };

      const active = totals(nodes);
      effects.append(heading(labels.Active, active.length));
      for (const skill of [true, false]) {
        const group = active.filter(effect => (effect.SkillId > 0) === skill);
        if (!group.length) continue;
        const title = el("h4", "section", skill ? labels.Skills : labels.Stats);
        title.append(el("span", "num", group.length));
        const wrap = el("div", skill ? "skills" : "stats");
        for (const effect of group) {
          const description = describe(effect);
          const code = icons.get(effect.SkillId);
          const badge = skill && code >= 0;
          const b = button(badge ? "skill" : "stat", description);
          b.append(badge ? icon(code, "skill-art") : el("span", null, effectName(effect)), el("span", "num", amount(effect)));
          const row = { effect, key: key(effect), button: b, lines: [description] };
          bind(row);
          rows.push(row);
          wrap.append(b);
        }
        effects.append(title, wrap);
      }
      footer();
    }
    show();
  }

  window.NotMeterCharacterQrBoards = Object.freeze({ render });
})();
