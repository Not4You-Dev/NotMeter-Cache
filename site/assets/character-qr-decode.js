(() => {
  "use strict";

  const maxChunk = 2920;
  const maxPayload = 393210;
  const maxJson = 2 * 1024 * 1024;
  const valid = condition => {
    if (!condition) throw new Error("Invalid NotMeter character QR");
  };

  if (typeof document !== "undefined") {
    const script = document.currentScript.src;
    async function decode(file) {
      valid(file instanceof Blob && file.size >= 24 && file.size <= 32 * 1024 * 1024);
      const fallback = typeof OffscreenCanvas === "undefined" ? await loadImage(file) : null;
      return new Promise((resolve, reject) => {
        const worker = new Worker(script);
        const timeout = setTimeout(() => finish(null), 20000);
        function finish(data) {
          clearTimeout(timeout);
          worker.terminate();
          if (data) resolve(data);
          else reject(new Error("Invalid NotMeter character QR"));
        }
        worker.onmessage = event => finish(event.data);
        worker.onerror = worker.onmessageerror = () => finish(null);
        if (fallback) worker.postMessage(fallback, [fallback.pixels.buffer]);
        else worker.postMessage(file);
      });
    }
    window.NotMeterCharacterQrDecode = Object.freeze({ decode });
    return;
  }

  importScripts("character-qr-codecs.min.js" + self.location.search);
  const codecs = self.NotMeterQrCodecs;
  self.onmessage = async ({ data }) => {
    try {
      const { pixels, width, height } = data instanceof Blob ? await loadImage(data) : data;
      const message = await largeCode(pixels, width, height) || await standardCodes(pixels, width, height);
      valid(message);
      self.postMessage(await snapshot(message));
    } catch {
      self.postMessage(null);
    }
  };

  function dimensions(bytes) {
    const view = new DataView(bytes);
    const u16 = i => view.getUint16(i);
    const u32 = i => view.getUint32(i);
    if (u32(0) === 0x89504e47 && u32(4) === 0x0d0a1a0a && u32(12) === 0x49484452) {
      return [u32(16), u32(20), "image/png"];
    }
    if (u32(0) === 0x52494646 && u32(8) === 0x57454250) {
      const kind = u32(12);
      if (kind === 0x56503858) return [1 + (view.getUint32(24, true) & 0xffffff), 1 + (view.getUint32(27, true) & 0xffffff), "image/webp"];
      if (kind === 0x5650384c) {
        const packed = view.getUint32(21, true);
        return [1 + (packed & 16383), 1 + (packed >>> 14 & 16383), "image/webp"];
      }
      if (kind === 0x56503820) return [view.getUint16(26, true) & 16383, view.getUint16(28, true) & 16383, "image/webp"];
    }
    if (u16(0) === 0xffd8) {
      for (let offset = 2; offset + 9 <= bytes.byteLength;) {
        valid(view.getUint8(offset++) === 255);
        while (view.getUint8(offset) === 255) offset++;
        const marker = view.getUint8(offset++);
        if (marker >= 0xc0 && marker <= 0xc3) return [u16(offset + 5), u16(offset + 3), "image/jpeg"];
        const size = u16(offset);
        valid(size >= 2 && marker !== 0xda);
        offset += size;
      }
    }
    valid(false);
  }

  async function loadImage(file) {
    const [w, h, type] = dimensions(await file.slice(0, 1024 * 1024).arrayBuffer());
    valid(w > 0 && h > 0 && w <= 8192 && h <= 8192 && w * h <= 5120 * 5120);
    const bitmap = await createImageBitmap(file.slice(0, file.size, type));
    const width = bitmap.width + 8, height = bitmap.height + 8;
    valid(bitmap.width * bitmap.height === w * h);
    const canvas = typeof document === "undefined" ? new OffscreenCanvas(width, height) : document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { alpha: false, willReadFrequently: true });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
    context.drawImage(bitmap, 4, 4);
    bitmap.close();
    const pixels = new Uint8Array(width * height);
    for (let y = 0; y < height; y += 128) {
      const { data } = context.getImageData(0, y, width, Math.min(128, height - y));
      for (let i = 0, p = y * width; i < data.length; i += 4) {
        pixels[p++] = (77 * data[i] + 150 * data[i + 1] + 29 * data[i + 2] + 128) >> 8;
      }
    }
    canvas.width = canvas.height = 1;
    return { pixels, width, height };
  }

  const lengthAt = (array, offset) => new DataView(array.buffer, array.byteOffset + offset, 4).getUint32(0, true);
  const prefixOf = array => String.fromCharCode(...array.subarray(0, 8));
  const isCharacter = prefix => /^NMCHAR[1-5]\.$/.test(prefix);
  async function matches(bytes, digest) {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    return digest.every((value, i) => hash[i] === value);
  }

  const gridSide = size => Math.ceil(Math.sqrt(Math.ceil((size + 28) / 199) * 2040) / 16) * 16;
  const rim = 10;
  async function largeCode(pixels, width, height) {
    const minimum = gridSide(maxChunk + 1) + 2 * rim;
    if (width < minimum || height < minimum) return null;
    for (let y = 1; y <= height - minimum; y++) {
      const row = y * width;
      for (let probe = minimum - 1; probe < width; probe += minimum) {
        if (pixels[row + probe] >= 128) continue;
        let left = probe, right = probe + 1;
        while (left && pixels[row + left - 1] < 128) left--;
        while (right < width && pixels[row + right] < 128) right++;
        probe = right;
        const span = right - left;
        if (!left || right === width || span < minimum || y + span * 0.95 >= height ||
            pixels[(y + (span >> 1)) * width + left + 1] >= 128) continue;
        let top = y, bottom = y + 1;
        while (top && y - top < 32 && pixels[(top - 1) * width + left + 1] < 128) top--;
        if (!top || y - top === 32) continue;
        while (bottom < height && pixels[bottom * width + left + 1] < 128) bottom++;
        if (bottom === height || Math.abs(bottom - top - span) > Math.floor(span / 20) + 2) continue;
        function edge(origin, inward, along, length) {
          let sum = 0;
          for (let i = 1; i <= 16; i++) {
            const k = origin + Math.floor(length * i / 17) * along;
            sum += pixels[k] + pixels[k - inward] - 255;
          }
          return sum / (16 * 255);
        }
        const result = await readFrame(pixels, width,
          left + edge(top * width + left, 1, width, bottom - top),
          top + edge(top * width + left, width, 1, span),
          right - edge(top * width + right - 1, -1, width, bottom - top),
          bottom - edge((bottom - 1) * width + left, -width, 1, span));
        if (result) return result;
      }
    }
    return null;
  }

  async function readFrame(pixels, width, left, top, right, bottom) {
    const max = Math.min(gridSide(maxPayload), Math.floor(right - left) + 1 - 2 * rim);
    for (let side = gridSide(maxChunk + 1); side <= max; side += 16) {
      const extent = side + 2 * rim;
      const dx = (right - left) / extent, dy = (bottom - top) / extent;
      const dark = (x, y) => pixels[Math.floor(top + y * dy) * width + Math.floor(left + x * dx)] < 128;
      if (!dark(5, 5) || dark(3, 3) || !dark(extent - 5, 5) || dark(extent - 3, 3) ||
          !dark(5, extent - 5) || dark(3, extent - 3)) continue;
      let errors = 0;
      for (let i = 0; i < 32 && errors <= 5; i++) {
        const offset = (i * 37 + Math.floor(i * i * 11 / 2)) % (side / 4);
        const pos = rim + offset * 2 + 1, black = !(offset & 1);
        if (dark(pos, 5) !== black) errors++;
        if (dark(5, pos) !== black) errors++;
      }
      if (errors > 5) continue;
      const xs = Int32Array.from({ length: side }, (_, i) => left + (i + rim + .5) * dx);
      const ys = Int32Array.from({ length: side }, (_, i) => Math.floor(top + (i + rim + .5) * dy) * width);
      const message = await readWords(side, (x, y) => pixels[ys[y] + xs[x]] < 128);
      if (message) return message;
      if (Math.min(dx, dy) < 1.7) {
        const samples = (start, size, stride) => Array.from({ length: side }, (_, i) => {
          const center = start + (i + rim + .5) * size;
          const offset = Math.floor(center) + .5 - center;
          const overlap = Math.max(0, .5 + Math.abs(offset) - size / 2);
          return { step: Math.sign(offset) * stride, weight: overlap / (1 - overlap) };
        });
        const cols = samples(left, dx, 1), rows = samples(top, dy, width);
        const recovered = await readWords(side, (x, y) => {
          const p = xs[x] + ys[y], q = p + rows[y].step;
          const a = pixels[p] + cols[x].weight * (pixels[p] - pixels[p + cols[x].step]);
          const b = pixels[q] + cols[x].weight * (pixels[q] - pixels[q + cols[x].step]);
          return a + rows[y].weight * (a - b) < 128;
        });
        if (recovered) return recovered;
      }
    }
    return null;
  }

  async function readWords(side, dark) {
    const blocks = Math.floor(side * side / 2040);
    const word = new Int32Array(255);
    let packet, prefix;
    for (let b = 0; b < blocks; b++) {
      for (let i = 0; i < 255; i++) {
        const index = i * blocks + b;
        const x = index % (side / 4) * 4, y = Math.floor(index / (side / 4)) * 2;
        let symbol = Math.imul(index, 0x9e3779b1) >>> 24;
        for (let bit = 0; bit < 8; bit++) {
          if (dark(x + (bit & 3), y + (bit >> 2))) symbol ^= 1 << bit;
        }
        word[i] = symbol;
      }
      try { codecs.correct(word); } catch { return null; }
      if (!b) {
        prefix = prefixOf(word);
        const length = lengthAt(Uint8Array.from(word.subarray(8, 12)), 0);
        if (!isCharacter(prefix) || length <= maxChunk || length > maxPayload || gridSide(length) !== side) return null;
        packet = new Uint8Array(28 + length);
      }
      const start = b * 199;
      packet.set(word.subarray(0, Math.min(199, packet.length - start)), start);
      if (start + 199 >= packet.length) break;
    }
    if (!await matches(packet.subarray(0, -16), packet.subarray(-16))) return null;
    return { prefix, bytes: packet.subarray(12, -16) };
  }

  function findCorners(pixels, width, height, threshold) {
    const result = [];
    const edge = (i, step) => (pixels[i] + pixels[i + step] - 255) / 255;
    for (let y = 0; y <= height - 7; y++) {
      for (let x = 0; x <= width - 7; x++) {
        const i = y * width + x;
        if (pixels[i] >= threshold || (x && pixels[i - 1] < threshold) || (y && pixels[i - width] < threshold)) continue;
        let w = 1, h = 1;
        while (x + w < width && pixels[i + w] < threshold) w++;
        if (w < 6) continue;
        while (y + h < height && pixels[i + h * width] < threshold) h++;
        if (h < 6) continue;
        let left = x, top = y;
        if (x && pixels[i + width - 1] < threshold && (x < 2 || pixels[i + width - 2] >= threshold)) {
          left--;
          w++;
        } else if (y && pixels[i - width + 1] < threshold && (y < 2 || pixels[i - 2 * width + 1] >= threshold)) {
          top--;
          h++;
        }
        if (h < 7 || w < 7 || Math.abs(w - h) > 2) continue;
        const midRow = (top + (h >> 1)) * width + left, midCol = top * width + left + (w >> 1);
        const x0 = left ? edge(midRow, -1) : 0, y0 = top ? edge(midCol, -width) : 0;
        const x1 = left + w === width ? 0 : edge(midRow + w - 1, 1);
        const y1 = top + h === height ? 0 : edge(midCol + (h - 1) * width, width);
        const box = { x: left + x0, y: top + y0, w: w - x0 - x1, h: h - y0 - y1 };
        let differences = 0;
        for (let r = 0; r < 7 && differences <= 3; r++) {
          const row = width * Math.floor(box.y + (r + .5) * box.h / 7);
          for (let c = 0; c < 7; c++) {
            const dark = Math.max(Math.abs(c - 3), Math.abs(r - 3)) !== 2;
            if (dark !== (pixels[row + Math.floor(box.x + (c + .5) * box.w / 7)] < 128)) differences++;
          }
        }
        if (differences <= 3) result.push(box);
        if (result.length === 576) return result;
      }
    }
    return result;
  }

  function readTile(pixels, width, origin, right, bottom) {
    const w = right.x + right.w - origin.x, h = bottom.y + bottom.h - origin.y;
    if (Math.abs(w - h) > 3) return null;
    const pitch = (origin.w + origin.h + right.w + bottom.h) / 28;
    const guess = Math.round(((w + h) / (2 * pitch) - 17) / 4);
    for (const delta of [0, -1, 1, -2, 2, -3, 3, -4, 4]) {
      const version = guess + delta;
      if (version < 1 || version > 40) continue;
      const size = 17 + version * 4, bits = new codecs.BitMatrix(size);
      for (let y = 0; y < size; y++) {
        const row = width * Math.floor(origin.y + (y + .5) * h / size);
        for (let x = 0; x < size; x++) {
          if (pixels[row + Math.floor(origin.x + (x + .5) * w / size)] < 128) bits.set(x, y);
        }
      }
      try {
        const segments = codecs.read(bits);
        if (segments?.length === 1) return segments[0];
      } catch {}
    }
    return null;
  }

  async function standardCodes(pixels, width, height) {
    const groups = new Map();
    for (const threshold of [128, 180]) {
      const corners = findCorners(pixels, width, height, threshold);
      for (const corner of corners) {
        const right = corners.find(c => c.x >= corner.x + 2 * corner.w && Math.abs(c.y - corner.y) <= 1);
        if (!right) continue;
        const below = corners.find(c => c.y >= corner.y + 2 * corner.h && Math.abs(c.x - corner.x) <= 1);
        if (!below) continue;
        const packet = readTile(pixels, width, corner, right, below);
        if (!packet || packet.length <= 23 || packet.length > 23 + maxChunk || packet[8]) continue;
        const prefix = prefixOf(packet), index = packet[21], total = packet[22];
        if (!isCharacter(prefix) || index >= total || total > 144) continue;
        const id = String.fromCharCode(...packet.subarray(0, 21), total);
        if (!groups.has(id)) groups.set(id, new Map());
        const chunks = groups.get(id);
        chunks.set(index, packet.subarray(23));
        if (chunks.size !== total) continue;
        const size = [...chunks.values()].reduce((sum, part) => sum + part.length, 0);
        if (size > maxPayload) continue;
        const bytes = new Uint8Array(size);
        for (let i = 0, offset = 0; i < total; i++) {
          bytes.set(chunks.get(i), offset);
          offset += chunks.get(i).length;
        }
        if (await matches(bytes, packet.subarray(9, 21))) return { prefix, bytes };
      }
    }
    return null;
  }

  function integer(value, min, max) {
    valid(Number.isInteger(value) && value >= min && value <= max);
    return value;
  }

  function list(value, max, min = 0) {
    valid(Array.isArray(value));
    integer(value.length, min, max);
    return value;
  }

  function unique(items, key) {
    valid(new Set(items.map(key)).size === items.length);
  }

  function wings(input) {
    list(input, 2 + 4096 * 2, 2);
    valid(input.length % 2 === 0);
    const [EquippedId, AppearanceId] = input;
    const Entries = [], ids = new Set();
    for (let i = 2; i < input.length; i += 2) {
      const Id = integer(input[i], 30000000, 40999999);
      valid((Id < 31000000 || Id >= 40000000) && !ids.has(Id));
      ids.add(Id);
      Entries.push({ Id, Level: integer(input[i + 1], 0, 10) });
    }
    valid((EquippedId === 0 || ids.has(EquippedId)) && (AppearanceId === 0 || ids.has(AppearanceId)));
    return { EquippedId, AppearanceId, Entries };
  }

  function pantheon(input) {
    list(input, 6, 2);
    const ActivePage = integer(input[0], 0, 5);
    const placed = new Set();
    const Pages = input.slice(1).map(page => {
      list(page, 18, 1);
      const Page = integer(page[0], input.length === 2 ? 0 : 1, 5);
      const Slots = [];
      for (let Slot = 1; Slot < page.length; Slot++) {
        const ItemId = integer(page[Slot], 0, 65535);
        if (!ItemId) continue;
        Slots.push({ Slot, ItemId });
        placed.add(ItemId);
      }
      unique(Slots, s => s.ItemId);
      return { Page, Slots };
    });
    unique(Pages, p => p.Page);
    valid(Pages.some(p => p.Page === ActivePage));
    return { ActivePage, Owned: [...placed].sort((a, b) => a - b), Pages };
  }

  function quickBar(data) {
    list(data, 5000, 2);
    const order = [2, 3, 4, 5, 20, 21, 22, 23, 6, 7, 0, 1];
    let cursor = 0;
    const take = (max, min = 0) => integer(data[cursor++], min, max);
    function skill(required = false) {
      const n = take(19999999);
      if (!required && !n) return 0;
      return n >= 1100 && n <= 1999 ? n * 10000 : integer(n, 11000000, 19999999);
    }
    const Active = take(5), count = take(5, 1);
    const Pages = Array.from({ length: count }, () => ({
      Number: take(5, count === 1 ? 0 : 1),
      Slots: order.map(SlotId => {
        const Primary = skill(), Contexts = Array.from({ length: 4 }, () => skill());
        const macro = take(256);
        return { SlotId, Primary, Contexts, MacroNo: macro ? macro - 1 : null };
      })
    }));
    unique(Pages, p => p.Number);
    valid(Pages.some(p => p.Number === Active));
    const presets = take(6);
    let Macros = null, Tree = null;
    if (presets) {
      const Presets = Array.from({ length: presets - 1 }, () => ({
        Number: take(5, 1),
        Steps: Array.from({ length: take(255) }, () => {
          const SlotId = take(23);
          valid(order.includes(SlotId));
          return { SlotId, DelayMs: take(9900, 10) };
        })
      }));
      unique(Presets, p => p.Number);
      Macros = { Presets };
    }
    const levels = take(256);
    if (levels) {
      const Skills = Array.from({ length: levels }, () => ({ SkillId: skill(true), Level: take(99, 1), BaseLevel: take(99) }));
      unique(Skills, s => s.SkillId);
      const Specializations = Array.from({ length: take(64, 1) }, () => {
        const SkillId = skill(true);
        valid(Skills.some(s => s.SkillId === SkillId));
        const Slots = Array.from({ length: take(5, 1) }, () => {
          const packed = take(55, 10), part = packed % 10;
          valid(part <= 5);
          return { Slot: Math.floor(packed / 10), PartId: part ? SkillId + part * 10 : 0 };
        });
        unique(Slots, s => s.Slot);
        unique(Slots.filter(s => s.PartId), s => s.PartId);
        return { SkillId, Slots };
      });
      unique(Specializations, t => t.SkillId);
      Tree = { Skills, Specializations };
    }
    valid(cursor === data.length);
    return { Active, Pages, Macros, Tree };
  }

  function object(o) {
    valid(o !== null && typeof o === "object" && !Array.isArray(o));
    return o;
  }

  function label(value) {
    valid(typeof value === "string" && value.length <= 512 && !/[\u0000-\u001f\u007f-\u009f]/.test(value));
  }

  function valueText(value) {
    valid(typeof value === "string" && value.length <= 4096);
  }

  function number(value, min, max) {
    valid(Number.isFinite(value) && value >= min && value <= max);
  }

  function validateShape(value, depth = 0) {
    valid(depth <= 24);
    if (value === null || typeof value !== "object") return;
    for (const key of Object.keys(value)) {
      valid(key !== "__proto__" && key !== "constructor" && key !== "prototype");
      validateShape(value[key], depth + 1);
    }
  }

  function validateEquipment(profile) {
    function validateSet(set) {
      label(set.Name);
      set.Id ??= "";
      label(set.Id);
      integer(set.Equipped, 0, 128);
      integer(set.Active, 0, 2147483647);
    }
    list(profile.Sets, 64).forEach(validateSet);
    const gear = list(profile.Gear, 64).concat(list(profile.Arcana, 32));
    unique(gear, item => item.Slot);
    for (const item of gear) {
      integer(item.Slot, 1, 2147483647);
      [item.Name, item.Icon, item.Grade].forEach(label);
      integer(item.Enchant, 0, 10000);
      integer(item.Exceed, 0, 10000);
      const d = object(item.Detail);
      [d.Grade, d.Category, d.SoulRate].forEach(label);
      if (d.Set != null) validateSet(d.Set);
      d.Additional ??= [];
      for (const lines of [d.Base, d.Breakthrough, d.Soul, d.Skills, d.Stones, d.GodStones, d.Bonuses, d.Additional]) {
        for (const line of list(lines, 128)) {
          line.StatId ??= "";
          line.Icon ??= "";
          line.Description ??= "";
          [line.Name, line.StatId, line.Icon].forEach(label);
          [line.Value, line.Description].forEach(valueText);
        }
      }
      if (d.Arcana != null) {
        [d.Arcana.Name, d.Arcana.Race].forEach(label);
        for (const piece of list(d.Arcana.Pieces, 64)) label(piece.Name);
        integer(d.Arcana.MaxSkills, 0, 128);
        integer(d.Arcana.ExtraStats, 0, 128);
      }
    }
    for (const stone of list(profile.Stones, 256)) {
      stone.StatId ??= "";
      [stone.Name, stone.StatId].forEach(label);
      number(stone.Value, -1e9, 1e9);
    }
    if (profile.DirectionalStats != null) {
      valid(profile.Key.Region === "KR" || profile.Key.Region === "TW");
      const stats = list(profile.DirectionalStats, 2);
      for (const entry of stats) {
        valid(entry?.StatId === "AmplifyFrontBackAttack" || entry?.StatId === "DecreaseFrontBackAttack");
        label(entry.Name);
        label(entry.Value);
      }
      unique(stats, entry => entry.StatId);
    }
  }

  function resolveEquipmentSets(profile) {
    const groups = new Map();
    for (const item of profile.Gear) {
      const set = item.Detail.Set;
      if (!set || item.IsArcana) continue;
      const id = set.Id ? "id:" + set.Id : set.Name ? "name:" + set.Name : "slot:" + item.Slot;
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id).push(item);
    }
    if (!groups.size) return;
    const sets = [];
    for (const items of groups.values()) {
      const ids = new Set(items.map(item => item.Id));
      const count = items.length + profile.Gear.filter(g => !g.IsArcana && !g.Detail.Set && ids.has(g.Id)).length;
      const set = items.map(i => i.Detail.Set).reduce((a, b) => b.Equipped > a.Equipped ? b : a);
      const Equipped = Math.max(count, set.Equipped);
      let Active = 0;
      for (const item of items) {
        for (const bonus of item.Detail.Bonuses) {
          if (/^\d+$/.test(bonus.Name) && +bonus.Name <= Equipped) Active = Math.max(Active, +bonus.Name);
        }
      }
      const resolved = { ...set, Equipped, Active: Active || set.Active };
      if (resolved.Active > 0) sets.push(resolved);
      for (const item of items) item.Detail.Set = resolved;
    }
    profile.Sets = sets.sort((a, b) => b.Active - a.Active || a.Name.localeCompare(b.Name));
  }

  function validateBoards(profile, boards) {
    const definitions = list(profile.Daevanion, 32);
    unique(definitions, board => board.Id);
    valid(definitions.filter(board => board.Available).length === Object.keys(object(boards)).length);
    for (const board of definitions) {
      integer(board.Id, 1, 2147483647);
      label(board.Name);
      integer(board.Total, 0, 1024);
      integer(board.Open, 0, 2147483647);
      if (!board.Available) continue;
      const nodes = list(boards[board.Id], 1024, 1);
      valid((!board.Total || nodes.length === board.Total + 1) && nodes.filter(n => n.Start).length === 1);
      unique(nodes, node => node.Id);
      unique(nodes, node => node.Row * 32 + node.Col);
      for (const node of nodes) {
        integer(node.Id, 1, 2147483647);
        integer(node.Row, 1, 32);
        integer(node.Col, 1, 32);
        label(node.Grade);
        for (const effect of list(node.Effects, 32)) {
          label(effect.Name);
          number(effect.Value, -1e9, 1e9);
        }
      }
    }
  }

  function validateInsight(info) {
    valid(typeof info.Pages === "string" && info.Pages.length <= 24);
    info.Pages = Array.from(atob(info.Pages), ch => ch.charCodeAt(0));
    list(info.Pages, 16, 1);
    valid(!info.Pages.includes(0) && new Set(info.Pages).size === info.Pages.length);
    const families = Object.entries(object(info.Families));
    list(families, 5, 1);
    for (const [id, family] of families) {
      integer(+id, 2, 6);
      integer(family.Level, 0, 10);
      number(family.Experience, 0, 1e19);
      for (const [page, slots] of Object.entries(object(family.Panels))) {
        valid(info.Pages.includes(+page));
        for (const slot of list(slots, 9, 9)) {
          if (slot === null) continue;
          integer(slot.Grade, 0, 6);
          integer(slot.Stat, 0, 65535);
          number(slot.Value, 0, 1e19);
        }
      }
    }
  }

  function validateSnapshot(data) {
    validateShape(data);
    const profile = object(data.Profile), key = object(profile.Key);
    [key.Name, key.Job, profile.ServerName, profile.AppearanceTitle].forEach(label);
    valid(["KR", "TW", "WW"].includes(key.Region) && key.Name.length > 0 && key.Name.length <= 64 &&
      !/[*█■<>]/.test(key.Name) && profile.CharacterId === "" && profile.MissingDetails === 0);
    integer(key.Server, 1, 65535);
    integer(profile.ItemLevel, 0, 2147483647);
    integer(profile.CombatPower, 0, 2147483647);
    for (const date of [data.CreatedAt, profile.CheckedAt]) {
      label(date);
      valid(/^\d{4}-/.test(date) && Number(date.slice(0, 4)) >= 2025 && Number.isFinite(Date.parse(date)));
    }
    list(profile.Titles, 128).forEach(label);
    profile.Skills ??= [];
    profile.Daevanion ??= [];
    profile.Arcana ??= [];
    for (const skill of list(profile.Skills, 512)) {
      [skill.Name, skill.Category, skill.IconUrl].forEach(label);
      integer(skill.Level, 0, 10000);
    }
    for (const row of list(data.Weekly ?? [], 512)) {
      integer(row.Rank, 1, 2147483647);
      [row.Dungeon, row.Boss].forEach(label);
    }
    validateEquipment(profile);
    resolveEquipmentSets(profile);
    validateBoards(profile, data.Boards);
    validateInsight(data.Insight);
    if (data.Sheet != null) {
      const values = Object.entries(object(data.Sheet.Values));
      list(values, 512);
      for (const [key, val] of values) {
        integer(+key, 1, 65535);
        number(val, -1e12, 1e12);
      }
      const buffs = list(data.Sheet.Buffs, 512);
      for (const code of buffs) integer(code, 1, 2147483647);
      valid(new Set(buffs).size === buffs.length);
    }
    if (data.Pantheon != null) {
      valid(data.Sheet);
      data.Pantheon = pantheon(data.Pantheon);
    }
    if (data.QuickBar != null) data.QuickBar = quickBar(data.QuickBar);
    if (data.Wings != null) data.Wings = wings(data.Wings);
  }

  async function snapshot({ prefix, bytes }) {
    valid(bytes.length > 16 && bytes.length <= maxPayload);
    const size = integer(lengthAt(bytes, 0), 1, maxJson);
    const json = codecs.unpack(bytes.subarray(16), size);
    valid(json.length === size && await matches(json, bytes.subarray(4, 16)));
    const data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(json));
    valid(prefix === "NMCHAR" + (data.Wings ? 5 : data.QuickBar ? 4 : data.Pantheon ? 3 : data.Sheet ? 2 : 1) + ".");
    validateSnapshot(data);
    return data;
  }
})();
