(function (root) {
  "use strict";

  const characterId = "rKx-d-9c8YwO5HqimeieGKFfAjEyjWj6vSvkkuQtXQo=";
  function matches(profile, params, region, globalRegion) {
    return region === "ww" && globalRegion === "nae" &&
      Number(profile?.serverId || params.get("serverId")) === 1101 &&
      String(profile?.characterId || params.get("characterId") || "") === characterId;
  }

  function latest(rows) {
    return (Array.isArray(rows) ? rows : []).reduce((result, row) => {
      const time = Number(row.battleEnd);
      return Number.isFinite(time) && time > 0 && (!result || time > Number(result.battleEnd)) ? row : result;
    }, null);
  }

  function regionalDungeonCatalog(metadata) {
    const dungeons = Array.isArray(metadata?.dungeons) ? metadata.dungeons : [];
    const published = [
      [0, "urugugu-fanaticism-normal"], [1, "urugugu-fanaticism-hard"], [2, "eracus-ruins-3"],
      [3, "nightmare-vellum-10"], [4, "training-dummy-60s"], [6, "fire-temple-trial"], [14, "sorrow-snowfield-hard"],
    ];
    if (metadata?.schema !== "notmeter-web-character-ranking-v1" || Number(metadata.version) !== 1 ||
        dungeons.length !== published.length || !published.every(([, key], index) => dungeons[index]?.key === key)) return dungeons;
    const legacy = [metadata.rankers, metadata.weeklyRankers, metadata.weeklyDpsRankers].some(entries =>
      (Array.isArray(entries) ? entries : []).some(entry =>
        [entry, ...(Array.isArray(entry?.A) ? entry.A : [])].some(placement => placement?.D === 14)));
    if (!legacy) return dungeons;
    const resolved = [];
    published.forEach(([index], position) => { resolved[index] = dungeons[position]; });
    return resolved;
  }

  // The regional index and class cache round DPS differently. Match the complete
  // published record, never just a nickname, rank or the currently selected tab.
  function regionalPlayer(row, ranking, identity, requireDetail = true) {
    const name = String(identity.name || "").trim().normalize("NFC");
    const parts = typeof Intl.Segmenter === "function"
      ? [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(name)].map(part => part.segment)
      : Array.from(name);
    const masked = parts.length <= 1 ? "*" : parts[0] + "*".repeat(parts.length - 1);
    const candidates = new Map();
    const byTier = new Map();
    for (const view of ranking?.views || []) {
      if (Number(view.bossIndex) !== row.bossIndex || view.period !== "All") continue;
      const views = byTier.get(view.cpTierIndex) || [];
      views.push(view);
      byTier.set(view.cpTierIndex, views);
    }
    for (const views of byTier.values()) {
      // The publisher appends the current-week All view after the all-time one.
      if (row.periodKey === "weekly" && views.length < 2) continue;
      const view = row.periodKey === "weekly" ? views.at(-1) : views[0];
      const job = view.rows?.find(value => value.jobName === identity.job);
      // A 25K nDPS placement can be outside the broader class nDPS TOP 20,
      // while the exact same fight is still published in the DPS list.
      const players = [...(job?.players || []), ...(job?.Y || [])];
      for (const player of players || []) {
        const publishedName = String(player.name || "").trim().normalize("NFC");
        if (![row.combatPower, row.dps, row.durationSeconds, player.combatPower, player.dps, player.durationSeconds].every(value => Number.isFinite(Number(value)) && Number(value) > 0) ||
            Number(player.serverId) !== Number(identity.serverId) ||
            ![name, masked].includes(publishedName) ||
            Number(player.combatPower) !== row.combatPower ||
            Math.abs(Number(player.dps) - row.dps) > 0.501 ||
            Math.abs(Number(player.durationSeconds) - row.durationSeconds) > 0.000501 ||
            (row.rankingUnit === "nDPS" && (!(Number(player.Y) > 0) || Math.abs(Number(player.Y) - row.rankingValue) > 0.501))) continue;
        const key = String(player.Q || "");
        if (/^[0-9a-f]{64}$/.test(key)) candidates.set(key, player);
        else if (!requireDetail) candidates.set(JSON.stringify(player), player);
      }
    }
    return candidates.size === 1 ? candidates.values().next().value : null;
  }

  async function forEachLimited(items, action, isCurrent = () => true) {
    let next = 0;
    await Promise.all(Array.from({ length: Math.min(2, items.length) }, async () => {
      while (next < items.length && isCurrent()) {
        const index = next++;
        await action(items[index], index);
      }
    }));
  }

  function publicGlobalRows(rows) {
    return rows.filter(row => row.nameHidden === false &&
      typeof row.name === "string" && row.name.trim() && !/[*＊]/u.test(row.name));
  }

  function rankingAvailability(rows) {
    const classify = entries => !entries.length ? "empty" : publicGlobalRows(entries).length ? "public"
      : entries.every(row => row.nameHidden === true || /[*＊]/u.test(row.name || "")) ? "private" : "unconfirmed";
    return {
      overall: classify(rows),
      allTime: classify(rows.filter(row => row.period === "all" || row.periodKey === "allTime")),
      weekly: classify(rows.filter(row => row.period === "weekly" || row.periodKey === "weekly")),
    };
  }

  async function publicRegionalRows(rows, load, isCurrent = () => true) {
    return (await regionalRankingResult(rows, load, isCurrent)).rows;
  }

  function combatPowerRange(combatPower) {
    const cp = Number(combatPower);
    if (!Number.isFinite(cp) || cp <= 0) return null;
    const minimum = cp < 400000 ? 0 : cp >= 2000000 ? 2000 : Math.floor(cp / 25000) * 25;
    return { minimum, maximum: cp < 400000 ? 399 : cp >= 2000000 ? Number.MAX_SAFE_INTEGER : minimum + 24 };
  }

  function rankingStage(row) {
    const stage = row?.trialStage;
    const range = row?.dungeonKey === "fire-temple-trial" ? [16, 24] : ["nightmare-vellum-10", "nightmare-armael-10"].includes(row?.dungeonKey) ? [1, 10] : null;
    return range && Number.isSafeInteger(stage) && stage >= range[0] && stage <= range[1] ? stage : 0;
  }

  function stageLabel(row, locale) {
    const stage = rankingStage(row);
    if (!stage) return "";
    if (locale === "ko") return `${stage}단계`;
    if (locale === "zh-TW") return `第${stage}階段`;
    return (root.NotMeterI18n?.text("Stage {value}", locale) || "Stage {value}").replace("{value}", stage).trim();
  }

  function trainingDummyRows(chunk, identity, combatPower) {
    const range = combatPowerRange(combatPower);
    if (!range || chunk?.dungeonKey !== "training-dummy-60s") return [];
    const normalize = value => String(value || "").trim().normalize("NFC").toUpperCase();
    const rows = [];
    for (const [periodKey, mask] of [["allTime", 4], ["weekly", 8]]) {
      const players = new Map();
      for (const bucket of chunk.rankBuckets || []) {
        if (bucket.B !== 1 || bucket.M !== mask || bucket.J !== identity.job || bucket.K < range.minimum || bucket.K > range.maximum) continue;
        for (const player of bucket.L || []) {
          if (!(player.X > 0 && player.C > 0 && player.S > 0 && player.U > 0)) continue;
          const key = player.G || `${player.S}|${player.N}|${player.R}`;
          const previous = players.get(key);
          if (!previous || player.X > previous.X) players.set(key, player);
        }
      }
      const ordered = [...players.values()].sort((a, b) => b.X - a.X || a.S - b.S || String(a.N).localeCompare(String(b.N))).slice(0, 20);
      ordered.forEach((player, index) => {
        if (player.nameHidden === true || /[*＊]/u.test(player.N || "") || !normalize(player.N) ||
            player.S !== Number(identity.serverId) || normalize(player.N) !== normalize(identity.name)) return;
        rows.push({ ...identity, dungeonKey: "training-dummy-60s", bossIndex: 1, periodKey,
          rank: index + 1, dps: player.X, combatPower: player.C, durationSeconds: player.U,
          rankingUnit: "DPS", rankingValue: player.X });
      });
    }
    return rows;
  }

  function regionalRankPlayer(row, chunk) {
    const matches = new Map();
    const normalize = value => String(value || "").trim().normalize("NFC").toUpperCase();
    const mask = row.periodKey === "weekly" ? 8 : 4;
    for (const bucket of chunk?.rankBuckets || []) {
      if (Number(bucket.B) !== row.bossIndex || Number(bucket.M) !== mask || bucket.J !== row.job) continue;
      for (const player of bucket.L || []) {
        if (player.nameHidden === true || /[*＊]/u.test(player.N || "") || !normalize(player.N) ||
            normalize(player.N) !== normalize(row.name) || Number(player.S) !== Number(row.serverId) ||
            ![row.combatPower, row.dps, row.durationSeconds, player.C, player.X, player.U].every(value => Number.isFinite(Number(value)) && Number(value) > 0) ||
            Number(player.C) !== row.combatPower || Math.abs(Number(player.X) - row.dps) > 0.501 ||
            Math.abs(Number(player.U) - row.durationSeconds) > 0.000501 ||
            (row.rankingUnit === "nDPS" && (!(Number(player.Y) > 0) || Math.abs(Number(player.Y) - row.rankingValue) > 0.501))) continue;
        matches.set(`${player.R}|${player.Q || ""}`, player);
      }
    }
    return matches.size === 1 ? matches.values().next().value : null;
  }

  function trainingDummyDetail(row, player, ranking) {
    if (ranking?.dungeonKey !== "training-dummy-60s" || !(Number(player.R) > 0)) return null;
    const detail = ranking.details?.[player.R];
    if (!detail || detail.nameHidden === true || !(detail.actorId > 0) ||
        String(detail.name || "").trim().normalize("NFC").toUpperCase() !== String(row.name).trim().normalize("NFC").toUpperCase() ||
        Number(detail.serverId) !== Number(row.serverId) || detail.jobName !== row.job ||
        Number(detail.combatPower) !== (Number(player.O) || Number(player.C)) ||
        !(Number(detail.dps) > 0) || Math.abs(Number(detail.dps) - Number(player.X)) > 0.501) return null;
    return detail;
  }

  async function regionalRankingResult(rows, load, isCurrent = () => true, loadRankChunk = null) {
    const accepted = new Set();
    const evidence = [];
    const groups = new Map();
    for (const row of rows) {
      if (!groups.has(row.dungeonKey)) groups.set(row.dungeonKey, []);
      groups.get(row.dungeonKey).push(row);
    }
    const normalize = value => String(value || "").trim().normalize("NFC").toUpperCase();
    await forEachLimited([...groups], async ([key, group]) => {
      const ranking = await load(key);
      const chunks = new Map();
      const readChunk = row => {
        const range = combatPowerRange(row.combatPower);
        const id = `${row.bossIndex}|${range?.minimum}|${range?.maximum}`;
        if (!chunks.has(id)) chunks.set(id, Promise.resolve().then(() => loadRankChunk(key, row.bossIndex, row.combatPower)));
        const pending = chunks.get(id);
        return pending.catch(error => {
          if (chunks.get(id) === pending) chunks.delete(id);
          throw error;
        });
      };
      for (const row of group) {
        if (!isCurrent()) return;
        let visible = normalize(row.name) && Number(row.serverId) > 0 && (ranking?.views || []).some(view => (view.rows || []).some(job =>
          job.jobName === row.job && [...(job.players || []), ...(job.Y || [])].some(player =>
            player.nameHidden !== true && !/[*＊]/u.test(player.name || "") &&
            Number(player.serverId) === Number(row.serverId) && normalize(player.name) === normalize(row.name))));
        const player = visible ? regionalPlayer(row, ranking, row) : null;
        if (player) row.trialStage = rankingStage({ ...row, trialStage: player.trialStage });
        let lookup = String(player?.Q || "");
        if ((!lookup || (["fire-temple-trial", "nightmare-vellum-10", "nightmare-armael-10"].includes(key) && !rankingStage(row))) && loadRankChunk && Number.isInteger(row.bossIndex) && row.bossIndex > 0) {
          const resolve = async () => {
            const exact = regionalRankPlayer(row, await readChunk(row));
            const value = /^[0-9a-f]{64}$/.test(exact?.Q || "") ? exact.Q : "";
            row.detailLookupKey = value;
            row.detailResolved = true;
            return value;
          };
          if (visible && !["training-dummy-60s", "fire-temple-trial", "nightmare-vellum-10", "nightmare-armael-10"].includes(key)) {
            row.detailLookupLoad = resolve;
          } else {
            const exact = regionalRankPlayer(row, await readChunk(row));
            if (!isCurrent()) return;
            if (exact) {
              visible = true;
              row.trialStage = rankingStage({ ...row, trialStage: exact.trialStage });
              lookup = /^[0-9a-f]{64}$/.test(exact.Q || "") ? exact.Q : "";
              if (key === "training-dummy-60s" && !lookup) row.trainingDummyDetail = trainingDummyDetail(row, exact, ranking);
            }
          }
        }
        if (visible) {
          row.detailLookupKey = lookup;
          row.detailResolved = !row.detailLookupLoad;
          accepted.add(row);
          evidence.push({ periodKey: row.periodKey, name: row.name, nameHidden: false });
        } else {
          const player = regionalPlayer(row, ranking, row, false);
          evidence.push({ periodKey: row.periodKey, name: player?.name || "", nameHidden: player?.nameHidden });
        }
      }
    }, isCurrent);
    return { rows: rows.filter(row => accepted.has(row)), availability: rankingAvailability(evidence) };
  }

  async function loadLatest(rows, load, isCurrent = () => true) {
    if (!rows.length) return null;
    await forEachLimited(rows.filter(row => !row.detailResolved && row.detailLookupLoad), row => row.detailLookupLoad(), isCurrent);
    if (!isCurrent()) return null;
    let available = rows.filter(row => !row._cp || row.detailAvailable);
    let partial = available.length !== rows.length;
    const documents = new Map();
    if (rows.some(row => row.detailRegion !== "ww")) {
      // KR/TW's compact index has no battle timestamps. Resolve each unique
      // published fight once, with bounded concurrency and the shared detail cache.
      available = rows.filter(row => /^[0-9a-f]{64}$/.test(row.detailLookupKey || ""));
      if (rows.some(row => !available.includes(row) && !row.detailResolved)) {
        throw new Error("ranking fight lookup failed");
      }
      partial = available.length !== rows.length;
      const groups = new Map();
      for (const row of available) {
        const key = `${row.dungeonKey}|${row.detailLookupKey}`;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(row);
      }
      let failed = false;
      await forEachLimited([...groups.values()], async group => {
        try {
          const document = await load(group[0]);
          const time = Date.parse(document.record?.battleEnd);
          const actorId = Number(document.selectors?.[group[0].detailLookupKey]);
          if (!(time > 0) || !(actorId > 0)) throw new Error("ranking fight identity unavailable");
          for (const row of group) {
            Object.assign(row, { battleEnd: time, actorId });
            documents.set(row, document);
          }
        } catch (error) {
          if (error?.status === 404) partial = true;
          else failed = true;
        }
      }, isCurrent);
      if (failed) throw new Error("latest ranking fight could not be verified");
      available = available.filter(row => documents.has(row));
    }
    if (!isCurrent()) return null;
    if (!available.length) return { row: null, document: null, partial };
    const row = latest(available);
    if (!row) throw new Error("ranking fight time unavailable");
    return { row, document: documents.get(row) || await load(row), partial };
  }

  function specializations(document, actorId, global = document?.dungeonKey?.startsWith("global-")) {
    const player = document?.record?.players?.find(value => Number(value.actorId) === Number(actorId));
    const result = new Map();
    const effects = new Map();
    let rampageBase = null;
    const remember = (target, code, flags) => {
      if (!target.has(code)) target.set(code, flags.slice());
      else if (target.get(code)?.some((value, index) => value !== flags[index])) target.set(code, null);
    };
    for (const recorded of player?.skills || []) {
      const skill = global && root.NotMeterGlobalRanking
        ? root.NotMeterGlobalRanking.normalizeDetailSkill(recorded) : recorded;
      const code = Number(skill.skillCode), raw = Number(skill.rawSkillCode || code);
      const flags = skill.specializationFlags;
      if (!Number.isSafeInteger(code) || !Number.isSafeInteger(raw) ||
          !Array.isArray(flags) || flags.length !== 5 ||
          flags.some(value => typeof value !== "boolean")) continue;
      if (raw >= 110000000 && raw <= 199999999) {
        // Buff-only casts retain an abnormal ID (e.g. 153104501), not the profile's skill ID.
        // Use only the ranked actor's recorded skill flags, never received party buffs.
        const family = Math.floor(raw / 100000) * 10000;
        const storedFamily = code > 99999999 ? Math.floor(code / 100000) * 10000 :
          global && family === 19130000 ? root.NotMeterGlobalRanking?.traitSkillId?.(code) ?? code : code;
        // An unmodified secondary effect cannot prove that its source skill has no traits.
        if (global && family === 19130000 && root.NotMeterGlobalRanking?.traitSource?.(raw) !== family) continue;
        if (storedFamily === family && flags.some(Boolean)) remember(effects, family, flags);
      } else if (code >= 10000000 && code <= 99999999 && raw > 0 && raw <= 99999999) {
        if (global && code === 19130000 && (raw === 19130000 || raw === 19140000) && !flags.some(Boolean)) {
          rampageBase = flags;
          continue;
        }
        remember(result, code, flags);
        if (global) {
          const api = root.NotMeterGlobalRanking;
          if (api?.traitSkillId && raw >= 11000000 && raw < 20000000) {
            const source = api.traitSkillId(raw, code);
            if (source !== code) remember(effects, source, flags);
          }
        }
      }
    }
    // A secondary slow/bleed effect can have fewer flags than the actual cast.
    // It must not erase the specialization selection recorded on that cast.
    for (const [code, flags] of effects) if (!result.has(code)) result.set(code, flags);
    if (rampageBase && !result.has(19130000)) result.set(19130000, rampageBase.slice());
    return result;
  }

  async function loadSpecializations(rows, load, { skillIds = null, isCurrent = () => true, onProgress = () => {} } = {}) {
    const documents = new Map();
    const keyOf = row => {
      const token = row.detailRegion === "ww" ? row.detailToken : row.detailLookupKey;
      return token ? [row.detailRegion, row.detailGeneration, row.dungeonKey || row.bossKey,
        token, row.detailRegion === "ww" ? row.actorId : ""].join("|") : row;
    };
    const read = row => {
      const key = keyOf(row);
      if (!documents.has(key)) documents.set(key, Promise.resolve().then(() => load(row)));
      return documents.get(key);
    };
    const result = await loadLatest(rows, read, isCurrent);
    if (!result || !isCurrent()) return null;
    result.flags = new Map();
    result.sources = new Map();
    result.loadingHistory = false;
    result.historyFailed = false;
    if (!result.document) return result;
    if (result.row.detailRegion === "ww" || result.document.dungeonKey?.startsWith("global-")) {
      await root.NotMeterGlobalRanking?.loadDetailPolicy?.();
      if (!isCurrent()) return null;
    }
    const traitKey = result.row.detailRegion === "ww" || result.document.dungeonKey?.startsWith("global-")
      ? root.NotMeterGlobalRanking?.traitSkillId : null;
    const wanted = skillIds ? new Set(skillIds) : null;
    const aliases = traitKey && wanted ? [...wanted].filter(code => traitKey(code) !== code) : [];
    const merge = (document, row) => {
      const selected = specializations(document, row.actorId, row.detailRegion === "ww" || document.dungeonKey?.startsWith("global-"));
      for (const alias of aliases) {
        const parent = traitKey(alias);
        if (!selected.has(alias) && selected.has(parent)) selected.set(alias, selected.get(parent));
      }
      for (const [code, flags] of selected) {
        // An explicit empty selection or conflicting cast in a newer fight blocks older builds.
        if ((!wanted || wanted.has(code)) && !result.flags.has(code)) {
          result.flags.set(code, flags);
          result.sources.set(code, row);
        }
      }
    };
    const complete = () => wanted && [...wanted].every(code => result.flags.has(code));
    merge(result.document, result.row);
    const seen = new Set([keyOf(result.row)]);
    const older = rows.filter(row => (!row._cp || row.detailAvailable) && Number(row.battleEnd) > 0 && Number(row.battleEnd) <= Number(result.row.battleEnd))
      .slice().sort((a, b) => Number(b.battleEnd) - Number(a.battleEnd)).filter(row => {
        const key = keyOf(row);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    result.loadingHistory = !complete() && older.length > 0;
    onProgress(result);
    for (const row of older) {
      if (!isCurrent()) return null;
      if (complete()) break;
      try {
        const document = await read(row);
        if (!isCurrent()) return null;
        merge(document, row);
        onProgress(result);
      } catch (error) {
        if (!isCurrent()) return null;
        if (error?.status === 404) continue;
        // Do not jump over an unread fight and present an older selection as the most recent one.
        result.historyFailed = true;
        break;
      }
    }
    result.loadingHistory = false;
    return isCurrent() ? result : null;
  }

  const keys = ["title", "note", "loading", "unavailable", "empty", "unknown", "selected", "detail", "label"];
  const translations = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ["최근 전투의 스킬 특성", "최근 공개 랭킹 기록에서 확인된 특성입니다. 현재 설정과 다를 수 있습니다. 밝은 번호가 선택된 특성입니다.", "최근 전투의 특성을 불러오는 중…", "이 전투의 특성 정보를 불러오지 못했습니다.", "공개된 랭킹 기록이 없습니다.", "기록 없음", "선택된 특성", "전투 상세", "특성"],
    en: ["Skill specializations from the latest fight", "From the most recent published ranking record; your current setup may differ. Highlighted numbers are selected specializations.", "Loading specializations from the latest fight…", "Could not load specializations for this fight.", "No published ranking records.", "Not recorded", "Selected specializations", "Combat details", "Specializations"],
    "zh-TW": ["最近一場戰鬥的技能特化", "取自最近公布的排名紀錄，可能與目前配置不同。亮起的數字表示已選擇的特化。", "正在載入最近一場戰鬥的特化…", "無法載入這場戰鬥的特化資料。", "沒有已公布的排名紀錄。", "未記錄", "已選擇的特化", "戰鬥詳情", "特化"],
    "ja-JP": ["直近の戦闘でのスキル特化", "公開済みランキングの最新の戦闘記録です。現在の設定とは異なる場合があります。明るい番号が選択された特化です。", "直近の戦闘の特化を読み込み中…", "この戦闘の特化情報を読み込めませんでした。", "公開済みのランキング記録がありません。", "記録なし", "選択された特化", "戦闘詳細", "特化"],
    "de-DE": ["Skill-Spezialisierungen aus dem letzten Kampf", "Aus dem neuesten veröffentlichten Ranglisteneintrag. Die aktuelle Konfiguration kann abweichen. Markierte Zahlen zeigen gewählte Spezialisierungen.", "Spezialisierungen des letzten Kampfes werden geladen…", "Die Spezialisierungen dieses Kampfes konnten nicht geladen werden.", "Keine veröffentlichten Ranglisteneinträge.", "Nicht erfasst", "Gewählte Spezialisierungen", "Kampfdetails", "Spezialisierungen"],
    "fr-FR": ["Spécialisations de compétences du dernier combat", "Tirées du combat le plus récent publié au classement. La configuration actuelle peut différer. Les numéros en surbrillance indiquent les spécialisations choisies.", "Chargement des spécialisations du dernier combat…", "Impossible de charger les spécialisations de ce combat.", "Aucun résultat publié au classement.", "Non enregistré", "Spécialisations choisies", "Détails du combat", "Spécialisations"],
    "es-ES": ["Especializaciones de habilidades del último combate", "Del combate más reciente publicado en la clasificación. La configuración actual puede ser distinta. Los números resaltados indican las especializaciones elegidas.", "Cargando especializaciones del último combate…", "No se pudieron cargar las especializaciones de este combate.", "No hay registros publicados en la clasificación.", "Sin registrar", "Especializaciones elegidas", "Detalles del combate", "Especializaciones"],
    "pt-BR": ["Especializações de habilidades do último combate", "Do combate mais recente publicado no ranking. A configuração atual pode ser diferente. Os números destacados indicam as especializações escolhidas.", "Carregando especializações do último combate…", "Não foi possível carregar as especializações deste combate.", "Nenhum registro publicado no ranking.", "Não registrado", "Especializações escolhidas", "Detalhes do combate", "Especializações"],
    "ru-RU": ["Специализации навыков в последнем бою", "Из самого свежего опубликованного результата рейтинга. Текущие настройки могут отличаться. Выбранные специализации выделены яркими номерами.", "Загрузка специализаций последнего боя…", "Не удалось загрузить специализации этого боя.", "Нет опубликованных результатов рейтинга.", "Нет данных", "Выбранные специализации", "Подробности боя", "Специализации"],
  }, true);
  const partialTranslations = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ["확인 가능한 최근 전투의 스킬 특성", "일부 랭킹에는 공개된 전투 상세가 없어, 확인 가능한 기록 중 가장 최근 전투의 특성을 표시합니다. 현재 설정과 다를 수 있습니다. 밝은 번호가 선택된 특성입니다."],
    en: ["Skill specializations from the latest available fight", "Some ranking entries have no published combat details. These specializations are from the latest available fight and may differ from the current setup. Highlighted numbers are selected specializations."],
    "zh-TW": ["最近可查閱戰鬥的技能特化", "部分排名紀錄沒有公開的戰鬥詳情，因此顯示可查閱紀錄中最近一場戰鬥的特化，可能與目前配置不同。亮起的數字表示已選擇的特化。"],
    "ja-JP": ["確認できる直近の戦闘でのスキル特化", "一部のランキング記録には公開された戦闘詳細がないため、確認できる最新の戦闘の特化を表示します。現在の設定とは異なる場合があります。明るい番号が選択された特化です。"],
    "de-DE": ["Skill-Spezialisierungen aus dem letzten verfügbaren Kampf", "Einige Ranglisteneinträge haben keine veröffentlichten Kampfdetails. Angezeigt werden die Spezialisierungen des letzten verfügbaren Kampfes. Die aktuelle Konfiguration kann abweichen. Markierte Zahlen zeigen gewählte Spezialisierungen."],
    "fr-FR": ["Spécialisations de compétences du dernier combat disponible", "Certains résultats du classement n’ont pas de détails de combat publiés. Les spécialisations affichées proviennent du dernier combat disponible et peuvent différer de la configuration actuelle. Les numéros en surbrillance indiquent les spécialisations choisies."],
    "es-ES": ["Especializaciones de habilidades del último combate disponible", "Algunos registros de la clasificación no tienen detalles de combate publicados. Se muestran las especializaciones del último combate disponible; pueden diferir de la configuración actual. Los números resaltados indican las especializaciones elegidas."],
    "pt-BR": ["Especializações de habilidades do último combate disponível", "Alguns registros do ranking não têm detalhes de combate publicados. As especializações são do último combate disponível e podem diferir da configuração atual. Os números destacados indicam as especializações escolhidas."],
    "ru-RU": ["Специализации навыков в последнем доступном бою", "Для некоторых результатов рейтинга подробности боя не опубликованы. Показаны специализации из последнего доступного боя; они могут отличаться от текущих настроек. Выбранные специализации выделены яркими номерами."],
  }, true);
  const historyKeys = ["historyTitle", "historyNote", "earlier", "historyLoading", "historyUnavailable"];
  const historyTranslations = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ["스킬별 최근 확인 특성", "공개 랭킹의 최신 전투부터 확인하고, 비어 있는 스킬만 이전 기록으로 보완합니다. 현재 설정과 다를 수 있습니다. 이전 기록의 날짜를 누르면 해당 전투를 볼 수 있습니다.", "이전 기록", "비어 있는 스킬을 이전 기록에서 확인하는 중…", "이전 기록 일부를 불러오지 못했습니다. 확인된 특성은 유지됩니다."],
    en: ["Latest recorded specializations for each skill", "The latest published ranking fight is checked first. Missing skills are filled from earlier fights, so this may differ from the current setup. Select an earlier record’s date to view that fight.", "Earlier record", "Checking earlier fights for missing skills…", "Some earlier fights could not be loaded. Verified specializations are still shown."],
    "zh-TW": ["各技能最近記錄的特化", "優先使用最新公開排名戰鬥的資料，僅以較早的紀錄補上缺少的技能，可能與目前配置不同。點選較早紀錄的日期可查看該場戰鬥。", "較早紀錄", "正在從較早的紀錄查找缺少的技能…", "部分較早的戰鬥紀錄無法載入，已確認的特化仍會顯示。"],
    "ja-JP": ["各スキルで最後に確認された特化", "公開ランキングの最新の戦闘を優先し、記録のないスキルだけを過去の戦闘から補います。現在の設定とは異なる場合があります。過去の記録の日付を選ぶと、その戦闘を確認できます。", "過去の記録", "過去の戦闘から未記録のスキルを確認中…", "一部の過去の戦闘を読み込めませんでした。確認済みの特化は引き続き表示されます。"],
    "de-DE": ["Zuletzt erfasste Spezialisierungen je Skill", "Der neueste veröffentlichte Ranglistenkampf hat Vorrang. Fehlende Skills werden aus früheren Kämpfen ergänzt; die aktuelle Konfiguration kann abweichen. Über das Datum eines früheren Eintrags lassen sich dessen Kampfdetails öffnen.", "Früherer Eintrag", "Frühere Kämpfe werden nach fehlenden Skills durchsucht…", "Einige frühere Kämpfe konnten nicht geladen werden. Bereits bestätigte Spezialisierungen bleiben sichtbar."],
    "fr-FR": ["Dernières spécialisations enregistrées par compétence", "Le combat le plus récent publié au classement est prioritaire. Seules les compétences manquantes sont complétées à partir de combats antérieurs ; la configuration actuelle peut différer. Sélectionnez la date d’un ancien enregistrement pour consulter ce combat.", "Ancien enregistrement", "Recherche des compétences manquantes dans les combats antérieurs…", "Certains combats antérieurs n’ont pas pu être chargés. Les spécialisations déjà confirmées restent affichées."],
    "es-ES": ["Últimas especializaciones registradas por habilidad", "Se da prioridad al combate más reciente publicado en la clasificación. Solo las habilidades que faltan se completan con combates anteriores; la configuración actual puede ser distinta. Selecciona la fecha de un registro anterior para ver ese combate.", "Registro anterior", "Buscando las habilidades que faltan en combates anteriores…", "No se pudieron cargar algunos combates anteriores. Las especializaciones verificadas siguen visibles."],
    "pt-BR": ["Últimas especializações registradas por habilidade", "O combate mais recente publicado no ranking tem prioridade. Apenas habilidades sem dados são preenchidas com combates anteriores; a configuração atual pode ser diferente. Selecione a data de um registro anterior para ver esse combate.", "Registro anterior", "Buscando habilidades sem dados nos combates anteriores…", "Não foi possível carregar alguns combates anteriores. As especializações já verificadas continuam visíveis."],
    "ru-RU": ["Последние записанные специализации каждого навыка", "Приоритет у самого свежего боя, опубликованного в рейтинге. Данные отсутствующих навыков дополняются из более ранних боёв и могут отличаться от текущих настроек. Нажмите на дату более ранней записи, чтобы открыть этот бой.", "Ранняя запись", "Поиск недостающих навыков в более ранних боях…", "Не удалось загрузить некоторые ранние бои. Подтверждённые специализации остаются на экране."],
  }, true);
  function copy(locale) {
    const values = translations[locale] || translations.en;
    const partial = partialTranslations[locale] || partialTranslations.en;
    const history = historyTranslations[locale] || historyTranslations.en;
    return { ...Object.fromEntries(keys.map((key, index) => [key, values[index]])),
      ...Object.fromEntries(historyKeys.map((key, index) => [key, history[index]])),
      partialTitle: partial[0], partialNote: partial[1] };
  }
  root.NotMeterCharacterCombat = Object.freeze({ matches, latest, regionalDungeonCatalog, combatPowerRange, rankingStage, stageLabel, trainingDummyRows, specializations, regionalPlayer, publicGlobalRows, publicRegionalRows, regionalRankingResult, rankingAvailability, forEachLimited, loadLatest, loadSpecializations, copy });
})(globalThis);
