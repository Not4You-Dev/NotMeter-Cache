(() => {
  "use strict";
  const base = "https://raw.githubusercontent.com/Not4You-Dev/NotMeter-Global-Ranking-Cache";
  const pages = "https://not4you-dev.github.io/NotMeter-Global-CP-Pages";
  const pageRoot = pages + "/g/";
  const isMissing = error => error?.status === 404 || error?.status === 410;
  const state = { bundle: null, selection: null, minimum: 0, loading: false, error: false, attempted: "", lastAttempt: 0 };
  const copy = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ["글로벌 구간별 TOP 20", "150K 이상 · 25K 구간별 · 캐릭터별 최고 DPS", "보스·직업·CP 구간별로 전체 기간과 이번 주의 최고 기록을 각각 비교합니다. TOP20만 전투 상세를 보관하며, 나머지도 캐릭터별 최고 DPS로 상위 10%·25% 계산에 포함됩니다. 랭커 이펙트와 닉네임 효과는 이번 주 구간별 TOP5에만 적용됩니다.", "이전 방식에서 남아 있던 기록과 변경 후 받은 기록을 기준으로 합니다. 과거에 보관되지 않은 기록은 포함되지 않습니다."],
    en: ["Global TOP 20 by CP bracket", "150K+ · 25K brackets · Personal-best DPS", "Compare each character's best DPS by boss, class and CP bracket, separately for all time and this week. Only the TOP20 keep combat details; everyone else's best DPS still counts toward the top 10% and 25% thresholds. Ranker and nickname effects require a weekly TOP5 place in a bracket.", "Includes records retained by the previous system and records received since the change. Previously discarded records are not included."],
    "zh-TW": ["全球服各戰力區間 TOP 20", "150K 以上 · 每 25K 一區間 · 角色最高 DPS", "依首領、職業及戰力區間，分別比較全期間與本週的角色最高 DPS。僅 TOP20 保留戰鬥詳情；其他角色的最高 DPS 仍納入前 10% 與 25% 門檻計算。排名與暱稱特效僅限各區間本週 TOP5。", "包含舊系統仍保留的紀錄及變更後收到的紀錄，不含過去已捨棄的紀錄。"],
    "ja-JP": ["グローバル CP帯別 TOP 20", "150K以上 · 25KごとのCP帯 · 個人最高DPS", "ボス・クラス・CP帯ごとに、全期間と今週の個人最高DPSを別々に比較します。戦闘詳細はTOP20のみ保存し、それ以外のキャラクターの最高DPSも上位10%・25%の計算に含めます。ランカーと名前のエフェクトは各CP帯の今週TOP5のみ対象です。", "旧方式で残っていた記録と変更後に受信した記録が対象です。過去に破棄された記録は含まれません。"],
    "de-DE": ["Globale TOP 20 je CP-Gruppe", "Ab 150K · 25K-CP-Gruppen · Persönlicher DPS-Bestwert", "Der persönliche DPS-Bestwert wird je Boss, Klasse und CP-Gruppe getrennt für Gesamtzeit und Woche verglichen. Nur die TOP20 behalten Kampfdetails. Die Bestwerte aller übrigen Charaktere zählen weiter für die Top-10%- und Top-25%-Grenzen. Rang- und Namenseffekte gelten nur für die wöchentlichen TOP5 einer Gruppe.", "Enthält zuvor aufbewahrte Einträge und seit der Umstellung empfangene Kämpfe. Früher verworfene Einträge fehlen."],
    "fr-FR": ["TOP 20 Global par tranche de CP", "Dès 150K · Tranches de 25K · Meilleur DPS personnel", "Le meilleur DPS de chaque personnage est comparé par boss, classe et tranche de CP, séparément pour la semaine et tous les temps. Seul le TOP20 conserve les détails de combat. Les autres meilleurs DPS comptent dans les seuils des meilleurs 10 % et 25 %. Les effets de rang et de pseudo sont réservés au TOP5 hebdomadaire de chaque tranche.", "Inclut les anciens résultats encore conservés et ceux reçus depuis le changement, mais pas les résultats déjà supprimés."],
    "es-ES": ["TOP 20 global por intervalo de CP", "Desde 150K · Intervalos de 25K · Mejor DPS personal", "El mejor DPS de cada personaje se compara por jefe, clase e intervalo de CP, separando el histórico y esta semana. Solo el TOP20 conserva detalles de combate. Los demás mejores DPS cuentan para los umbrales del 10 % y 25 % superior. Los efectos de rango y nombre se limitan al TOP5 semanal de cada intervalo.", "Incluye los registros que conservaba el sistema anterior y los recibidos desde el cambio. No incluye los descartados anteriormente."],
    "pt-BR": ["TOP 20 global por faixa de CP", "A partir de 150K · Faixas de 25K · Melhor DPS pessoal", "O melhor DPS de cada personagem é comparado por chefe, classe e faixa de CP, separando o histórico e esta semana. Só o TOP20 mantém detalhes de combate. Os demais melhores DPS contam para os limites dos 10% e 25% melhores. Efeitos de ranking e nome são exclusivos do TOP5 semanal de cada faixa.", "Inclui os registros que o sistema anterior manteve e os recebidos após a mudança. Registros descartados anteriormente não estão incluídos."],
    "ru-RU": ["Глобальный ТОП-20 по диапазонам CP", "От 150K · Шаг 25K · Личный рекорд DPS", "Лучший DPS персонажа сравнивается по боссу, классу и диапазону CP отдельно за всё время и за неделю. Подробности боя хранятся только для ТОП-20. Рекорды остальных персонажей участвуют в расчёте порогов лучших 10% и 25%. Эффекты ранга и имени доступны только недельному ТОП-5 каждого диапазона.", "Учитываются записи, сохранённые старой системой, и записи после перехода. Ранее отброшенные записи не включены."]
  });
  const text = (locale, key) => (copy[locale] || copy.en)[["title", "intro", "rules", "history"].indexOf(key)] || "";
  const notify = () => window.dispatchEvent(new CustomEvent("notmeter-global-ranking-change"));
  const hash = async bytes => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), n => n.toString(16).padStart(2, "0")).join("");
  const safePath = path => /^data\/(?:notmeter-global-cp-ranking-(?:expanded-v[12345]|v1)\.json|global-cp-(?:expanded-(?:v[2345]-)?)?manifest\.json|global-cp\/(?:(?:boards|views)\/[a-f0-9]{24}|(?:details|identities|identities-expanded(?:-v[234])?)\/[a-f0-9]{2})\.json|global-cp\/v5\/(?:(?:boards|views)\/[a-f0-9]{24}|identities2?\/[a-f0-9]{3}|details\/[a-f0-9]{2})\.json\.gz)$/.test(path);
  async function read(url, maximum = 67108864, signal) {
    const controller = new AbortController(), timeout = setTimeout(() => controller.abort(), 20000);
    const abort = () => controller.abort();
    signal?.addEventListener("abort", abort, { once: true });
    if (signal?.aborted) abort();
    try {
      const response = await fetch(url, { cache: "no-cache", signal: controller.signal });
      if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });
      if (Number(response.headers.get("content-length")) > maximum) throw new Error("Global CP body too large");
      const reader = response.body.getReader(), chunks = []; let length = 0;
      try {
        for (;;) {
          const next = await reader.read(); if (next.done) break;
          length += next.value.length; if (length > maximum) throw new Error("Global CP body too large");
          chunks.push(next.value);
        }
      } finally { await reader.cancel(); }
      const bytes = new Uint8Array(length); let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
      return bytes;
    } finally { clearTimeout(timeout); signal?.removeEventListener("abort", abort); }
  }
  const parse = bytes => JSON.parse(new TextDecoder().decode(bytes));
  async function decode(bytes, reference) {
    if (!reference.path.endsWith(".gz")) return bytes;
    if (!Number.isSafeInteger(reference.decodedSize) || reference.decodedSize <= 0 || reference.decodedSize > 67108864 ||
        !/^[a-f0-9]{64}$/.test(reference.decodedSha256)) throw new Error("Invalid expanded Global CP reference");
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
    const chunks = []; let length = 0;
    try {
      for (;;) {
        const next = await reader.read(); if (next.done) break;
        length += next.value.length;
        if (length > reference.decodedSize) throw new Error("Expanded Global CP body too large");
        chunks.push(next.value);
      }
    } finally { await reader.cancel(); }
    const result = new Uint8Array(length); let offset = 0;
    for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.length; }
    if (length !== reference.decodedSize || await hash(result) !== reference.decodedSha256)
      throw new Error("Expanded Global CP checksum mismatch");
    return result;
  }
  const secondaryRoots = new WeakMap();
  async function verified(root, reference, generatedAt, signal, webInventory = false) {
    if (!reference || !(safePath(reference.path) || webInventory && ["data/global-cp/web-aggregate-views.json", "data/global-cp/web-aggregate-views-v4.json"].includes(reference.path)) || !Number.isSafeInteger(reference.size) || reference.size <= 0 ||
        reference.size > 67108864 || !/^[a-f0-9]{64}$/.test(reference.sha256)) throw new Error("Invalid Global CP reference");
    const bytes = await read(`${secondaryRoots.get(reference) || root}/${reference.path}`, reference.size, signal);
    if (bytes.length !== reference.size || await hash(bytes) !== reference.sha256) throw new Error("Global CP checksum mismatch");
    const body = parse(await decode(bytes, reference));
    if (body.generatedAt !== generatedAt) throw new Error("Mixed Global CP generation");
    return body;
  }
  function mergeInventory(list, additions) {
    if (additions === undefined) return list;
    if (!Array.isArray(list) || !Array.isArray(additions)) throw new Error("Invalid Global CP extension");
    return list.concat(additions);
  }
  function connectInventory(manifest, index, inventory, compressed, pagesRevision) {
    const extended = (secondary, group, rows) => {
      const prefix = secondary ? "additionalEvent" : "additional";
      const files = manifest[prefix + "Files"], boards = index[prefix + "Boards"], views = index[prefix + "Views"];
      if (files === undefined && boards === undefined && views === undefined) return;
      if (!compressed || !Array.isArray(files) || !Array.isArray(boards) || !Array.isArray(views))
        throw new Error("Incomplete Global CP extension");
      const remaining = new Set(files.map(file => file.path));
      for (const ref of [...boards, ...views]) {
        if (!remaining.delete(ref.path) || !ref.bossKey.startsWith("global-dramata-"))
          throw new Error("Invalid Global CP extension reference");
      }
      if (remaining.size) throw new Error("Unlisted Global CP extension reference");
      index[group] = mergeInventory(index[group], boards);
      index[rows] = mergeInventory(index[rows] === undefined ? [] : index[rows], views);
    };
    extended(false, "boards", "aggregateViews");
    extended(true, "eventBoards", "eventViews");
    if (manifest.eventFiles === undefined && manifest.secondaryRevision === undefined && index.secondaryRevision === undefined &&
        index.eventBoards === undefined && index.eventViews === undefined && index.eventIdentityShards === undefined) return;
    if (!compressed || !Array.isArray(manifest.eventFiles) || !/^[a-f0-9]{40}$/.test(manifest.secondaryRevision) ||
        pagesRevision && manifest.secondaryRevision !== pagesRevision ||
        index.secondaryRevision !== undefined && index.secondaryRevision !== manifest.secondaryRevision ||
        !Array.isArray(index.eventBoards) || !Array.isArray(index.eventIdentityShards) ||
        index.eventViews !== undefined && !Array.isArray(index.eventViews)) throw new Error("Invalid secondary ranking inventory");
    const pending = new Set();
    let bytes = 0;
    for (const file of mergeInventory(manifest.eventFiles, manifest.additionalEventFiles)) {
      if (inventory.has(file.path) || !Number.isSafeInteger(file.size) || file.size <= 0 || file.size > 67108864 ||
          (bytes += file.size) > 1000000000) throw new Error("Invalid secondary ranking file");
      inventory.set(file.path, file);
      pending.add(file.path);
    }
    const secondary = pagesRevision ? pageRoot + pagesRevision : base + "-2/" + manifest.secondaryRevision;
    for (const [folder, refs] of [["boards", index.eventBoards], ["views", index.eventViews || []], ["identities2", index.eventIdentityShards]]) {
      for (const ref of refs) {
        if (!pending.delete(ref.path) || !ref.path.startsWith("data/global-cp/v5/" + folder + "/"))
          throw new Error("Invalid secondary ranking reference");
        secondaryRoots.set(ref, secondary);
      }
    }
    if (pending.size) throw new Error("Unlisted secondary ranking reference");
    index.boards = index.boards.concat(index.eventBoards);
    index.aggregateViews = (index.aggregateViews || []).concat(index.eventViews || []);
  }
  async function readPointer() {
    const path = `/data/client/notmeter-ranking-latest.json?v=${Date.now()}`;
    let bytes;
    try { bytes = await read(pages + path, 65536); }
    catch (error) {
      if (state.bundle?.root.startsWith(pageRoot)) throw error;
      return { pointer: parse(await read(base + "/main" + path, 65536)), isPages: false };
    }
    const pointer = parse(bytes);
    if (pointer?.schema !== "notmeter-global-cp-pages-v1" ||
        pointer.compressedV5?.generatedAt !== pointer.generatedAt || pointer.compressedV5?.revision !== pointer.revision)
      throw new Error("Invalid Global CP Pages pointer");
    return { pointer, isPages: true };
  }
  let indexTask = null, lastIndexAttempt = 0;
  function load(force = false) {
    if (indexTask) return indexTask;
    if (!force && Date.now() - lastIndexAttempt < 60000) return Promise.resolve(state.bundle);
    lastIndexAttempt = Date.now();
    indexTask = (async function refresh(retry) {
      try {
        const source = await readPointer();
        let pointer = source.pointer;
        if (!/^[a-f0-9]{40}$/.test(pointer.revision) || !Number.isSafeInteger(pointer.generatedAt) ||
            pointer.generatedAt <= 0 || pointer.generatedAt > Date.now() / 1000 + 300 ||
            !source.isPages && (pointer.schema !== "notmeter-global-cp-latest-v1" ||
              pointer.manifestPath !== "data/global-cp-manifest.json" || pointer.indexPath !== "data/notmeter-global-cp-ranking-v1.json"))
          throw new Error("Invalid Global CP pointer");
        if (pointer.compressedV5 !== undefined) {
          const compressed = pointer.compressedV5;
          if (compressed?.schema !== "notmeter-global-cp-compressed-latest-v1" || !/^[a-f0-9]{40}$/.test(compressed.revision) ||
              !Number.isSafeInteger(compressed.generatedAt) || compressed.generatedAt < pointer.generatedAt || compressed.generatedAt > Date.now() / 1000 + 300 ||
              compressed.indexPath !== "data/notmeter-global-cp-ranking-expanded-v5.json" || compressed.manifestPath !== "data/global-cp-expanded-v5-manifest.json")
            throw new Error("Invalid compressed Global CP pointer");
          pointer = compressed;
        } else if (pointer.expandedV4 !== undefined || pointer.expandedV3 !== undefined || pointer.expandedV2 !== undefined || pointer.expanded !== undefined) {
          const version = pointer.expandedV4 !== undefined ? 4 : pointer.expandedV3 !== undefined ? 3 : pointer.expandedV2 !== undefined ? 2 : 1;
          const expanded = version === 4 ? pointer.expandedV4 : version === 3 ? pointer.expandedV3 : version === 2 ? pointer.expandedV2 : pointer.expanded;
          if (expanded?.manifestPath !== (version > 1 ? `data/global-cp-expanded-v${version}-manifest.json` : "data/global-cp-expanded-manifest.json") ||
              expanded.indexPath !== `data/notmeter-global-cp-ranking-expanded-v${version}.json`)
            throw new Error("Invalid expanded Global CP pointer");
          pointer.manifestPath = expanded.manifestPath; pointer.indexPath = expanded.indexPath;
          pointer.manifestSize = expanded.manifestSize; pointer.manifestSha256 = expanded.manifestSha256;
        }
        const week = globalThis.NotMeterWeeklyReset.globalWindow(pointer.generatedAt * 1000);
        if (state.bundle && pointer.generatedAt < state.bundle.index.generatedAt) return state.bundle;
        if (state.bundle && pointer.generatedAt === state.bundle.index.generatedAt && pointer.manifestSha256 !== state.bundle.manifestSha256 &&
            !(state.bundle.index.transport !== "gzip-shards-v1" && pointer.schema === "notmeter-global-cp-compressed-latest-v1"))
          throw new Error("Conflicting Global CP generation");
        if (!force && state.bundle?.revision === pointer.revision &&
            state.bundle.index.generatedAt === pointer.generatedAt &&
            state.bundle.manifestSha256 === pointer.manifestSha256) return state.bundle;
        const root = (source.isPages ? pageRoot : base + "/") + pointer.revision;
        const manifest = await verified(root, { path: pointer.manifestPath, size: pointer.manifestSize, sha256: pointer.manifestSha256 }, pointer.generatedAt);
        const compressed = pointer.schema === "notmeter-global-cp-compressed-latest-v1";
        if (compressed) manifest.files = mergeInventory(manifest.files, manifest.additionalFiles);
        if (manifest.schema !== "notmeter-global-cp-manifest-v1" || !Array.isArray(manifest.files) ||
            new Set(manifest.files.map(f => f.path)).size !== manifest.files.length ||
            manifest.files.some(f => !Number.isSafeInteger(f.size) || f.size <= 0 || f.size > 67108864) ||
            manifest.files.reduce((sum, f) => sum + f.size, pointer.manifestSize) > 1000000000) throw new Error("Invalid Global CP manifest");
        const inventory = new Map(manifest.files.map(f => [f.path, f]));
        const index = await verified(root, inventory.get(pointer.indexPath), pointer.generatedAt);
        if (compressed && (index.transport !== "gzip-shards-v1" || index.identityPrefixLength !== 3)) throw new Error("Invalid compressed Global CP index");
        if (index.schema !== "notmeter-global-cp-ranking-v1" || index.version !== 1 || index.serviceRegion !== "WW" ||
            index.cpMinimum !== 150000 || index.cpMaximumExclusive !== 1000000 || index.cpStep !== 25000 ||
            index.limit !== 20 || index.weeklyRewardLimit !== 5 || index.weekPolicy !== "ww-tue2330-america-los-angeles-v1" ||
            index.weekStart * 1000 !== week.start || index.weekEnd * 1000 !== week.end ||
            !Array.isArray(index.boards) || !Array.isArray(index.detailShards) || !Array.isArray(index.identityShards))
          throw new Error("Invalid Global CP index");
        const seen = new Set();
        if (index.aggregateViews !== undefined && !Array.isArray(index.aggregateViews)) throw new Error("Invalid Global CP views");
        connectInventory(manifest, index, inventory, compressed, source.isPages ? pointer.revision : null);
        for (const ref of [...index.boards, ...(index.aggregateViews || []), ...index.detailShards, ...index.identityShards, ...(index.eventIdentityShards || [])]) {
          const authoritative = inventory.get(ref.path);
          if (!authoritative || !safePath(ref.path) || authoritative.sha256 !== ref.sha256 || authoritative.size !== ref.size ||
              authoritative.decodedSize !== ref.decodedSize || authoritative.decodedSha256 !== ref.decodedSha256 || seen.has(ref.path))
            throw new Error("Invalid Global CP inventory");
          seen.add(ref.path);
        }
        if (source.isPages && (index.webAggregateViews !== undefined || inventory.size !== seen.size + 1 ||
            [...seen].some(path => !path.startsWith("data/global-cp/v5/"))))
          throw new Error("Invalid Global CP Pages inventory");
        if (index.webAggregateViews !== undefined) {
          if (index.webAggregateViews?.path !== (pointer.indexPath === "data/notmeter-global-cp-ranking-expanded-v4.json" ? "data/global-cp/web-aggregate-views-v4.json" : "data/global-cp/web-aggregate-views.json") || index.aggregateViews?.length)
            throw new Error("Invalid separate Global CP web view reference");
          const catalog = await verified(root, index.webAggregateViews, index.generatedAt, undefined, true);
          if (catalog.schema !== "notmeter-global-cp-web-views-v1" || !Array.isArray(catalog.aggregateViews))
            throw new Error("Invalid separate Global CP web view inventory");
          let bytes = index.webAggregateViews.size;
          for (const ref of catalog.aggregateViews) {
            if (!/^[a-f0-9]{24}$/.test(ref.id) || ref.path !== `data/global-cp/views/${ref.id}.json` ||
                !Number.isSafeInteger(ref.size) || ref.size <= 0 || ref.size > 67108864 ||
                !/^[a-f0-9]{64}$/.test(ref.sha256) || seen.has(ref.path))
              throw new Error("Invalid separate Global CP web view");
            seen.add(ref.path);
            if ((bytes += ref.size) > 1000000000) throw new Error("Oversized Global CP web views");
          }
          index.aggregateViews = catalog.aggregateViews;
        }
        for (const board of index.boards) {
          const key = JSON.stringify([board.period, board.bossKey, board.job, board.cpMinimum]);
          if (!["all", "weekly"].includes(board.period) || !validMinimum(board.cpMinimum) || seen.has(key) ||
              !globalThis.NotMeterGlobalRankingCatalog.jobs.includes(board.job) ||
              !retiredBoss(board.bossKey) && !globalThis.NotMeterGlobalRankingCatalog.dungeons.some(d => d.key !== "global-bakron" && d.bosses.some(b => b.key === board.bossKey)))
            throw new Error("Invalid Global CP board index");
          seen.add(key);
        }
        for (const board of index.aggregateViews || []) {
          const key = JSON.stringify([board.period, board.bossKey, board.job, board.cpMinimum]);
          if (!["all", "weekly"].includes(board.period) || !(board.cpMinimum === 0 || validMinimum(board.cpMinimum)) || seen.has(key) ||
              !globalThis.NotMeterGlobalRankingCatalog.jobs.includes(board.job) ||
              !retiredBoss(board.bossKey) && !globalThis.NotMeterGlobalRankingCatalog.dungeons.some(d => d.key !== "global-bakron" &&
                (board.bossKey === `${d.key}:all` || board.cpMinimum === 0 && d.bosses.some(b => b.key === board.bossKey))))
            throw new Error("Invalid Global aggregate view index");
          seen.add(key);
        }
        const retiredBoards = new Set(index.boards.filter(b => hiddenBoss(b.bossKey)).map(b => b.id));
        index.boards = index.boards.filter(b => !hiddenBoss(b.bossKey));
        index.aggregateViews = (index.aggregateViews || []).filter(b => !hiddenBoss(b.bossKey));
        const boardById = new Map(index.boards.map(board => [board.id, board]));
        state.bundle = { root, index, boardById, retiredBoards, revision: pointer.revision, manifestSha256: pointer.manifestSha256 }; state.error = false;
        if (force) { state.attempted = ""; state.lastAttempt = 0; }
        notify();
      } catch (error) {
        if (retry && isMissing(error)) return refresh(false);
        if (error.status !== 404 || state.bundle) state.error = true;
      }
      return state.bundle;
    })(true).finally(() => { indexTask = null; });
    return indexTask;
  }
  let lastMissingRefresh = -Infinity;
  async function replaceExpired(root, error) {
    if (!isMissing(error) || !root.startsWith(pageRoot)) return false;
    if (state.bundle?.root === root && (indexTask || Date.now() - lastMissingRefresh >= 60000)) {
      lastMissingRefresh = Date.now();
      await load(true);
    }
    return !!state.bundle && state.bundle.root !== root;
  }
  const validMinimum = value => Number.isInteger(value) && value >= 150000 && value < 1000000 && value % 25000 === 0;
  const retiredBoss = key => key === "global-nightmare-zikel-10:2980229" || key === "global-nightmare-zikel-10:all" || ['global-fire-temple:', 'global-ferocious-horn:'].some(prefix => key?.startsWith(prefix)) &&
    ((globalThis.NotMeterGlobalRankingCatalog.retiredBossKeys || []).includes(key) || key.endsWith(':all'));
  const hiddenBoss = key => retiredBoss(key) || globalThis.NotMeterGlobalRankingCatalog.dungeons.some(d =>
    d.available === false && (key === `${d.key}:all` || d.bosses.some(b => b.key === key)));
  function validateBoard(body, reference, bundle) {
    const index = bundle.index;
    const view = /^data\/global-cp\/(?:v5\/)?views\//.test(reference.path);
    if (body.schema !== (view ? "notmeter-global-cp-view-v1" : "notmeter-global-cp-board-v1") || body.period !== reference.period || body.bossKey !== reference.bossKey ||
        body.job !== reference.job || body.cpMinimum !== reference.cpMinimum || body.cpMaximumExclusive !== (view && body.cpMinimum === 0 ? 1000000 : body.cpMinimum + 25000) ||
        body.weekStart !== index.weekStart || body.weekEnd !== index.weekEnd || body.weekPolicy !== index.weekPolicy ||
        !Number.isSafeInteger(body.participants) || body.participants <= 0 || body.participants !== reference.participants ||
        !Array.isArray(body.distribution) || !Array.isArray(body.top) || body.top.length !== Math.min(20, body.participants))
      throw new Error("Invalid Global CP board");
    let previous = Infinity, count = 0;
    for (const entry of body.distribution) {
      if (!Array.isArray(entry) || entry.length !== 2 || !Number.isFinite(entry[0]) || entry[0] <= 0 || entry[0] >= previous ||
          !Number.isSafeInteger(entry[1]) || entry[1] <= 0) throw new Error("Invalid Global CP distribution");
      previous = entry[0]; count += entry[1];
    }
    if (count !== body.participants) throw new Error("Global CP participant mismatch");
    const threshold = fraction => { let seen = 0; const at = Math.max(1, Math.ceil(count * fraction));
      for (const [dps, n] of body.distribution) if ((seen += n) >= at) return dps; return 0; };
    if (body.top10Dps !== threshold(.10) || body.top25Dps !== threshold(.25)) throw new Error("Global CP threshold mismatch");
    previous = Infinity;
    const identities = new Set(), percentages = new Map(); let better = 0;
    for (const [dps, count] of body.distribution) { percentages.set(dps, Math.min(100, 100 * (better + 1) / body.participants)); better += count; }
    const nightmare = body.bossKey.startsWith("global-nightmare-kaisinel-10:");
    const orders = body.nightmareOrders;
    const byOrder = new Map();
    if (nightmare) {
      if (!Array.isArray(orders) || orders.length !== body.participants) throw new Error("Invalid Nightmare distribution");
      for (const [i, order] of orders.entries()) {
        if (!Number.isSafeInteger(order) || order < 1000 || order >= 100000000 || order % 10000000 < 1000 ||
            order % 10000000 > 7200000 || i && order < orders[i - 1]) throw new Error("Invalid Nightmare result");
        if (!byOrder.has(order)) byOrder.set(order, 100 * (i + 1) / body.participants);
      }
    }
    for (const [i, row] of body.top.entries()) {
      if (nightmare && (!Number.isInteger(row.mobCode) || row.mobCode < 2980130 || row.mobCode > 2980139 ||
          row.durationSeconds < 1 || row.durationSeconds > 7200 || !percentages.has(row.dps) ||
          orders[i] !== (2980139 - row.mobCode) * 10000000 + Math.round(row.durationSeconds * 1000)))
        throw new Error("Invalid Nightmare leader");
      const identity = `${row.serverId}:${row.identityKey || row.characterId || row.name}`;
      if (row.rank !== i + 1 || !Number.isFinite(row.dps) || row.dps <= 0 || !nightmare && row.dps > previous ||
          row.identityKey !== undefined && !/^[a-f0-9]{64}$/.test(row.identityKey) ||
          typeof row.name !== "string" || !row.name.trim() || row.name.length > 128 ||
          !globalThis.NotMeterGlobalFieldBossCatalog.serviceRegions.some(w => w.servers.some(s => s.id === row.serverId)) ||
          !Number.isInteger(row.combatPower) || row.combatPower < (body.cpMinimum || 150000) || row.combatPower >= body.cpMaximumExclusive ||
          !Number.isSafeInteger(row.battleEnd) || body.period === "weekly" && (row.battleEnd < index.weekStart * 1000 || row.battleEnd >= index.weekEnd * 1000) ||
          (view ? typeof row.weeklyEffectEligible !== "boolean" || body.period !== "weekly" && row.weeklyEffectEligible ||
            !globalThis.NotMeterGlobalRankingCatalog.dungeons.some(d => d.key === body.bossKey.split(":")[0] && d.bosses.some(b => b.key === row.bossKey)) :
            row.weeklyEffectEligible !== (body.period === "weekly" && i < 5)) ||
          row.topPercent !== (nightmare ? byOrder.get(orders[i]) : percentages.get(row.dps)) || identities.has(identity) ||
          row.detailAvailable !== Boolean(row.detailToken) || row.detailToken && (!/^[a-f0-9]{64}$/.test(row.detailToken) ||
            !index.detailShards.some(ref => ref.path === (index.transport === "gzip-shards-v1"
              ? `data/global-cp/v5/details/${row.detailToken.slice(0,2)}.json.gz` : `data/global-cp/details/${row.detailToken.slice(0,2)}.json`)) ||
            !Number.isInteger(row.actorId) || row.actorId <= 0 || !Number.isFinite(row.totalDamage) || row.totalDamage <= 0 ||
            !Number.isFinite(row.durationSeconds) || row.durationSeconds <= 0 || !Array.isArray(row.partyJobNames)))
        throw new Error("Invalid Global CP leader");
      identities.add(identity);
      previous = row.dps;
    }
    return { ...body, threshold };
  }
  const selections = new Map();
  let selectionGeneration = "", selectionBytes = 0, selectionRequest = null;
  const generation = bundle => bundle && `${bundle.revision}:${bundle.index.generatedAt}:${bundle.manifestSha256}`;
  function select(dungeonKey, bossIndex, period) {
    const bundle = state.bundle;
    if (!bundle) return null;
    const dungeon = globalThis.NotMeterGlobalRankingCatalog.dungeons.find(d => d.key === dungeonKey);
    const boss = dungeon?.bosses[bossIndex - 1];
    if (!dungeon || dungeon.available === false || !boss && bossIndex !== 0) {
      selectionRequest?.controller.abort();
      selectionRequest = null;
      state.selection = null;
      state.loading = false;
      return null;
    }
    const bossKey = boss?.key || `${dungeon.key}:all`;
    const revision = generation(bundle);
    if (selectionGeneration !== revision) {
      selections.clear(); selectionBytes = 0; selectionGeneration = revision;
    }
    const key = JSON.stringify([bossKey, period, state.minimum]), attempt = `${revision}:${key}`;
    const current = state.selection?.key === key && generation(state.selection.bundle) === revision ? state.selection : null;
    const cached = selections.get(key);
    if (current || cached) {
      if (selectionRequest && selectionRequest.attempt !== attempt) {
        selectionRequest.controller.abort(); selectionRequest = null;
      }
      if (cached) { selections.delete(key); selections.set(key, cached); }
      state.selection = current || cached.selection;
      state.loading = false; state.error = false;
      return state.selection;
    }
    if (selectionRequest?.attempt === attempt) return null;
    if (selectionRequest) { selectionRequest.controller.abort(); selectionRequest = null; }
    if (state.error && state.attempted === attempt && Date.now() - state.lastAttempt < 60000) return null;
    const request = { attempt, controller: new AbortController() };
    selectionRequest = request;
    state.loading = true; state.attempted = attempt; state.lastAttempt = Date.now(); state.error = false;
    const inventory = state.minimum === 0 || bossIndex === 0 ? bundle.index.aggregateViews || [] : bundle.index.boards;
    const references = inventory.filter(b => b.bossKey === bossKey && b.period === (period === "Weekly" ? "weekly" : "all") && b.cpMinimum === state.minimum);
    void (async () => {
      try {
        const boards = []; let cursor = 0;
        await Promise.all(Array.from({ length: Math.min(4, references.length) }, async () => {
          while (cursor < references.length) {
            if (request.controller.signal.aborted) throw new Error("Global CP selection superseded");
            const ref = references[cursor++];
            boards.push(validateBoard(await verified(bundle.root, ref, bundle.index.generatedAt, request.controller.signal), ref, bundle));
          }
        }));
        if (selectionRequest !== request || generation(state.bundle) !== revision) return;
        const selection = { key, bundle, boards }, bytes = references.reduce((sum, ref) => sum + ref.size, 0);
        if (bytes <= 8 * 1024 * 1024) {
          selections.set(key, { selection, bytes }); selectionBytes += bytes;
          while (selections.size > 12 || selectionBytes > 8 * 1024 * 1024) {
            const oldest = selections.keys().next().value;
            selectionBytes -= selections.get(oldest).bytes; selections.delete(oldest);
          }
        }
        state.selection = selection; state.error = false;
      } catch (error) {
        request.controller.abort();
        if (selectionRequest === request && await replaceExpired(bundle.root, error) &&
            selectionRequest === request && state.minimum === JSON.parse(key)[2]) {
          selectionRequest = null;
          select(dungeonKey, bossIndex, period);
          return;
        }
        if (selectionRequest === request) state.error = true;
      }
      finally {
        if (selectionRequest === request) { selectionRequest = null; state.loading = false; notify(); }
      }
    })();
    return current;
  }
  const usable = selection => selection && (JSON.parse(selection.key)[1] !== "Weekly" ||
    Date.now() / 1000 >= selection.bundle.index.weekStart && Date.now() / 1000 < selection.bundle.index.weekEnd);
  function rows(selection) {
    if (!usable(selection)) return [];
    return selection.boards.flatMap(b => b.top.map(p => ({ ...p, job: b.job, period: b.period, bossKey: p.bossKey || b.bossKey,
      targetName: globalThis.NotMeterGlobalRanking.targetName({ ...p, bossKey: p.bossKey || b.bossKey }),
      globalRegion: globalThis.NotMeterGlobalFieldBossCatalog.serviceRegions.find(w => w.servers.some(s => s.id === p.serverId))?.key || "",
      _cp: true, _cpRoot: selection.bundle.root, _cpGeneratedAt: selection.bundle.index.generatedAt,
      _cpDetail: selection.bundle.index.detailShards.find(ref => ref.path.endsWith(`/${p.detailToken?.slice(0, 2)}.json`) ||
        ref.path.endsWith(`/${p.detailToken?.slice(0, 2)}.json.gz`)) })));
  }
  function summary(selection, job) {
    const board = usable(selection) && selection.boards.find(b => b.job === job);
    const values = board?.nightmareOrders;
    const at = fraction => {
      const order = values[Math.max(0, Math.ceil(values.length * fraction) - 1)];
      return { stage: 10 - Math.floor(order / 10000000), milliseconds: order % 10000000 };
    };
    return { jobName: job, stageValues: values?.length ? { min: at(1), med: at(.5), p25: at(.25), p10: at(.1), max: at(0) } : null, sampleCount: board?.participants || 0, p90Dps: board?.top10Dps || 0,
      p75Dps: board?.top25Dps || 0, averageDps: 0, medianDps: board?.threshold(.5) || 0,
      minDps: board?.distribution.at(-1)?.[0] || 0, maxDps: board?.distribution[0]?.[0] || 0 };
  }
  const detailLoads = new Map();
  const characterLoads = new Map();
  async function characterRows(identity) {
    const bundle = await load();
    if (!bundle || !globalThis.NotMeterGlobalRankingCatalog.jobs.includes(identity.job)) return [];
    const server = Number(identity.serverId), name = String(identity.name || "").trim().normalize("NFC");
    let official = String(identity.characterId || "").trim();
    try { official = decodeURIComponent(official).normalize("NFC"); } catch { return []; }
    const cacheKey = JSON.stringify([bundle.revision, server, name, official, identity.job]);
    if (characterLoads.has(cacheKey)) return characterLoads.get(cacheKey);
    const task = (async () => {
      const entries = [], matchedKeys = new Set();
      const officialKey = official ? await hash(new TextEncoder().encode(["id", String(server), official, identity.job].join("\n"))) : "";
      await Promise.all((bundle.index.eventIdentityShards ? [false, true] : [false]).map(async secondary => {
        for (const [kind, value] of [["id", official], ["name", name]]) {
          if (!value) continue;
          const key = await hash(new TextEncoder().encode([kind, String(server), value, identity.job].join("\n")));
          const ref = secondary ? bundle.index.eventIdentityShards.find(s => s.path === `data/global-cp/v5/identities2/${key.slice(0, 3)}.json.gz`)
            : bundle.index.identityShards.find(s => s.path === `data/global-cp/v5/identities/${key.slice(0, 3)}.json.gz` || s.path === `data/global-cp/identities-expanded-v4/${key.slice(0, 2)}.json` || s.path === `data/global-cp/identities-expanded-v3/${key.slice(0, 2)}.json` || s.path === `data/global-cp/identities-expanded-v2/${key.slice(0, 2)}.json` || s.path === `data/global-cp/identities-expanded/${key.slice(0, 2)}.json` || s.path === `data/global-cp/identities/${key.slice(0, 2)}.json`);
          if (!ref) continue;
          const shard = await verified(bundle.root, ref, bundle.index.generatedAt);
          if (shard.schema !== "notmeter-global-cp-identities-v1" || !shard.characters ||
              !Array.isArray(shard.characters[key] ?? []) ||
              shard.additionalCharacters !== undefined && (!shard.additionalCharacters ||
                typeof shard.additionalCharacters !== "object" || Array.isArray(shard.additionalCharacters)))
            throw new Error("Invalid Global CP character shard");
          const additions = bundle.index.transport === "gzip-shards-v1" ? shard.additionalCharacters?.[key] : undefined;
          const placements = mergeInventory(shard.characters[key] ?? [], additions);
          const initialCount = entries.length;
          for (const entry of placements) {
            if (bundle.retiredBoards.has(entry.board)) continue;
            const board = bundle.boardById.get(entry.board);
            if (!board || !secondary && secondaryRoots.has(board)) throw new Error("Invalid Global CP character board");
            if (secondary === secondaryRoots.has(board)) entries.push(entry);
          }
          if (entries.length > initialCount) {
            matchedKeys.add(key);
            break;
          }
        }
      }));
      const references = new Map(), seen = new Set();
      for (const entry of entries) {
        const ref = bundle.boardById.get(entry.board);
        if (ref.job !== identity.job || !Number.isInteger(entry.rank) || entry.rank < 0 || entry.rank > Math.min(20, ref.participants) ||
            !Number.isInteger(entry.combatPower) || entry.combatPower < ref.cpMinimum || entry.combatPower >= ref.cpMinimum + 25000 ||
            !Number.isFinite(entry.dps) || entry.dps <= 0 || !Number.isFinite(entry.topPercent) ||
            entry.topPercent < 100 / ref.participants - 1e-9 || entry.topPercent > 100 ||
            Math.abs(entry.topPercent * ref.participants / 100 - Math.round(entry.topPercent * ref.participants / 100)) > 1e-7 ||
            entry.rank > 0 && entry.topPercent > 100 * entry.rank / ref.participants + 1e-9 ||
            entry.weeklyEffectEligible !== (ref.period === "weekly" && entry.rank > 0 && entry.rank <= 5))
          throw new Error("Invalid Global CP character placement");
        if (seen.has(ref.id)) return [];
        seen.add(ref.id);
        if (ref.period === "weekly" && (Date.now() / 1000 < bundle.index.weekStart || Date.now() / 1000 >= bundle.index.weekEnd)) continue;
        if (entry.rank > 0) references.set(ref.id, ref);
      }
      const result = [], refs = [...references.values()]; let cursor = 0;
      await Promise.all(Array.from({length: Math.min(4, refs.length)}, async () => {
        while (cursor < refs.length) {
          const ref = refs[cursor++];
          const board = validateBoard(await verified(bundle.root, ref, bundle.index.generatedAt), ref, bundle);
          const dungeonOrder = globalThis.NotMeterGlobalRankingCatalog.dungeons.findIndex(d => d.bosses.some(b => b.key === board.bossKey));
          const dungeon = globalThis.NotMeterGlobalRankingCatalog.dungeons[dungeonOrder];
          for (const row of rows({key: JSON.stringify([board.bossKey, board.period === "weekly" ? "Weekly" : "All", board.cpMinimum]), bundle, boards: [board]})) {
            if (officialKey && row.officialIdentityKey && row.officialIdentityKey !== officialKey) continue;
            if (row.serverId !== server || (row.identityKey
              ? !matchedKeys.has(row.identityKey) && !matchedKeys.has(row.officialIdentityKey)
              : official && row.characterId ? row.characterId !== official : row.name.normalize("NFC") !== name)) continue;
            result.push({...row, dungeonOrder, dungeonKey: dungeon.key, bossIndex: dungeon.bosses.findIndex(b => b.key === board.bossKey) + 1,
              cpMinimum: board.cpMinimum, cpMaximumExclusive: board.cpMaximumExclusive});
          }
        }
      }));
      return result.sort((a, b) => a.dungeonOrder - b.dungeonOrder || a.bossIndex - b.bossIndex || a.cpMinimum - b.cpMinimum || a.period.localeCompare(b.period));
    })().catch(async error => {
      characterLoads.delete(cacheKey);
      if (await replaceExpired(bundle.root, error)) return characterRows(identity);
      throw error;
    });
    characterLoads.set(cacheKey, task);
    while (characterLoads.size > 4) characterLoads.delete(characterLoads.keys().next().value);
    return task;
  }
  function detailKey(row) {
    if (!row._cp || typeof row._cpRoot !== "string" || ![base + "/", pageRoot].some(prefix =>
        row._cpRoot.startsWith(prefix) && /^[a-f0-9]{40}$/.test(row._cpRoot.slice(prefix.length))))
      throw new Error("Invalid Global CP detail root");
    return `${row._cpRoot}/${row._cpGeneratedAt}/${row._cpDetail?.path}`;
  }
  function createDetailReader(rows) {
    const wanted = new Map(), pending = new Map();
    for (const row of rows) {
      if (!row._cp || !row.detailAvailable) continue;
      const key = detailKey(row);
      if (!wanted.has(key)) wanted.set(key, new Set());
      wanted.get(key).add(row.detailToken);
    }
    return row => {
      const key = detailKey(row), tokens = wanted.get(key);
      if (!tokens?.has(row.detailToken)) return detail(row);
      if (!pending.has(key)) {
        const task = (detailLoads.get(key) || loadDetailShard(row)).then(shard => {
          if (shard.schema !== "notmeter-global-cp-details-v1" || Number(shard.generatedAt) !== Number(row._cpGeneratedAt))
            throw new Error("Invalid Global CP detail shard");
          return { schema: shard.schema, generatedAt: shard.generatedAt,
            details: Object.fromEntries([...tokens].filter(token => Object.hasOwn(shard.details || {}, token)).map(token => [token, shard.details[token]])) };
        }).catch(error => { pending.delete(key); throw error; });
        pending.set(key, task);
      }
      return pending.get(key);
    };
  }
  async function detail(row) {
    const key = detailKey(row);
    if (detailLoads.has(key)) return detailLoads.get(key);
    const task = loadDetailShard(row).then(shard => {
      if (shard.schema !== "notmeter-global-cp-details-v1") throw new Error("Invalid Global CP detail shard");
      return shard;
    }).catch(error => { detailLoads.delete(key); throw error; });
    detailLoads.set(key, task);
    while (detailLoads.size > 4) detailLoads.delete(detailLoads.keys().next().value);
    return task;
  }
  async function loadDetailShard(row) {
    const shard = await verified(row._cpRoot, row._cpDetail, row._cpGeneratedAt).catch(async error => {
      await replaceExpired(row._cpRoot, error);
      throw error;
    });
    if (shard.schema !== "notmeter-global-cp-details-v1") throw new Error("Invalid Global CP detail shard");
    return resolveExternalDetail(shard, row._cpDetail.path, row._cpGeneratedAt);
  }
  async function resolveExternalDetail(shard, path, generatedAt) {
    if (/^data\/global-cp\/v5\/details\/[a-f0-9]{2}\.json\.gz$/.test(path)) path = path.replace("/v5/", "/").slice(0, -3);
    const schema = /^data\/global-cp\/details\/[a-f0-9]{2}\.json$/.test(path) ? "notmeter-global-cp-details-v1" :
      /^data\/global-ranking-details\/[a-f0-9]{2}\.json$/.test(path) ? "notmeter-global-ranking-details-v1" : null;
    if (!schema || shard.schema !== schema || Number(shard.generatedAt) !== Number(generatedAt))
      throw new Error("Invalid Global combat reference generation");
    if (shard.external === undefined) return shard;
    const ref = shard.external;
    if (!ref || !["NotMeter-Global-Combat", "NotMeter-Global-Combat-2"].includes(ref.repository) || !/^[a-f0-9]{40}$/.test(ref.revision) ||
        ref.path !== `${path}.gz` ||
        !Number.isSafeInteger(ref.size) || ref.size <= 0 || ref.size > 67108864 || !/^[a-f0-9]{64}$/.test(ref.sha256) ||
        !shard.details || Object.keys(shard.details).length) throw new Error("Invalid external Global combat reference");
    const body = await readCombatBody(ref.repository, ref.revision, ref);
    if (body.schema !== schema || Number(body.generatedAt) !== Number(generatedAt) ||
        body.external !== undefined || !body.details || typeof body.details !== "object" || Array.isArray(body.details))
      throw new Error("Mixed Global combat generation");
    if (body.sharedCp === undefined) return body;
    const prefix = /^data\/global-ranking-details\/([a-f0-9]{2})\.json$/.exec(path)?.[1];
    const shared = body.sharedCp;
    if (!prefix || !shared || shared.path !== `data/global-cp/details/${prefix}.json.gz` ||
        shared.revision !== undefined || shared.repository !== undefined ||
        !Number.isSafeInteger(shared.size) || shared.size <= 0 || shared.size > 67108864 ||
        !/^[a-f0-9]{64}$/.test(shared.sha256) || !Array.isArray(shared.tokens) || !shared.tokens.length ||
        new Set(shared.tokens).size !== shared.tokens.length ||
        shared.tokens.some(t => typeof t !== "string" || !/^[a-f0-9]{64}$/.test(t) || !t.startsWith(prefix) || Object.hasOwn(body.details, t)))
      throw new Error("Invalid shared Global combat reference");
    const cp = await readCombatBody(ref.repository, ref.revision, shared);
    if (cp.schema !== "notmeter-global-cp-details-v1" || cp.generatedAt !== body.generatedAt ||
        cp.external !== undefined || cp.sharedCp !== undefined || !cp.details || typeof cp.details !== "object" || Array.isArray(cp.details))
      throw new Error("Mixed shared Global combat generation");
    for (const token of shared.tokens) {
      if (!Object.hasOwn(cp.details, token) || typeof cp.details[token] !== "string")
        throw new Error("Missing shared Global combat record");
      body.details[token] = cp.details[token];
    }
    delete body.sharedCp;
    return body;
  }
  async function readCombatBody(repository, revision, ref) {
    const bytes = await read(`https://raw.githubusercontent.com/Not4You-Dev/${repository}/${revision}/${ref.path}`, ref.size);
    if (bytes.length !== ref.size || await hash(bytes) !== ref.sha256) throw new Error("Global combat checksum mismatch");
    const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip")).getReader();
    const chunks = []; let size = 0;
    try {
      for (;;) {
        const next = await reader.read(); if (next.done) break;
        size += next.value.length; if (size > 67108864) throw new Error("Oversized Global combat shard");
        chunks.push(next.value);
      }
    } finally { await reader.cancel(); }
    const decoded = new Uint8Array(size); let offset = 0;
    for (const chunk of chunks) { decoded.set(chunk, offset); offset += chunk.length; }
    return parse(decoded);
  }
  globalThis.NotMeterGlobalCpRanking = { state, load, select, rows, summary, detail, resolveExternalDetail, createDetailReader, characterRows, validateBoard, validMinimum, text,
    active: key => Boolean(state.bundle) && !globalThis.NotMeterGlobalRankingCatalog.dungeons.some(d => d.key === key && d.available === false) &&
      (key !== "global-training-dummy-60s" || state.bundle.index.trainingDummyCp === true),
    options: (allLabel = "All CP") => [{ value: "preset:0", label: allLabel, minCombatPower: 0, quick: true },
      ...Array.from({ length: 34 }, (_, i) => ({ value: `preset:${150000 + i * 25000}`,
      label: `${150 + i * 25}K~${175 + i * 25}K`, minCombatPower: 150000 + i * 25000, maxCombatPowerExclusive: 175000 + i * 25000 }))] };
})();
