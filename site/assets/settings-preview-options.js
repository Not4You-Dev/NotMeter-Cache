(() => {
  "use strict";
  const prefix = "NM-SETTINGS-2:";
  const groups = new Set(["design", "meter", "assist", "party", "alerts", "records", "nickname", "bus", "general", "language"]);
  const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);

  async function decode(code) {
    if (typeof code !== "string" || !code.startsWith(prefix) || code.length > 24 * 1024) return null;
    const body = code.slice(prefix.length);
    if (!/^[A-Za-z0-9_-]+$/.test(body) || !globalThis.NotMeterQrCodecs?.unpack) return null;
    try {
      const packed = Uint8Array.from(atob(body.replaceAll("-", "+").replaceAll("_", "/")), c => c.charCodeAt(0));
      if (packed.length <= 36 || packed.length > 16 * 1024) return null;
      const length = new DataView(packed.buffer).getInt32(0, true);
      if (length <= 0 || length > 128 * 1024) return null;
      const bytes = globalThis.NotMeterQrCodecs.unpack(packed.subarray(36), length);
      if (bytes.length !== length) return null;
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      if (!digest.every((byte, i) => packed[i + 4] === byte)) return null;
      const root = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes));
      if (!isObject(root) || root.v !== 2 || Object.keys(root).length !== 2 || !isObject(root.g)) return null;
      const meter = Object.create(null);
      for (const [key, group] of Object.entries(root.g)) {
        if (!groups.has(key) || !isObject(group) || Object.keys(group).length !== 1 ||
            !isObject(group.Meter) || !Object.keys(group.Meter).length) return null;
        for (const [field, value] of Object.entries(group.Meter)) {
          if (!/^[A-Z][a-zA-Z0-9]*$/.test(field) || Object.hasOwn(meter, field)) return null;
          meter[field] = value;
        }
      }
      return Object.keys(meter).length ? meter : null;
    } catch {
      return null;
    }
  }

  const jobs = {
    검성: "Gladiator", 수호성: "Templar", 궁성: "Ranger", 살성: "Assassin", 마도성: "Sorcerer",
    치유성: "Cleric", 정령성: "Elementalist", 호법성: "Chanter", 권성: "Brawler"
  };
  const flag = value => typeof value === "boolean" ? value : null;
  const not = value => flag(value) === null ? null : !value;
  const all = (...values) => values.includes(false) ? false : values.every(value => value === true) ? true : null;
  const any = (...values) => values.includes(true) ? true : values.every(value => value === false) ? false : null;
  const toggle = value => flag(value) === null ? null : value ? "on" : "off";
  const positive = value => Number.isFinite(value) && value > 0;
  const px = value => positive(value) ? Math.round(value * 100) / 100 + " px" : null;
  const ratio = value => Number.isFinite(value) && value >= 0 ? Math.round(value * 100) + "%" : null;
  const percent = value => positive(value) ? value + "%" : null;
  const count = value => Number.isSafeInteger(value) && value >= 0 ? String(value) : null;
  const theme = (value, choices = "ABC") => Number.isInteger(value) ? choices[value] : null;
  const size = item => ({scale: ratio(item.Scale), opacity: ratio(item.Opacity)});

  function selected(...arrays) {
    const lists = arrays.filter(Array.isArray);
    if (!lists.length || !lists.every(list => list.every(Number.isSafeInteger))) return null;
    return new Set(lists.flat()).size;
  }

  function classSettings(meter, job, region) {
    if (!Object.hasOwn(jobs, job)) return null;
    const key = jobs[job];
    if (region === "WW") return meter.GlobalClassOverlays?.[key];
    if (region !== "KR" && region !== "TW") return null;
    if (key === "Assassin") return {
      Enabled: meter.ShowAssassinInsigniaOverlay, Scale: meter.AssassinInsigniaOverlayScale,
      Opacity: meter.AssassinInsigniaOverlayOpacity, SkillOpacity: meter.AssassinInsigniaSkillOpacity,
      Skills: meter.AssassinInsigniaSkillCodes
    };
    return meter[(key === "Elementalist" ? "Spiritmaster" : key) + "Overlay"];
  }

  function list(meter, job, region) {
    if (!isObject(meter)) return [];
    const items = [];
    function add(id, state, fields) {
      const enabled = flag(state);
      const values = Object.entries(fields).filter(([, value]) => typeof value === "string");
      if (enabled !== null || values.length) items.push({id, enabled, values});
    }
    function panel(id, item, fields = {}) {
      if (isObject(item)) add(id, item.Enabled, {...size(item), ...fields});
    }

    add("idle", not(meter.ShowMeterOnlyDuringCombat), {
      theme: theme(meter.IdleScreenTheme, "AB"), width: px(meter.Width),
      backgroundOpacity: ratio(meter.IdleBackgroundOpacity)
    });
    add("combat", not(meter.HideMeterDuringBossCombat), {
      theme: theme(meter.CombatScreenTheme, "AB"), width: px(meter.Width),
      scale: meter.CombatScreenTheme === 1 ? ratio(meter.CombatThemeBScale) : null,
      rowHeight: px(meter.CombatRowHeight), rows: count(meter.MaxVisibleRows),
      opacity: ratio(meter.CombatWindowOpacity), backgroundOpacity: ratio(meter.MeterBackgroundOpacity)
    });
    const buffs = selected(meter.TrackedBuffCodes, meter.AlwaysVisibleBuffCodes);
    const cooldowns = selected(meter.TrackedCooldownCodes, meter.AlwaysVisibleCooldownCodes, meter.TrackedPotionCooldownCodes);
    const split = meter.BuffUiTheme === 2 ? false : meter.BuffSplitModeEnabled;
    add("assist", meter.ShowBuffUi, {
      scale: ratio(meter.BuffUiScale), backgroundOpacity: ratio(meter.BuffUiOpacity),
      buffs: count(buffs), cooldowns: count(cooldowns), split: toggle(split)
    });

    const pvp = meter.PvpView;
    if (isObject(pvp)) add("pvp", pvp.ShowRows === false ? false : null, {
      scale: ratio(pvp.Scale), opacity: ratio(pvp.WindowOpacity), rows: count(pvp.RowCount),
      fontScale: ratio(pvp.FontScale), split: toggle(pvp.SeparateWindow)
    });
    add("boss-hp", meter.BossHpOverlayEnabled, {
      width: px(meter.BossHpOverlayWidth), scale: ratio(meter.BossHpBarScale),
      backgroundOpacity: ratio(meter.BossHpBackgroundOpacity), hpBar: toggle(meter.ShowBossHpBar),
      percent: toggle(meter.ShowBossHpPercent), abbreviate: toggle(meter.BossHpAbbreviate)
    });

    const status = meter.SelfDebuff;
    panel("self-debuff", status);
    const selfBuff = status?.SelfBuff ?? meter.SelfBuff;
    panel("self-buff", selfBuff, {rows: count(selfBuff?.VisibleRows)});
    panel("party-debuff", status?.PartyStatus ?? meter.PartyStatus);
    const vitals = meter.PersonalVitals;
    if (isObject(vitals)) {
      function bar(key) {
        const visible = vitals["Show" + key], width = vitals[key + "Width"], height = vitals[key + "Height"];
        return visible === true && positive(width) && positive(height) ? width + " × " + height + " px" : toggle(visible);
      }
      panel("personal-vitals", vitals, {
        hp: bar("Hp"), mp: job === "권성" ? null : bar("Mp"), sp: bar("Sp"),
        percent: toggle(vitals.ShowHpPercent), debuff: toggle(vitals.ShowDebuff)
      });
    }
    panel("hidden-cube", meter.HiddenCube);
    add("boss-target", any(meter.TargetOverlayEnabled, meter.TargetOverlayShowNpcs ?? false, meter.TargetOverlayShowGathering ?? false), {
      theme: theme(meter.TargetOverlayTheme), scale: ratio(meter.TargetOverlayScale),
      opacity: ratio(meter.TargetOverlayOpacity), widthScale: ratio(meter.TargetOverlayWidthScale),
      heightScale: ratio(meter.TargetOverlayHeightScale), textScale: ratio(meter.TargetOverlayPresentation?.TextScale),
      hpBar: toggle(meter.TargetOverlayShowHpBar), percent: toggle(meter.TargetOverlayShowHpPercent),
      debuff: toggle(meter.TargetOverlayShowDebuffs)
    });
    const target = meter.PvpTarget;
    if (isObject(target)) {
      const active = target.IndependentActivation === true ? target.Enabled : all(target.Enabled, meter.TargetOverlayEnabled);
      add("pvp-target", active, {
        theme: theme(target.Theme), ...size(target), widthScale: ratio(target.WidthScale),
        heightScale: ratio(target.HeightScale), backgroundOpacity: ratio(target.BackgroundOpacity),
        hpBar: toggle(target.ShowHpBar), debuff: toggle(target.ShowDebuffs), timer: toggle(target.ShowSeconds)
      });
    }
    const protection = meter.ProtectionScreen;
    if (isObject(protection)) {
      const selectedSkill = any(protection.ShowSalvation ?? true, protection.ShowBarrier ?? true, protection.ShowTenacity ?? true);
      add("protection-screen", all(protection.Enabled, selectedSkill), {
        scale: ratio(protection.Scale ?? 1), opacity: ratio(protection.Opacity ?? 1),
        theme: theme(protection.Theme ?? 0, "ABCDEFG"), timer: toggle(protection.ShowRemainingTime ?? false)
      });
    }
    const detached = [0, 1].includes(meter.AetherStatusPlacement) ? meter.AetherStatusPlacement === 1 : null;
    add("resource", all(detached, any(meter.ShowAetherStatus, meter.ShowShugoKeyStatus)), {
      aether: toggle(meter.ShowAetherStatus), shugo: toggle(meter.ShowShugoKeyStatus), split: toggle(detached)
    });
    const alert = meter.AlertOverlay;
    if (isObject(alert)) add("alert-overlay", alert.Enabled, {
      scale: alert.Layout === 3 ? percent(meter.AlertOverlayTimelineScalePercent ?? 100) : null,
      timerLead: positive(meter.AlertOverlayShowBeforeMinutes) ? count(meter.AlertOverlayShowBeforeMinutes) : null,
      width: px(alert.Width), height: px(alert.Height), opacity: ratio(alert.Opacity),
      columns: alert.Layout === 2 ? count(alert.GridColumns) : null
    });

    const owner = classSettings(meter, job, region);
    panel("class", owner, {skills: count(selected(owner?.Skills)), iconOpacity: ratio(owner?.SkillOpacity)});
    const floater = meter.DamageFloater;
    if (isObject(floater)) {
      const profile = region === "WW" ? "Global" : region === "KR" || region === "TW" ? "KoreaTaiwan" : null;
      const mask = profile && floater.Jobs?.[profile];
      const index = Object.keys(jobs).indexOf(job);
      const included = Number.isInteger(mask) && index >= 0 ? !!(mask & (1 << index)) : null;
      add("damage-floater", all(floater.Enabled, included), {
        attack: toggle(floater.AttackEnabled), defense: toggle(floater.DefenseEnabled),
        skills: profile ? count(selected(floater.Skills?.[profile])) : null,
        rows: floater.ScrollAttackHits === true ? count(floater.ScrollRows) : null
      });
    }
    add("boss-target-of-target", meter.CombatAssistBossTargetEnabled, {
      scale: ratio(meter.CombatAssistBossTargetScale), opacity: ratio(meter.CombatAssistBossTargetOpacity),
      backgroundOpacity: meter.CombatAssistBossTargetCustomBackgroundEnabled === true ? ratio(meter.CombatAssistBossTargetBackgroundOpacity) : null,
      split: toggle(meter.CombatAssistBossTargetSplitModeEnabled)
    });
    add("attack-direction", meter.CombatAssistDirectionAlertEnabled, {
      theme: theme(meter.CombatAssistDirectionTheme),
      widthScale: percent(meter.CombatAssistDirectionWidthPercent),
      heightScale: percent(meter.CombatAssistDirectionHeightPercent)
    });

    const mode = meter.BuffDisplayMode;
    const enabled = (codes, visible) => all(meter.ShowBuffUi, visible, codes === null ? null : codes > 0);
    const common = {
      scale: ratio(meter.BuffUiScale), backgroundOpacity: ratio(meter.BuffUiOpacity),
      iconOpacity: ratio(meter.BuffIconOpacity), textScale: ratio(meter.BuffTimeTextScale),
      timer: toggle(meter.ShowBuffTimeText)
    };
    if (buffs !== null) add("buff", enabled(buffs, [true, true, false][mode]), {skills: count(buffs), ...common});
    if (cooldowns !== null) add("cooldown", enabled(cooldowns, [true, false, true][mode]), {skills: count(cooldowns), ...common});
    const alerts = selected(meter.CooldownAlertSkillCodes, meter.BuffStartAlertSkillCodes, meter.BuffEndAlertSkillCodes);
    const rage = job === "권성" && meter.BrawlerRampageRageAlertEnabled === true && positive(meter.BrawlerRampageRageAlertThreshold);
    if (alerts !== null || rage) add("buff-alert", all(meter.ShowBuffUi, rage || alerts > 0), {
      skills: count(alerts), scale: ratio(meter.CooldownAlertScale), backgroundOpacity: ratio(meter.CooldownAlertBackgroundOpacity),
      split: toggle(meter.BuffAlertSplitModeEnabled)
    });
    add("party-dps", meter.ShowPartyDps, {opacity: ratio(meter.PartyDpsOpacity), abbreviate: toggle(meter.PartyDpsAbbreviate)});
    add("party-groggy", meter.ShowPartyGroggy, {opacity: ratio(meter.PartyGroggyOpacity)});
    add("split-alerts", meter.NotificationSplitModeEnabled, {
      split: toggle(meter.NotificationSplitModeEnabled),
      petBelow: toggle(meter.PetTrackerBelowMeter ?? (typeof meter.PetTrackerEnabled === "boolean" ? false : null))
    });
    add("party-lookup", meter.PartyCharacterLookupEnabled, {
      scale: ratio(meter.PartyLookupWindowScale), fontSize: px(meter.PartyLookupFontSize)
    });
    return items;
  }

  globalThis.NotMeterPreviewOptions = Object.freeze({decode, list});
})();
