(() => {
  "use strict";

  const ARCANA_COLUMN_COUNT = 5;
  const FONT_FAMILY = '"Pretendard", "Noto Sans KR", "Malgun Gothic", sans-serif';
  const GRADE_COLORS = Object.freeze({
    Common: "#d8e0e4", Rare: "#67ca70", Legend: "#59a9e8",
    Unique: "#f1b455", Epic: "#f27b3b", Mythic: "#ec5a5a",
  });

  const EQUIPMENT_WIDTH = 2290;
  const EQUIPMENT_COLUMN_COUNT = 5;
  const CARD_GAP = 13;
  const CARD_PAD = 25;
  const CARD_WIDTH = (EQUIPMENT_WIDTH - CARD_PAD * 2 - CARD_GAP * (EQUIPMENT_COLUMN_COUNT - 1)) / EQUIPMENT_COLUMN_COUNT;
  const CARD_HALF = (CARD_WIDTH - 60) / 2;
  const CARD_FONT = '"Pretendard Variable", ' + FONT_FAMILY;
  const NUMBER_FONT = '"JetBrains Mono", monospace';

  async function createBlob(model) {
    if (!Array.isArray(model?.gear) || !Array.isArray(model.accessories)) {
      throw new Error("Invalid equipment snapshot model");
    }
    const items = [...model.gear, ...model.accessories];
    const urls = new Set([model.background, model.brandIcon, model.jobIcon, model.stoneIcon, model.combatPowerIcon]);
    for (const item of items) {
      urls.add(item.icon);
      for (const row of [...item.soul, ...item.stones, ...item.gods]) urls.add(row.icon);
    }
    for (const skill of model.soulSkills) urls.add(skill.icon);
    const [images] = await Promise.all([loadImageUrls(urls), document.fonts?.ready]);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Canvas is unavailable");
    const layout = layoutEquipment(context, items, model);
    const scale = Math.min(1.75, 4095 / layout.height, Math.sqrt(14500000 / (EQUIPMENT_WIDTH * layout.height)));
    canvas.width = Math.ceil(EQUIPMENT_WIDTH * scale);
    canvas.height = Math.ceil(layout.height * scale);
    context.scale(scale, scale);
    context.textBaseline = "middle";
    context.fillStyle = "#0b1017";
    context.fillRect(0, 0, EQUIPMENT_WIDTH + 1, layout.height + 1);
    drawGearHeader(context, model, images, layout.count);
    for (const row of layout.rows) {
      row.cards.forEach((card, col) => {
        drawGearCard(context, images, model, card, CARD_PAD + col * (CARD_WIDTH + CARD_GAP), row.y, row.height);
      });
    }
    drawGearTotals(context, model, images, layout);
    return canvasBlob(canvas);
  }

  function gearText(ctx, text, x, y, size, weight, color, limit, font = CARD_FONT) {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    const label = String(text ?? "");
    const width = Math.min(limit, ctx.measureText(label).width);
    ctx.fillText(label, x, y, limit);
    return x + width;
  }

  function gearLines(ctx, text, width) {
    const lines = [];
    let line = "";
    for (const word of String(text || "").split(/\s+/)) {
      const candidate = line ? line + " " + word : word;
      if (ctx.measureText(candidate).width <= width) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = "";
      for (const char of word) {
        if (line && ctx.measureText(line + char).width > width) {
          lines.push(line);
          line = "";
        }
        line += char;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  function layoutEquipment(ctx, items, model) {
    const rows = [], notes = [], totals = [];
    let y = 142, count = 0;
    function column(entries, stone) {
      let height = 0;
      const lines = entries.map(entry => {
        ctx.font = `680 16px ${CARD_FONT}`;
        const valueWidth = Math.min(88, Math.ceil(ctx.measureText(entry.value).width) + 2);
        const iconSize = entry.skill || entry.god ? 20 : stone ? 17 : 0;
        ctx.font = `550 16px ${CARD_FONT}`;
        const names = gearLines(ctx, entry.name, CARD_HALF - valueWidth - (iconSize ? iconSize + 5 : 0) - 5);
        if (entry.god) height += 12;
        const line = { entry, names, valueWidth, iconSize, offset: height };
        height += 25 + Math.max(0, names.length - 1) * 20;
        return line;
      });
      return { lines, height };
    }
    for (let start = 0; start < items.length; start += EQUIPMENT_COLUMN_COUNT) {
      const cards = items.slice(start, start + EQUIPMENT_COLUMN_COUNT).map(item => {
        const left = column(item.soul, false);
        const right = column([...item.stones, ...item.gods], true);
        const options = Math.max(left.height, right.height);
        count += item.stones.length;
        ctx.font = `700 20px ${CARD_FONT}`;
        const title = gearLines(ctx, item.name, CARD_WIDTH - 111 - (item.exceedLevel ? 31 : 0) - ctx.measureText(item.enhanceText).width);
        const heading = (options ? 80 : 71) + Math.max(0, title.length - 1) * 24;
        return { item, title, heading, left, right, options };
      });
      const head = Math.max(...cards.map(card => card.heading));
      const body = Math.max(...cards.map(card => card.options));
      const height = head + (body ? body + 54 : 0);
      rows.push({ cards, y, height, head });
      for (const card of cards) card.head = head;
      y += height + CARD_GAP;
    }
    ctx.font = `550 16px ${CARD_FONT}`;
    const gods = items.flatMap(item => item.gods.map(god => ({ ...god, slot: item.slotName })));
    const noteWidth = (EQUIPMENT_WIDTH - CARD_PAD * 2 - 60) / 2;
    for (let index = 0; index < gods.length; index += 2) {
      const pair = gods.slice(index, index + 2).map((god, j) => {
        const lines = gearLines(ctx, god.description, noteWidth - 395);
        return { god, lines, x: CARD_PAD + 10 + j * (noteWidth + 60), y };
      });
      notes.push(...pair);
      y += Math.max(...pair.map(note => Math.max(1, note.lines.length))) * 21 + 17;
    }
    const top = y;
    y += 7;
    for (const [label, total, values, skill] of [
      [model.labels.soulSkills, model.soulSkills.length, model.soulSkills, true],
      [model.labels.manastoneTotals, count, model.stones, false],
    ]) {
      const lines = [[]];
      const available = EQUIPMENT_WIDTH - CARD_PAD * 2 - 225;
      let used = 0;
      for (const value of values) {
        ctx.font = `580 16px ${CARD_FONT}`;
        const name = Math.ceil(ctx.measureText(value.name).width);
        ctx.font = `680 16px ${skill ? NUMBER_FONT : CARD_FONT}`;
        const width = Math.min(available, name + Math.ceil(ctx.measureText(value.valueText).width) + (skill ? 44 : 10));
        if (used && used + width > available) {
          lines.push([]);
          used = 0;
        }
        lines[lines.length - 1].push({ value, width });
        used += width + 12;
      }
      const height = 18 + lines.length * 34;
      totals.push({ label, total, lines, skill, available, height, y });
      y += height;
    }
    return { rows, notes, count, totals, top, height: y + 71 };
  }

  function drawSnapshotPower(ctx, model, images, right, center, size = 27, edge = 24) {
    const icon = images.get(model.combatPowerIcon);
    const value = model.combatPowerText || "—";
    ctx.save();
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = `720 ${size}px ${NUMBER_FONT}`;
    ctx.fillStyle = "#6cece4";
    ctx.fillText(value, right, center, 160);
    let left = right - Math.min(160, ctx.measureText(value).width);
    if (icon) {
      left -= edge + 8;
      ctx.drawImage(icon, left, center - edge / 2, edge, edge);
    } else {
      ctx.font = `700 17px ${CARD_FONT}`;
      ctx.fillText("CP", left - 8, center);
      left -= 34;
    }
    ctx.restore();
    return left;
  }

  function drawGearHeader(ctx, model, images, count) {
    const width = EQUIPMENT_WIDTH - 2 * CARD_PAD;
    const panorama = images.get(model.background);
    ctx.save();
    roundedRect(ctx, CARD_PAD, 25, width, 104, 12, "#151d28");
    ctx.clip();
    if (panorama) {
      const h = panorama.naturalWidth * 104 / width;
      ctx.drawImage(panorama, 0, (panorama.naturalHeight - h) * .43, panorama.naturalWidth, h, CARD_PAD, 25, width, 104);
    }
    const shade = ctx.createLinearGradient(CARD_PAD, 0, CARD_PAD + width, 0);
    shade.addColorStop(.1, "#111721ec");
    shade.addColorStop(.32, "#13191d55");
    shade.addColorStop(.57, "#10131be3");
    shade.addColorStop(1, "#11151c");
    ctx.fillStyle = shade;
    ctx.fillRect(CARD_PAD, 25, width, 104);
    ctx.restore();
    roundedRect(ctx, CARD_PAD, 25, width, 104, 12, "transparent", "#534637");
    let x = gearText(ctx, model.characterName, 57, 78, 41, 790, "#ffdb96", 360) + 21;
    const job = images.get(model.jobIcon);
    if (job) ctx.drawImage(job, x, 63, 28, 28);
    x = gearText(ctx, model.className, x + 35, 78, 22, 620, "#d3dce6", 176);
    for (const label of [model.serverName, model.loadoutType]) {
      ctx.fillStyle = "#59677599";
      ctx.fillRect(x + 17, 68, 1, 18);
      const mode = label === model.loadoutType;
      x = gearText(ctx, label, x + 35, 78, mode ? 19 : 22, 650, mode ? "#8ee0dd" : "#d3dce6", mode ? 100 : 190);
    }
    const metrics = [
      [model.snapshotKicker, ""],
      [model.labels.gear, model.gear.length],
      [model.labels.accessories, model.accessories.length],
      [model.labels.itemStones, count],
    ];
    ctx.save();
    ctx.textAlign = "right";
    const right = EQUIPMENT_WIDTH - 57;
    const levelWidth = gearText(ctx, model.itemLevelText, right, 78, 24, 670, "#f4f1e9", 160, NUMBER_FONT) - right;
    const labelX = right - levelWidth - 13;
    const labelWidth = gearText(ctx, model.labels.itemLevel, labelX, 78, 17, 550, "#acb9c8", 132) - labelX;
    let end = drawSnapshotPower(ctx, model, images, labelX - labelWidth - 24, 78) - 22;
    ctx.fillStyle = "#67728099";
    ctx.fillRect(end, 66, 1, 22);
    end -= 22;
    for (let i = metrics.length - 1; i >= 0; i--) {
      const [label, value] = metrics[i];
      if (i) end -= gearText(ctx, value, end, 78, 17, 670, "#f4f1e9", 50, NUMBER_FONT) - end + 7;
      end -= gearText(ctx, label, end, 78, i ? 17 : 19, i ? 550 : 700, i ? "#acb9c8" : "#f4f1e9", i ? 132 : 190) - end + 22;
      if (i === 1) {
        ctx.fillStyle = "#67728099";
        ctx.fillRect(end, 66, 1, 22);
        end -= 22;
      }
    }
    ctx.restore();
  }

  function drawGearCard(ctx, images, model, card, x, y, height) {
    const { item, title, head, options } = card;
    const width = CARD_WIDTH;
    const size = options ? 53 : 44;
    const color = { Epic: "#ffb17c", Unique: "#f4d181", Special: "#accef2" }[item.grade] || GRADE_COLORS[item.grade] || GRADE_COLORS.Common;
    roundedRect(ctx, x, y, width, height, 10, "#101720", "#34404d");
    const shade = ctx.createLinearGradient(x, y, x + width, y);
    shade.addColorStop(0, "#22252c");
    shade.addColorStop(1, "#141c26");
    roundedRect(ctx, x + 1, y + 1, width - 2, head - 2, 9, shade);
    const artX = x + 18, artY = y + 14;
    roundedRect(ctx, artX, artY, size, size, 8, color + "15", color + "80");
    const icon = images.get(item.icon);
    if (icon) ctx.drawImage(icon, artX + 1, artY + 1, size - 2, size - 2);
    const textX = artX + size + 14;
    const end = x + width - 18;
    let next = gearText(ctx, item.slotName, textX, y + 24, 15, 660, "#e3e9ef", 137);
    if (item.gradeName) {
      ctx.fillStyle = "#56616e";
      ctx.fillRect(next + 10, y + 18, 1, 11);
      next = gearText(ctx, item.gradeName, next + 20, y + 24, 14, 540, "#acb9c8", 95);
    }
    if (item.level) gearText(ctx, `Lv.${item.level}`, next + 10, y + 24, 13, 530, "#8e9eb2", end - next - 10, NUMBER_FONT);
    const center = y + (options ? 52 : 48);
    if (item.exceedLevel) drawEquipmentExceedMark(ctx, textX + 4, center - 9, item.exceedLevel);
    const nameX = gearText(ctx, item.enhanceText, textX + (item.exceedLevel ? 31 : 0), center, options ? 20 : 18, 760, color, 58) + 6;
    title.forEach((line, j) => gearText(ctx, line, nameX, center + j * 24, options ? 20 : 18, 690, color, end - nameX));
    if (!options) return;
    ctx.fillStyle = "#2c3643";
    ctx.fillRect(x, y + head, width, 1);
    ctx.fillRect(x + width / 2, y + head + 14, 1, height - head - 28);
    const side = (column, left, label, count, stone) => {
      const right = left + CARD_HALF;
      const heading = gearText(ctx, label, left, y + head + 22, 15, 700, stone ? "#f1c36f" : "#8ee0dd", CARD_HALF - 36);
      gearText(ctx, count, heading + 7, y + head + 22, 14, 570, "#8e9eb2", 29, NUMBER_FONT);
      if (!column.lines.length) gearText(ctx, "—", left, y + head + 51, 15, 520, "#8e9eb2", CARD_HALF);
      for (const { entry, names, valueWidth, iconSize, offset } of column.lines) {
        const lineY = y + head + 51 + offset;
        if (entry.god) {
          ctx.fillStyle = "#363f4a";
          ctx.fillRect(left, lineY - 18, CARD_HALF, 1);
        }
        const image = images.get(entry.icon) || (stone && images.get(model.stoneIcon));
        if (image && iconSize) drawImageCover(ctx, image, left, lineY - iconSize / 2, iconSize, iconSize, 4);
        const labelX = left + (iconSize ? iconSize + 5 : 0);
        const textColor = entry.god ? "#c6b2f8" : entry.isAmplification ? "#f1c36f" : "#d0d4dc";
        names.forEach((line, j) => gearText(ctx, line, labelX, lineY + j * 20, 16, entry.isAmplification ? 675 : 550,
          textColor, right - labelX - valueWidth - 5));
        if (entry.value) {
          ctx.textAlign = "right";
          const valueColor = entry.skill ? "#8ee0dd" : entry.isAmplification ? "#f1c36f" : stone ? "#ffe1a2" : "#f4f1e9";
          gearText(ctx, entry.value, right, lineY, 16, 680, valueColor, valueWidth);
          ctx.textAlign = "left";
        }
      }
    };
    side(card.left, x + 17, model.labels.soulSkills, item.soul.length, false);
    side(card.right, x + width / 2 + 13, model.labels.itemStones, item.stones.length, true);
  }

  function drawGearTotals(ctx, model, images, layout) {
    for (const { god, lines, x, y } of layout.notes) {
      const image = images.get(god.icon);
      if (image) drawImageCover(ctx, image, x, y + 3, 26, 26, 6);
      const next = gearText(ctx, god.slot, x + 36, y + 16, 16, 660, "#b7c4d7", 130);
      const start = gearText(ctx, god.name, next + 12, y + 16, 16, 660, "#dcceff", 190) + 12;
      lines.forEach((line, j) => gearText(ctx, line, start, y + 16 + j * 21, 16, 550, "#acb9c8", x + 1080 - start));
    }
    const width = EQUIPMENT_WIDTH - 2 * CARD_PAD;
    roundedRect(ctx, CARD_PAD, layout.top, width, layout.height - layout.top - 64, 10, "#171e28", "#363f4a");
    for (const { label, total, lines, skill, available, height, y } of layout.totals) {
      const center = y + height / 2;
      ctx.fillStyle = "#363f4a";
      if (!skill) ctx.fillRect(CARD_PAD + 24, y, width - 48, 1);
      ctx.fillRect(CARD_PAD + 171, center - 11, 1, 22);
      gearText(ctx, label, CARD_PAD + 24, center, 18, 710, "#f4f1e9", 98);
      ctx.textAlign = "right";
      const unit = model.locale === "ko" ? skill ? "종" : "개" : "";
      gearText(ctx, total + unit, CARD_PAD + 158, center, 15, 580, "#acb9c8", 34);
      ctx.textAlign = "left";
      lines.forEach((line, i) => {
        let x = CARD_PAD + 199;
        const lineY = y + 26 + 34 * i;
        if (!line.length) gearText(ctx, model.labels.none, x, lineY, 16, 550, "#acb9c8", available);
        const gap = (available - line.reduce((sum, col) => sum + col.width, 0)) / Math.max(1, line.length - 1);
        for (const { value, width } of line) {
          const end = x + width;
          const image = images.get(value.icon);
          if (skill) {
            if (image) drawImageCover(ctx, image, x, lineY - 12.5, 25, 25, 5);
            x += 32;
          }
          const next = gearText(ctx, value.name, x, lineY, 16, 580, value.isAmplification ? "#f1c36f" : "#d1dbe6", end - x - 8);
          gearText(ctx, value.valueText, next + 6, lineY, 16, 680, skill ? "#8ee0dd" : "#ffe1a2",
            end - next - 6, skill ? NUMBER_FONT : CARD_FONT);
          x = end + gap;
        }
      });
    }
    const y = layout.height - 32;
    const mark = images.get(model.brandIcon);
    if (mark) drawImageCover(ctx, mark, CARD_PAD, y - 12, 25, 25, 6);
    const next = gearText(ctx, "NotMeter", CARD_PAD + 33, y, 21, 790, "#dae1ea", 135);
    gearText(ctx, "notmeter.com", next + 25, y, 16, 560, "#8e9eb2", 180);
    ctx.textAlign = "right";
    const end = EQUIPMENT_WIDTH - CARD_PAD;
    gearText(ctx, model.updatedAtText, end, y, 15, 520, "#acb9c8", 380);
    const stamp = ctx.measureText(model.updatedAtText).width;
    const summary = [model.characterName, model.serverName, model.className, model.loadoutType].filter(Boolean);
    gearText(ctx, summary.join("　·　"), end - Math.min(380, stamp) - 25, y, 16, 520, "#8e9eb2", width - 800);
    ctx.textAlign = "left";
  }

  async function createSkillBlob(model) {
    if (!Array.isArray(model?.groups)) throw new Error("Invalid skill snapshot model");
    const [images] = await Promise.all([loadSkillImages(model), document.fonts?.ready]);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) throw new Error("Canvas is unavailable");
    const layout = layoutSkills(ctx, model);
    const scale = Math.min(2, 4095 / layout.height, Math.sqrt(14500000 / (layout.width * layout.height)));
    canvas.width = Math.ceil(layout.width * scale);
    canvas.height = Math.ceil(layout.height * scale);
    ctx.scale(scale, scale);
    ctx.imageSmoothingQuality = "high";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "#111821";
    ctx.fillRect(0, 0, layout.width + 1, layout.height + 1);
    drawSkillProfile(ctx, model, images, layout);
    drawSkillGroups(ctx, model, images, layout);
    drawSkillFooter(ctx, model, images, layout);
    return canvasBlob(canvas);
  }

  const SKILL_FG = "#e9edf2", SKILL_MUTED = "#a3adba", SKILL_LINE = "rgba(190,210,235,.18)";
  const SKILL_PROFILE = "#0b141f";
  const SKILL_LAYOUTS = {
    desktop: { width: 1480, side: 292, columns: 5, pad: 32, icon: 54, font: 19 },
    compact: { width: 960, side: 244, columns: 3, pad: 24, icon: 54, font: 19 },
    mobile: { width: 560, side: 0, columns: 2, pad: 18, icon: 56, font: 21 },
  };

  function layoutSkills(ctx, model) {
    const config = SKILL_LAYOUTS[model.layout] || SKILL_LAYOUTS.desktop;
    const { width, side, columns, pad, icon, font } = config;
    const mobile = !side;
    const cell = (width - side - 2 * pad) / columns;
    const textWidth = cell - icon - 24;
    let y = mobile ? 226 : 0;
    const groups = model.groups.map(group => {
      const start = y;
      y += 73;
      const rows = [];
      const skills = group.skills || [];
      if (!skills.length) y += icon + 22;
      for (let i = 0; i < skills.length; i += columns) {
        const tiles = skills.slice(i, i + columns).map(skill => {
          const name = skill.name || "—";
          ctx.font = "600 " + font + "px " + CARD_FONT;
          if (ctx.measureText(name).width <= textWidth) return { skill, lines: [name], size: font };
          const size = font - 2;
          ctx.font = "600 " + size + "px " + CARD_FONT;
          const lines = gearLines(ctx, name, textWidth);
          return { skill, lines, size };
        });
        const height = Math.max(icon, ...tiles.map(t => t.lines.length * (t.size + 2) + 24));
        rows.push({ tiles, center: y + height / 2 });
        y += height + 22;
      }
      y += 3;
      return { group, rows, start };
    });
    const bottom = Math.max(680, y + 1);
    return { ...config, mobile, cell, textWidth, groups, bottom, height: bottom + (mobile ? 88 : 58) };
  }

  function skillText(ctx, text, x, center, size, weight, color, limit, align = "left", font = CARD_FONT) {
    ctx.font = weight + " " + size + "px " + font;
    const label = String(text ?? "");
    const box = ctx.measureText(label);
    const offset = (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(label, x, center + (Number.isFinite(offset) ? offset : size * .35), limit);
    return Math.min(limit, box.width);
  }

  function drawSkillProfile(ctx, model, images, layout) {
    const { side, bottom, mobile, width } = layout;
    const panel = mobile ? width : side;
    const photoWidth = mobile ? 184 : side;
    const photoHeight = mobile ? 226 : Math.round(side * 1.13);
    const photo = images.get(model.portrait);
    const crest = images.get(model.crest) || images.get(model.jobIcon);
    const emblem = photo ? (mobile ? 64 : 86) : (mobile ? 92 : 128);
    ctx.fillStyle = SKILL_PROFILE;
    ctx.fillRect(0, 0, panel, mobile ? photoHeight : bottom);
    if (photo) {
      drawImageCover(ctx, photo, 0, 0, photoWidth, photoHeight, 0);
      const fade = ctx.createLinearGradient(0, photoHeight * .53, 0, photoHeight);
      fade.addColorStop(0, "rgba(11,20,31,0)");
      fade.addColorStop(1, SKILL_PROFILE);
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, photoWidth, photoHeight);
    }
    if (crest) {
      const cy = mobile ? (photo ? 185 : 113) : (photo ? photoHeight - 36 : photoHeight - 82);
      ctx.drawImage(crest, (photoWidth - emblem) / 2, cy - emblem / 2, emblem, emblem);
    }
    const inset = side === 292 ? 32 : 20;
    const left = mobile ? photoWidth + inset : inset, right = panel - inset;
    const center = (left + right) / 2;
    const nameY = mobile ? 32 : photoHeight + 46;
    const align = mobile ? "left" : "center";
    skillText(ctx, model.characterName, mobile ? left : center, nameY, mobile ? 30 : 38, 600, "#fff", right - left, align);
    const server = model.serverName || "—", mode = model.loadoutType || "";
    const serverY = nameY + (mobile ? 33 : 44);
    ctx.font = "600 19px " + CARD_FONT;
    const modeWidth = Math.min(96, ctx.measureText(mode).width);
    const space = right - left - modeWidth - 30;
    const serverWidth = Math.min(space, ctx.measureText(server).width);
    const start = mobile ? left : center - (serverWidth + 30 + modeWidth) / 2;
    skillText(ctx, server, start, serverY, 19, 600, "#c6d1dd", space);
    ctx.fillStyle = "#405064";
    ctx.fillRect(Math.round(start + serverWidth + 15), serverY - 8, 1, 16);
    skillText(ctx, mode, start + serverWidth + 30, serverY, 19, 600, "#c6d1dd", 96);
    function statLabel(label, y, available) {
      const size = mobile ? 19 : 17;
      ctx.font = "500 " + size + "px " + CARD_FONT;
      if (ctx.measureText(label).width <= available) {
        skillText(ctx, label, left, y, size, 500, SKILL_MUTED, available);
        return;
      }
      ctx.font = "500 15px " + CARD_FONT;
      const lines = gearLines(ctx, label, available);
      const first = lines.length > 1 ? lines.shift() : "";
      if (first) skillText(ctx, first, left, y - 9, 15, 500, SKILL_MUTED, available);
      skillText(ctx, lines.join(" "), left, first ? y + 9 : y, 15, 500, SKILL_MUTED, available);
    }
    const metricY = mobile ? 112 : serverY + 92;
    const half = mobile ? 27 : 37;
    ctx.fillStyle = SKILL_LINE;
    for (const y of [metricY - half, metricY + half]) ctx.fillRect(left, y, right - left, 1);
    const score = model.headerMetric;
    const numberWidth = skillText(ctx, score.valueText, right, metricY, mobile ? 32 : 38, 700, "#f6cc65", 97, "right", NUMBER_FONT);
    statLabel(score.label, metricY, right - left - numberWidth - 10);
    const powerY = metricY + (mobile ? 52 : 75);
    const cp = String(model.combatPowerText || "—").replace(/^(\d+)(\d{3})M$/, "$1,$2M");
    const cpWidth = skillText(ctx, cp, right, powerY, 22, 700, "#66d9f1", 118, "right", NUMBER_FONT);
    const icon = images.get(model.combatPowerIcon);
    if (icon) ctx.drawImage(icon, right - cpWidth - 28, powerY - 10.5, 21, 21);
    statLabel(model.labels.combatPower, powerY, right - left - cpWidth - 36);
    const itemY = powerY + (mobile ? 38 : 52);
    const itemWidth = skillText(ctx, model.itemLevelText, right, itemY, 22, 700, SKILL_FG, 108, "right", NUMBER_FONT);
    statLabel(model.labels.itemLevel, itemY, right - left - itemWidth - 10);
    ctx.fillStyle = SKILL_LINE;
    if (mobile) ctx.fillRect(0, photoHeight - 1, width, 1);
    else ctx.fillRect(side - 1, 0, 1, bottom);
  }

  function drawSkillGroups(ctx, model, images, layout) {
    const { side, width, pad, icon, cell, textWidth, mobile } = layout;
    const left = side + pad, right = width - pad;
    for (const { group, start, rows } of layout.groups) {
      const cy = start + 39;
      if (start !== layout.groups[0].start) {
        ctx.fillStyle = SKILL_LINE;
        ctx.fillRect(left, start, right - left, 1);
      }
      const available = right - left;
      const title = skillText(ctx, group.name, left, cy, 24, 700, SKILL_FG, available * .4);
      skillText(ctx, group.countText, left + title + 10, cy, mobile ? 19 : 17, 500, SKILL_MUTED, available * .28);
      const total = skillText(ctx, group.totalText, right, cy, 22, 700, "#d9e3f1", 92, "right", NUMBER_FONT);
      skillText(ctx, model.labels.total, right - total - 8, cy, mobile ? 19 : 16, 500, SKILL_MUTED, available * .28 - total, "right");
      if (!rows.length) skillText(ctx, model.labels.none, left, start + 100, 18, 500, SKILL_MUTED, available);
      for (const { tiles, center } of rows) {
        tiles.forEach(({ skill, lines, size }, i) => {
          const x = Math.round(left + cell * i), tx = x + icon + 12;
          const image = images.get(skill.icon);
          if (image) drawImageCover(ctx, image, x, center - icon / 2, icon, icon, 8);
          else drawImagePlaceholder(ctx, x, center - icon / 2, icon, "");
          const top = center - 13 - (lines.length - 1) * (size + 2) / 2;
          lines.forEach((line, j) => skillText(ctx, line, tx, top + j * (size + 2), size, 600, SKILL_FG, textWidth));
          const levelY = center + 14 + (lines.length - 1) * (size + 2) / 2;
          const prefix = skillText(ctx, "Lv.", tx, levelY + 2, mobile ? 16 : 14, 500, SKILL_MUTED, 32);
          skillText(ctx, skill.levelText.replace(/^Lv\./, ""), tx + prefix + 3, levelY, mobile ? 22 : 20, 700, "#7ad4f7", textWidth - prefix - 3, "left", NUMBER_FONT);
        });
      }
    }
  }

  function drawSkillFooter(ctx, model, images, { bottom, width, pad, mobile }) {
    ctx.fillStyle = "#080c12";
    ctx.fillRect(0, bottom, width + 1, mobile ? 89 : 59);
    ctx.fillStyle = SKILL_LINE;
    ctx.fillRect(0, bottom, width, 1);
    const mark = images.get(model.brandIcon);
    const cy = bottom + (mobile ? 25 : 29);
    if (mark) ctx.drawImage(mark, pad - 4, cy - 14, 28, 28);
    const brand = skillText(ctx, "NotMeter", pad + 29, cy, 20, 700, "#d5dbe4", 116);
    skillText(ctx, model.labels.title, pad + 41 + brand, cy, 16, 500, SKILL_MUTED, mobile ? 350 : 220);
    const stampY = mobile ? cy + 36 : cy;
    const stamp = skillText(ctx, model.updatedAtText, width - pad, stampY, 16, 500, SKILL_MUTED, mobile ? 194 : 275, "right");
    const end = width - pad - stamp - 16;
    ctx.fillStyle = SKILL_LINE;
    ctx.fillRect(Math.round(end), stampY - 7, 1, 14);
    skillText(ctx, model.labels.footer, mobile ? pad : end - 16, stampY, 16, 500, SKILL_MUTED, end - (mobile ? pad : 360) - 16, mobile ? "left" : "right");
  }

  const ARCANA_WIDTH = 1840;
  const ARCANA_PAD = 24;
  const ARCANA_GAP = 14;
  const ARCANA_AREA = ARCANA_WIDTH - ARCANA_PAD * 2;
  const ARCANA_CARD_WIDTH = (ARCANA_AREA - (ARCANA_COLUMN_COUNT - 1) * ARCANA_GAP) / ARCANA_COLUMN_COUNT;
  const ARCANA_CROPS = [.32, .34, .48, .57, .48, .25, .24, .4, .53, .56];
  const ARCANA_SIGILS = ["Justice", "Freedom", "Illusion", "Life", "Time",
    "Destruction", "Death", "Wisdom", "Destiny", "Space"];
  const ARCANA_FG = "#edf2f9", ARCANA_SOFT = "#d4deeb", ARCANA_MUTED = "#a0afc2";
  const ARCANA_MINT = "#71e4ec", ARCANA_GOLD = "#ffce78", ARCANA_LINE = "#303944";

  async function createArcanaBlob(model) {
    if (!Array.isArray(model?.cards)) throw new Error("Invalid Arcana snapshot model");
    const [images] = await Promise.all([loadArcanaImages(model), document.fonts?.ready]);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) throw new Error("Canvas is unavailable");
    const layout = layoutArcana(context, model);
    const scale = Math.min(2, 4095 / layout.height, Math.sqrt(14500000 / (ARCANA_WIDTH * layout.height)));
    canvas.width = Math.ceil(ARCANA_WIDTH * scale);
    canvas.height = Math.ceil(layout.height * scale);
    context.scale(scale, scale);
    context.textBaseline = "middle";
    context.fillStyle = "#0b1015";
    context.fillRect(0, 0, ARCANA_WIDTH + 1, layout.height + 1);
    drawArcanaHeader(context, model, images);
    drawArcanaCards(context, model, layout, images);
    drawArcanaTotals(context, model, layout, images);
    drawArcanaSets(context, layout);
    const mark = images.get(model.brandIcon);
    const y = layout.height - 30;
    if (mark) drawImageCover(context, mark, ARCANA_PAD, y - 13, 26, 26, 6);
    const end = gearText(context, "NotMeter", ARCANA_PAD + 34, y, 19, 820, ARCANA_SOFT, 135);
    gearText(context, "notmeter.com", end + 18, y, 16, 560, ARCANA_MUTED, 180);
    arcanaRight(context, model.stamp, ARCANA_WIDTH - ARCANA_PAD, y, 15, ARCANA_MUTED, 520);
    return canvasBlob(canvas);
  }

  function drawArcanaSkill(ctx, images, skill, value, left, right, y, summary) {
    const icon = images.get(skill.icon);
    if (icon) drawImageCover(ctx, icon, left, y - 14, 28, 28, 6);
    const end = arcanaRight(ctx, value, right, y, summary ? 18 : 19, ARCANA_MINT, 58);
    gearText(ctx, skill.name, left + 38, y, summary ? 17 : 18, 640, ARCANA_SOFT, end - left - 46);
  }

  function drawArcanaDivine(ctx, atlas, stat, left, right, y, detail) {
    const size = detail ? 28 : 34;
    const index = ARCANA_SIGILS.indexOf(stat.id);
    if (index >= 0 && atlas) {
      const cell = atlas.naturalWidth / 5;
      ctx.drawImage(atlas, (index % 5) * cell, Math.floor(index / 5) * cell, cell, cell,
        left, y - size / 2, size, size);
      left += size + (detail ? 8 : 11);
    }
    let end = arcanaRight(ctx, stat.valueText, right, y, detail ? 19 : 20, ARCANA_GOLD, 86) - 10;
    if (detail && stat.extraText) {
      arcanaRule(ctx, end, y - 12, 1, 24, "#ffffff26");
      const formula = stat.baseText + " " + stat.extraText.replace(/^([+-])/, "$1 ");
      end = arcanaRight(ctx, formula, end - 12, y, 15, ARCANA_MUTED, 114, NUMBER_FONT, 570) - 9;
    }
    const parts = stat.name.match(/^(.+?)\s*[\[［](.+)[\]］]$/);
    const split = parts ? Math.min(78, (end - left) * .44) : end - left;
    const next = gearText(ctx, parts ? parts[1] : stat.name, left, y, detail ? 17 : 18, 700, ARCANA_FG, split);
    if (parts) gearText(ctx, parts[2], next + 7, y, 15, 550, ARCANA_MUTED, end - next - 7);
  }

  function drawArcanaTotals(ctx, model, layout, images) {
    for (const { label, items, columns, skill, y } of layout.sections) {
      const title = gearText(ctx, label, ARCANA_PAD, y + 13, 22, 780, ARCANA_FG, 420);
      const count = model.labels.count.replace("{value}", items.length);
      const start = gearText(ctx, count, title + 11, y + 13, 16, 600, ARCANA_MUTED, 100) + 17;
      let end = ARCANA_WIDTH - ARCANA_PAD;
      if (skill) {
        end = arcanaRight(ctx, model.labels.total + " " + model.headerMetric.valueText, end, y + 13,
          16, ARCANA_MUTED, 260, CARD_FONT, 600) - 17;
      }
      arcanaRule(ctx, start, y + 13, end - start);
      const gap = skill ? 30 : 32;
      const pitch = (ARCANA_AREA + gap) / columns;
      items.forEach((item, i) => {
        const col = i % columns;
        const x = ARCANA_PAD + col * pitch;
        const cy = y + 37 + Math.floor(i / columns) * (skill ? 42 : 40) + (skill ? 18.5 : 20);
        if (skill) drawArcanaSkill(ctx, images, item, item.valueText, x, x + pitch - gap, cy, true);
        else {
          if (col) arcanaRule(ctx, x - gap / 2, cy - 12, 1, 24);
          drawArcanaDivine(ctx, images.get(model.divineIcons), item, x, x + pitch - gap, cy, false);
        }
      });
    }
  }

  function layoutArcanaSet(ctx, set, x, width, index, locale) {
    const inset = index ? 30 : 0, available = width - inset - 22;
    const labels = [];
    let left = 0, top = 32;
    for (const tier of set.tiers) {
      ctx.font = `610 16px ${CARD_FONT}`;
      const labelWidth = Math.min(ctx.measureText(tier.label).width, available * .35) + 9;
      ctx.font = `540 16px ${CARD_FONT}`;
      let text = tier.effect;
      if (locale === "ko") {
        text = text.replace(/(\d+(?:\.\d+)?%?) 증가(?=$|,)/g, "+$1")
          .replace(/생명력이 ([\d.]+% 이[상하])일 때/g, "생명력 $1 시")
          .replace(/(\d+)초 동안 (\d+)만큼의 피해를 막아내는 보호막 생성/g,
            (_, seconds, shield) => `${seconds}초간 보호막 ${Number(shield).toLocaleString("ko-KR")}`)
          .replace(/\[재발동 제한 시간 (.+?)\]/g, "· 재발동 $1");
      }
      const parts = text.split(/,\s+(?=생명력)/);
      if (left && left + labelWidth + ctx.measureText(parts[0]).width > available) {
        left = 0;
        top += 26;
      }
      labels.push({ x: left, y: top, text: tier.label, width: labelWidth - 9, muted: true });
      left += labelWidth;
      for (const [part, value] of parts.entries()) {
        if (part) {
          left = 0;
          top += 26;
        }
        for (const [i, line] of gearLines(ctx, value, available - left).entries()) {
          if (i) {
            left = 0;
            top += 26;
          }
          labels.push({ x: left, y: top, text: line, width: available - left, muted: part > 0 });
          left += ctx.measureText(line).width + 21;
        }
      }
    }
    return { x, inset, set, labels, height: top + 20, width: available };
  }

  function drawArcanaSets(ctx, layout) {
    for (const { cells, y, height } of layout.sets) {
      arcanaRule(ctx, ARCANA_PAD, y, ARCANA_AREA);
      for (const [index, cell] of cells.entries()) {
        const { set, inset, labels, width } = cell;
        if (index) arcanaRule(ctx, cell.x, y + 18, 1, height - 36);
        const left = cell.x + inset, top = y + (height - cell.height) / 2;
        const tint = ["#f1cf92", "#f4a7a0", "#c4b5fc"][index];
        const end = gearText(ctx, set.name, left, top + 11, 18, 740, tint, width - 72);
        gearText(ctx, set.countText, end + 11, top + 11, 16, 620, tint, 61);
        for (const label of labels) {
          gearText(ctx, label.text, left + label.x, top + label.y + 10, 16, label.muted ? 600 : 540,
            label.muted ? ARCANA_MUTED : ARCANA_SOFT, label.width);
        }
      }
    }
    arcanaRule(ctx, ARCANA_PAD, layout.height - 60, ARCANA_AREA);
  }

  function arcanaRight(ctx, text, end, y, size, color, limit, font = NUMBER_FONT, weight = 720) {
    ctx.textAlign = "right";
    const width = gearText(ctx, text, end, y, size, weight, color, limit, font) - end;
    ctx.textAlign = "left";
    return end - width;
  }

  function arcanaRule(ctx, x, y, width, height = 1, color = ARCANA_LINE) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function arcanaStatLayout(ctx, stat, compact) {
    ctx.font = `640 17px ${CARD_FONT}`;
    const width = ARCANA_CARD_WIDTH - 38 - 179;
    const lines = !compact && ctx.measureText(stat.name).width > width * 1.15
      ? gearLines(ctx, stat.name, width) : [stat.name];
    return { stat, lines, height: compact ? 32 : Math.max(42, lines.length * 20 + 8) };
  }

  function layoutArcana(ctx, model) {
    const rows = [], sections = [], sets = [];
    let y = 142;
    for (let i = 0; i < model.cards.length; i += ARCANA_COLUMN_COUNT) {
      const cards = model.cards.slice(i, i + ARCANA_COLUMN_COUNT).map(card => {
        const compact = card.skills.length > 0;
        const stats = card.stats.map(stat => arcanaStatLayout(ctx, stat, compact));
        const body = compact ? card.skills.length * 39 + (stats.length ? 19 : 0) : 31;
        return { card, stats, height: 186 + body + stats.reduce((sum, stat) => sum + stat.height, 0) };
      });
      const height = Math.max(418, ...cards.map(card => card.height));
      rows.push({ cards, y, height });
      y += height + ARCANA_GAP;
    }
    y -= ARCANA_GAP;
    const section = (label, items, columns, skill = false) => {
      if (!items.length) return;
      const start = y + (skill ? 20 : 19);
      sections.push({ label, items, columns, skill, y: start });
      y = start + 37 + Math.ceil(items.length / columns) * (skill ? 42 : 40) - (skill ? 5 : 0);
    };
    section(model.labels.skillTotals, model.skillTotals, model.locale === "ko" ? 8 : 6, true);
    section(model.labels.divine, model.statTotals, 6);
    section(model.labels.statTotals, model.sharedStats, 6);
    y += 16;
    for (let i = 0; i < model.sets.length; i += 3) {
      const group = model.sets.slice(i, i + 3);
      const weights = group.map(set => set.tiers.length > 1 ? 2 : 1);
      const unit = ARCANA_AREA / weights.reduce((sum, w) => sum + w, 0);
      let x = ARCANA_PAD;
      const cells = group.map((set, index) => {
        const width = weights[index] * unit;
        const cell = layoutArcanaSet(ctx, set, x, width, index, model.locale);
        x += width;
        return cell;
      });
      const height = Math.max(...cells.map(cell => cell.height)) + 36;
      sets.push({ y, cells, height });
      y += height;
    }
    return { rows, sections, sets, height: y + 60 };
  }

  function drawArcanaHeader(ctx, model, images) {
    const x = ARCANA_PAD, y = 22, h = 104, mid = y + h / 2;
    ctx.save();
    roundedRect(ctx, x, y, ARCANA_AREA, h, 12, "#111a24");
    ctx.clip();
    const bg = images.get(model.background);
    if (bg) {
      const clip = bg.naturalWidth * h / ARCANA_AREA;
      ctx.drawImage(bg, 0, (bg.naturalHeight - clip) * .57, bg.naturalWidth, clip, x, y, ARCANA_AREA, h);
    }
    const shade = ctx.createLinearGradient(x, y, x + ARCANA_AREA, y);
    shade.addColorStop(.04, "#0e161fed");
    shade.addColorStop(.22, "#0e161fa6");
    shade.addColorStop(.44, "#10172033");
    shade.addColorStop(.67, "#0e161fd6");
    shade.addColorStop(.94, "#0e161ff5");
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, ARCANA_AREA, h);
    ctx.restore();
    roundedRect(ctx, x, y, ARCANA_AREA, h, 12, "transparent", "#384044");
    let right = drawSnapshotPower(ctx, model, images, x + ARCANA_AREA - 28, mid, 31, 34) - 24;
    for (const [label, value, color] of [
      [model.labels.itemLevel, model.itemLevelText, ARCANA_FG],
      [model.headerMetric.label, model.headerMetric.valueText, ARCANA_MINT],
      [model.labels.cards, model.cards.length, ARCANA_FG],
    ]) {
      arcanaRule(ctx, right, mid - 10, 1, 20, "#c1d9ff38");
      right = arcanaRight(ctx, value, right - 24, mid, 23, color, 125);
      right = arcanaRight(ctx, label, right - 13, mid, 16, "#c4cfdd", 160, CARD_FONT, 630) - 24;
    }
    let next = gearText(ctx, model.characterName, x + 28, mid, 41, 800, "#ffdfac", Math.min(365, right - 812)) + 19;
    const job = images.get(model.jobIcon);
    if (job) {
      ctx.drawImage(job, next, mid - 14, 29, 29);
      next += 36;
    }
    next = gearText(ctx, model.className, next, mid, 19, 680, ARCANA_FG, 155);
    for (const [text, width, mode] of [[model.serverName, 172], [model.loadoutType, 75, true], [model.labels.title, 190]]) {
      const gap = text === model.labels.title ? 25 : 15;
      arcanaRule(ctx, next + gap, mid - 8, 1, 16, "#c1d9ff40");
      next += gap * 2;
      next = gearText(ctx, text, next, mid, mode ? 17 : 19, 680, mode ? ARCANA_MINT : ARCANA_SOFT,
        Math.min(width, right - next), mode ? NUMBER_FONT : CARD_FONT);
    }
  }

  function drawArcanaCards(ctx, model, layout, images) {
    for (const { cards, y, height } of layout.rows) {
      cards.forEach(({ card, stats }, column) => {
        const x = ARCANA_PAD + (ARCANA_CARD_WIDTH + ARCANA_GAP) * column;
        const left = x + 19, right = x + ARCANA_CARD_WIDTH - 19;
        drawArcanaArt(ctx, images.get(card.icon), card, x, y, height);
        let top = y + 171;
        if (card.skills.length) {
          for (const skill of card.skills) {
            drawArcanaSkill(ctx, images, skill, skill.levelText, left, right, top + 19.5, false);
            top += 39;
          }
          if (stats.length) {
            arcanaRule(ctx, left, top + 10, right - left);
            top += 19;
            const step = (y + height - 15 - top) / stats.length;
            for (const { stat } of stats) {
              drawArcanaDivine(ctx, images.get(model.divineIcons), stat, left, right, top + step / 2, true);
              top += step;
            }
          }
        } else if (stats.length) {
          const labels = model.labels;
          gearText(ctx, labels.stats, left, top + 15, 15, 580, ARCANA_MUTED, right - left - 179);
          [labels.base, labels.bonus, labels.sum].forEach((label, index) =>
            arcanaRight(ctx, label, right - [120, 59, 0][index], top + 15, 15, ARCANA_MUTED, 54, CARD_FONT, 580));
          top += 31;
          for (const [index, { stat, lines, height: rowHeight }] of stats.entries()) {
            if (index) arcanaRule(ctx, left, top, right - left, 1, "#c3daff18");
            const cy = top + rowHeight / 2;
            lines.forEach((line, i) => gearText(ctx, line, left, cy + (i - (lines.length - 1) / 2) * 20,
              17, 640, ARCANA_SOFT, right - left - 179));
            arcanaRight(ctx, stat.baseText, right - 120, cy, 15, ARCANA_MUTED, 51, NUMBER_FONT, 570);
            arcanaRight(ctx, stat.extraText || "–", right - 59, cy, 15, stat.extraText ? "#e5bb7c" : "#67788d", 57, NUMBER_FONT, 570);
            arcanaRight(ctx, stat.totalText, right, cy, 18, ARCANA_FG, 55);
            top += rowHeight;
          }
        } else gearText(ctx, model.labels.none, left, top + 20, 17, 560, ARCANA_MUTED, right - left);
      });
    }
  }

  function drawArcanaArt(ctx, image, card, x, y, height) {
    const width = ARCANA_CARD_WIDTH, h = 160;
    ctx.save();
    roundedRect(ctx, x, y, width, height, 10, "#131a22");
    ctx.clip();
    if (image) {
      const ratio = Math.max(width / image.naturalWidth, h / image.naturalHeight);
      const sw = width / ratio, sh = h / ratio;
      ctx.drawImage(image, (image.naturalWidth - sw) / 2, (image.naturalHeight - sh) * (ARCANA_CROPS[card.slot - 1] ?? .48),
        sw, sh, x, y, width, h);
    }
    const shade = ctx.createLinearGradient(0, y + h, 0, y);
    shade.addColorStop(0, "#10161efa");
    shade.addColorStop(.19, "#10161eca");
    shade.addColorStop(.63, "#10161e00");
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, width, h);
    const corner = ctx.createLinearGradient(x, y, x + 84, y + 70);
    corner.addColorStop(0, "#0008");
    corner.addColorStop(1, "#0000");
    ctx.fillStyle = corner;
    ctx.fillRect(x, y, width, h);
    arcanaRule(ctx, x, y + h - 1, width, 1, "#e7e0cf15");
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 6;
    gearText(ctx, String(card.slot).padStart(2, "0"), x + 18, y + 23, 15, 650, "#eff5ffdd", 70, NUMBER_FONT);
    const right = arcanaRight(ctx, card.enhanceText, x + width - 19, y + 130, 22, ARCANA_GOLD, 67);
    gearText(ctx, card.name, x + 19, y + 130, 24, 800, "#fff", right - x - 31);
    ctx.restore();
    roundedRect(ctx, x, y, width, height, 10, "transparent", ARCANA_LINE);
  }

  function drawEquipmentExceedMark(context, x, y, level) {
    const size = 17;
    const color = level >= 6 ? "#fea82d" : "#1ab6d6";
    context.save();
    context.translate(x + size / 2, y + size / 2);
    if (level === 7) {
      // The official 16 × 16 mark includes its own numeral.
      context.scale(size / 14, size / 14);
      context.translate(-8, -8);
      context.fillStyle = color;
      context.fill(new Path2D(
        "M5.87868 .878678C7.05025 -.292895 8.94975 -.292892 10.1213 .878681L15.1213 5.87868" +
        "C16.2929 7.05025 16.2929 8.94975 15.1213 10.1213L10.1213 15.1213" +
        "C8.94975 16.2929 7.05025 16.2929 5.87868 15.1213L.878678 10.1213" +
        "C-.292895 8.94975 -.292892 7.05025 .878681 5.87868Z"));
      context.fillStyle = "#fff";
      context.fill(new Path2D(
        "M7.26275 11C7.28942 10.4613 7.33475 9.968 7.39875 9.52C7.46275 9.06667 7.55608 8.64 7.67875 8.24" +
        "C7.80142 7.83467 7.96142 7.44267 8.15875 7.064C8.35608 6.68 8.59608 6.288 8.87875 5.888" +
        "H6.11875V5.104H9.90275V5.672C9.56142 6.09867 9.28408 6.512 9.07075 6.912" +
        "C8.85742 7.30667 8.69208 7.70933 8.57475 8.12C8.45742 8.53067 8.37208 8.97067 8.31875 9.44" +
        "C8.26542 9.904 8.22808 10.424 8.20675 11Z"));
      context.restore();
      return;
    }
    context.rotate(Math.PI / 4);
    roundedRect(context, -size / 2, -size / 2, size, size, 2, color);
    context.restore();

    context.save();
    context.fillStyle = "#fff";
    context.font = `800 10px ${FONT_FAMILY}`;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(String(level), x + size / 2, y + size / 2 + 0.5);
    context.restore();
  }

  async function loadSkillImages(model) {
    const urls = new Set([model.portrait, model.crest, model.brandIcon, model.jobIcon, model.combatPowerIcon]);
    for (const group of model.groups || []) {
      for (const skill of group.skills || []) if (skill.icon) urls.add(skill.icon);
    }
    return loadImageUrls(urls);
  }

  async function loadArcanaImages(model) {
    const urls = new Set([model.background, model.divineIcons, model.brandIcon, model.jobIcon, model.combatPowerIcon]);
    for (const row of model.skillTotals || []) if (row.icon) urls.add(row.icon);
    for (const card of model.cards || []) {
      if (card.icon) urls.add(card.icon);
      for (const skill of card.skills || []) if (skill.icon) urls.add(skill.icon);
    }
    return loadImageUrls(urls);
  }

  async function loadImageUrls(urls) {
    const loaded = new Map();
    await Promise.all([...urls].filter(Boolean).map(async url => {
      const image = await loadImage(url);
      if (image) loaded.set(url, image);
    }));
    return loaded;
  }

  function loadImage(url) {
    return new Promise(resolve => {
      const image = new Image();
      const timer = window.setTimeout(() => resolve(null), 3500);
      image.crossOrigin = "anonymous";
      if (url.startsWith("https://images.weserv.nl/")) image.referrerPolicy = "no-referrer";
      image.decoding = "async";
      image.onload = () => {
        window.clearTimeout(timer);
        resolve(image);
      };
      image.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
      image.src = String(url || "");
    });
  }

  function roundedRect(context, x, y, width, height, radius, fill, stroke = "") {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    if (stroke) {
      context.strokeStyle = stroke;
      context.lineWidth = 1;
      context.stroke();
    }
  }

  function drawImageCover(context, image, x, y, width, height, radius) {
    context.save();
    roundedRect(context, x, y, width, height, radius, "#102631");
    context.clip();
    const ratio = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const sourceWidth = width / ratio;
    const sourceHeight = height / ratio;
    context.drawImage(image,
      (image.naturalWidth - sourceWidth) / 2, (image.naturalHeight - sourceHeight) / 2,
      sourceWidth, sourceHeight, x, y, width, height);
    context.restore();
  }

  function drawImagePlaceholder(context, x, y, size, label) {
    roundedRect(context, x, y, size, size, Math.max(4, size * .15), "#102631", "#285061");
    if (!label) return;
    context.font = `900 ${Math.max(12, size * .3)}px ${FONT_FAMILY}`;
    context.fillStyle = "#5adfd7";
    context.textAlign = "center";
    context.fillText(label, x + size / 2, y + size * .66);
    context.textAlign = "left";
  }

  function canvasBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("PNG creation failed")), "image/png");
    });
  }

  globalThis.NotMeterEquipmentSnapshot = Object.freeze({ createBlob, createSkillBlob, createArcanaBlob });
})();
