(() => {
  "use strict";

  let selectedSlot = "3";

  globalThis.NotMeterGuideSoul = function (ctx) {
    const { job, cache, locale, t, name, slotName, soulSlots, el, image, num, pct, empty, label } = ctx;
    const root = el("section", "gxe-root");
    const slots = soulSlots(job?.soulEngravings, cache?.version).filter(slot =>
      slot?.pendingGradeFilter || slot?.stats?.length || slot?.skills?.length);
    if (!slots.length) {
      root.append(empty());
      return root;
    }

    const skillIcons = new Map();
    for (const group of Object.values(job.skills || {})) {
      for (const skill of group || []) {
        if (skill.skillId && skill.icon) skillIcons.set(skill.skillId, skill.icon);
      }
    }
    const groups = [
      label(["장비", "Gear", "裝備", "装備", "Ausrüstung", "Équipement", "Equipo", "Equipamento", "Trang bị", "Снаряжение", "อุปกรณ์"]),
      label(["장신구", "Accessories", "飾品", "アクセサリー", "Accessoires", "Accessoires", "Accesorios", "Acessórios", "Trang sức", "Аксессуары", "เครื่องประดับ"]),
    ];
    const columns = [
      ["stats", label(["능력치", "Stats", "能力值", "ステータス", "Attribute", "Attributs", "Atributos", "Atributos", "Chỉ số", "Характеристики", "ค่าสถานะ"])],
      ["skills", t("setupGuideSoulSkills")],
    ];
    const medianLabel = locale === "de-DE" ? "Median" : locale === "vi" ? "Trung vị" : t("median");
    const usageLabel = locale === "ru-RU" ? "Доля" : t("setupGuideUsageLabel");
    const groupFor = slot => Number(slot.slotPos) <= 8 || Number(slot.slotPos) === 19 ? 0 : 1;
    const book = el("div", "gxe-book");
    const nav = el("nav", "gxe-case");
    nav.setAttribute("aria-label", t("setupGuideChooseSlot"));
    const page = el("div", "gxe-page");
    page.id = "setup-guide-soul-detail";
    page.setAttribute("aria-live", "polite");
    const buttons = [];

    function median(choice, category) {
      const skill = category === "skills";
      const value = skill ? choice.medianLevel : choice.medianTotalValue;
      if (value == null || !Number.isFinite(Number(value))) return "—";
      if (skill) return t("setupGuideArcanaSkillLevel", { value: num(value, 2) });
      return (value > 0 ? "+" : "") + num(value, 2) + (choice.isPercent ? "%" : "");
    }

    function detail(category, heading, choices) {
      const column = el("div", "gxe-detail gxe-" + category);
      const head = el("div", "gxe-heading");
      head.append(el("b", "", heading), el("small", "", medianLabel), el("small", "", usageLabel));
      column.append(head);
      for (const choice of choices) {
        const row = el("div", "gxe-row");
        const title = name(choice.name, category) || "—";
        const middle = median(choice, category);
        const rawRate = choice.usageRatePercent;
        const rate = rawRate != null && Number.isFinite(Number(rawRate))
          ? Math.min(100, Math.max(0, Number(rawRate))) : null;
        const value = rate == null ? "—" : pct(rate);
        const count = choice.characterCount != null && job.sampledCharacters != null
          ? t("setupGuideCharacterCount", { count: num(choice.characterCount, 0), total: num(job.sampledCharacters, 0) }) : "";
        const usage = el("strong", "", value);
        row.title = [title, value, count, medianLabel + " " + middle].filter(Boolean).join(" · ");
        usage.setAttribute("aria-label", [t("setupGuideUsageLabel"), value, count].filter(Boolean).join(" "));
        const track = el("span", "gxe-line");
        track.setAttribute("aria-hidden", "true");
        if (rate != null) {
          const fill = el("i");
          fill.style.width = rate + "%";
          track.append(fill);
        }
        const caption = el("span", "gxe-name", title);
        if (category === "skills") {
          const sources = [...new Set([skillIcons.get(choice.skillId), choice.icon].filter(Boolean))];
          function showIcon() {
            while (sources.length) {
              const icon = image(sources.shift(), "gxe-icon");
              if (!icon.hasAttribute("src")) continue;
              icon.addEventListener("error", () => {
                icon.remove();
                showIcon();
              }, { once: true });
              caption.prepend(icon);
              break;
            }
          }
          showIcon();
        }
        row.append(caption, el("em", "", middle), usage, track);
        column.append(row);
      }
      return column;
    }

    function select(slot) {
      selectedSlot = String(slot.slotPos);
      for (const button of buttons) {
        button.setAttribute("aria-pressed", String(button.dataset.setupSlot === selectedSlot));
      }
      page.dataset.setupSlot = selectedSlot;
      const front = el("div", "gxe-front");
      const title = el("div", "gxe-title");
      title.append(el("small", "", groups[groupFor(slot)] + " · " + t("setupGuideSoulTab")), el("h2", "", slotName(slot)));
      front.append(title, el("span", "gxe-rule"));
      if (slot.pendingGradeFilter) {
        page.replaceChildren(front, el("p", "gxe-pending", t("setupGuideSealPending")));
        return;
      }
      const totals = el("div", "gxe-totals");
      const lines = el("div", "gxe-lines");
      for (const [category, heading] of columns) {
        const choices = Array.isArray(slot[category]) ? slot[category] : [];
        const total = el("div");
        total.append(el("small", "", heading), el("strong", "", choices.length ? num(choices.length, 0) : "—"));
        totals.append(total);
        if (choices.length) lines.append(detail(category, heading, choices));
      }
      front.append(totals);
      page.replaceChildren(front, lines);
    }

    groups.forEach((heading, index) => {
      const items = slots.filter(slot => groupFor(slot) === index);
      if (!items.length) return;
      const group = el("section", "gxe-group");
      group.setAttribute("aria-label", heading);
      const grid = el("div", "gxe-grid");
      for (const slot of items) {
        const button = el("button", "gxe-slot", slotName(slot));
        button.type = "button";
        button.dataset.setupSlot = String(slot.slotPos);
        button.setAttribute("aria-controls", page.id);
        button.addEventListener("click", () => select(slot));
        buttons.push(button);
        grid.append(button);
      }
      group.append(el("h3", "", heading), grid);
      nav.append(group);
    });

    book.append(nav, page);
    root.append(book);
    select(slots.find(slot => String(slot.slotPos) === selectedSlot) || slots[0]);
    return root;
  };
})();
