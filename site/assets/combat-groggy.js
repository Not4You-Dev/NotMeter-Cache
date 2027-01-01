(() => {
  "use strict";
  const text = {
    "th-TH": ["ช่วง Stagger","ช่วงที่ตรวจพบ","เวลาที่บันทึก","ความเสียหายในช่วงเหล่านี้","DPS ของช่วง","ตรวจพบเพียงบางส่วน","หากไม่พบเวลาเริ่มหรือสิ้นสุด จะแสดงเฉพาะเวลาและความเสียหายที่ตรวจพบเท่านั้น","ไม่พบช่วง Stagger","ช่วง","สกิล","จำนวนครั้งที่โดน","ความเสียหาย","ดูรายละเอียดสกิล","ความเสียหายที่ตัวละครนี้สร้างขณะบอสอยู่ในสถานะ Stagger โดยไม่เปลี่ยนความเสียหายรวมและ DPS","บันทึกนี้ไม่มีสถิติการโจมตีแยกตามช่วง","ความเสียหายของสกิล / ความเสียหายของคุณในช่วงนี้","สกิลตลอดการต่อสู้","สกิลในช่วงนี้","สัดส่วนความเสียหายในช่วง","รวมทุกช่วง","เลือกช่วง","ช่วงก่อนหน้า","ช่วงถัดไป"],
    ko: ["그로기 구간", "확인된 구간", "관측 시간", "이 구간에 준 피해", "구간 DPS", "일부 구간만 확인됨", "시작 또는 종료를 확인하지 못한 구간은 관측된 시간과 피해만 표시합니다.", "확인된 그로기 구간이 없습니다.", "구간", "스킬", "타수", "피해", "스킬별 상세 보기", "이 캐릭터가 해당 보스의 그로기 상태에서 준 피해입니다. 전체 피해와 DPS에는 영향을 주지 않습니다.", "이 기록에는 구간별 타격 통계가 없습니다.", "해당 스킬 피해량 / 이 구간에서 본인이 준 피해량", "전체 전투 스킬", "이 구간의 스킬", "구간 피해 중 비율", "전체 구간 합계", "구간 선택", "이전 구간", "다음 구간"],
    en: ["Stagger windows", "Observed windows", "Observed time", "Damage in these windows", "Window DPS", "Partial observation", "When a start or end was not observed, only the observed time and damage are shown.", "No Stagger windows were observed.", "Window", "Skill", "Hits", "Damage", "View skill details", "Damage this character dealt while the boss was in Stagger. Overall damage and DPS are unchanged.", "Per-window hit statistics are unavailable for this record.", "Skill damage / your damage in this window", "All combat skills", "Skills in this window", "Share of window damage", "All windows combined", "Select a window", "Previous window", "Next window"],
    "zh-TW": ["眩暈時段", "已確認時段", "觀測時間", "時段內造成的傷害", "時段 DPS", "僅確認部分時段", "未確認開始或結束時，只顯示觀測到的時間與傷害。", "未觀測到眩暈時段。", "時段", "技能", "命中次數", "傷害", "查看技能詳細資料", "此角色在首領眩暈時造成的傷害，不會改變總傷害與 DPS。", "此紀錄沒有各時段的命中統計。", "技能傷害／此時段自己造成的傷害", "整場戰鬥技能", "此時段的技能", "時段傷害占比", "所有時段合計", "選擇時段", "上一時段", "下一時段"],
    "ja-JP": ["グロッキー区間", "確認できた区間", "観測時間", "区間中の与ダメージ", "区間 DPS", "一部のみ確認", "開始または終了を確認できなかった区間は、観測できた時間とダメージのみ表示します。", "グロッキー区間は観測されていません。", "区間", "スキル", "ヒット数", "ダメージ", "スキル詳細を見る", "ボスがグロッキー状態の間に、このキャラクターが与えたダメージです。総ダメージと DPS は変わりません。", "この記録には区間別のヒット統計がありません。", "スキルのダメージ／この区間で自分が与えたダメージ", "戦闘全体のスキル", "この区間のスキル", "区間ダメージの割合", "全区間の合計", "区間を選択", "前の区間", "次の区間"],
    "de-DE": ["Benommenheitsphasen", "Erfasste Phasen", "Erfasste Zeit", "Schaden in diesen Phasen", "Phasen-DPS", "Teilweise erfasst", "Wurde der Beginn oder das Ende nicht erfasst, werden nur die erfasste Zeit und der erfasste Schaden angezeigt.", "Keine Benommenheitsphasen erfasst.", "Phase", "Fähigkeit", "Treffer", "Schaden", "Fähigkeitsdetails anzeigen", "Schaden dieses Charakters, während der Boss benommen war. Gesamtschaden und DPS bleiben unverändert.", "Für diesen Bericht sind keine Trefferstatistiken pro Phase verfügbar.", "Fähigkeitsschaden / eigener Schaden in dieser Phase", "Fähigkeiten im gesamten Kampf", "Fähigkeiten dieser Phase", "Anteil am Phasenschaden", "Alle Phasen zusammen", "Phase auswählen", "Vorherige Phase", "Nächste Phase"],
    "fr-FR": ["Périodes de déséquilibre", "Périodes observées", "Temps observé", "Dégâts pendant ces périodes", "DPS de la période", "Observation partielle", "Si le début ou la fin n’a pas été observé, seuls le temps et les dégâts observés sont affichés.", "Aucune période de déséquilibre observée.", "Période", "Compétence", "Coups", "Dégâts", "Voir le détail des compétences", "Dégâts infligés par ce personnage pendant le déséquilibre du boss. Le total des dégâts et le DPS restent inchangés.", "Les statistiques de coups par période ne sont pas disponibles pour ce rapport.", "Dégâts de la compétence / vos dégâts pendant cette période", "Compétences du combat entier", "Compétences de cette période", "Part des dégâts de la période", "Total de toutes les périodes", "Choisir une période", "Période précédente", "Période suivante"],
    "es-ES": ["Periodos de tambaleo", "Periodos observados", "Tiempo observado", "Daño en estos periodos", "DPS del periodo", "Observación parcial", "Si no se observó el inicio o el final, solo se muestran el tiempo y el daño observados.", "No se observaron periodos de tambaleo.", "Periodo", "Habilidad", "Golpes", "Daño", "Ver detalles de habilidades", "Daño de este personaje mientras el jefe estaba en tambaleo. El daño total y el DPS no cambian.", "Este registro no incluye estadísticas de golpes por periodo.", "Daño de la habilidad / tu daño durante este periodo", "Habilidades de todo el combate", "Habilidades de este periodo", "Porcentaje del daño del periodo", "Total de todos los periodos", "Seleccionar periodo", "Periodo anterior", "Periodo siguiente"],
    "pt-BR": ["Períodos de desequilíbrio", "Períodos observados", "Tempo observado", "Dano nestes períodos", "DPS do período", "Observação parcial", "Quando o início ou o fim não foi observado, apenas o tempo e o dano observados são exibidos.", "Nenhum período de desequilíbrio foi observado.", "Período", "Habilidade", "Acertos", "Dano", "Ver detalhes das habilidades", "Dano deste personagem enquanto o chefe estava em desequilíbrio. O dano total e o DPS permanecem iguais.", "Este registro não possui estatísticas de acertos por período.", "Dano da habilidade / seu dano neste período", "Habilidades do combate inteiro", "Habilidades deste período", "Parcela do dano do período", "Total de todos os períodos", "Selecionar período", "Período anterior", "Próximo período"],
    vi: ["Khoảng Stagger", "Khoảng đã ghi nhận", "Thời gian ghi nhận", "Sát thương trong các khoảng", "DPS trong khoảng", "Chỉ ghi nhận một phần", "Nếu không ghi nhận được lúc bắt đầu hoặc kết thúc, chỉ hiển thị thời gian và sát thương đã ghi nhận.", "Chưa ghi nhận khoảng Stagger nào.", "Khoảng", "Kỹ năng", "Số lần trúng", "Sát thương", "Xem chi tiết kỹ năng", "Sát thương nhân vật này gây ra khi boss ở trạng thái Stagger. Tổng sát thương và DPS không thay đổi.", "Bản ghi này không có thống kê đòn đánh theo từng khoảng.", "Sát thương kỹ năng / sát thương của bạn trong khoảng này", "Kỹ năng toàn trận", "Kỹ năng trong khoảng này", "Tỷ lệ sát thương trong khoảng", "Tổng tất cả các khoảng", "Chọn khoảng", "Khoảng trước", "Khoảng tiếp theo"],
    "ru-RU": ["Периоды ошеломления", "Зафиксированные периоды", "Время наблюдения", "Урон за эти периоды", "DPS за период", "Частичные данные", "Если начало или конец не зафиксированы, показаны только наблюдавшиеся время и урон.", "Периоды ошеломления не зафиксированы.", "Период", "Умение", "Попадания", "Урон", "Подробности по умениям", "Урон этого персонажа, пока босс был ошеломлён. Общий урон и DPS не меняются.", "В этой записи нет статистики попаданий по периодам.", "Урон умения / ваш урон за этот период", "Умения за весь бой", "Умения за этот период", "Доля урона за период", "Итого за все периоды", "Выбрать период", "Предыдущий период", "Следующий период"],
  };
  const keys = ["title", "count", "time", "damage", "dps", "partial", "partialHelp", "empty", "phase", "skill", "hits", "skillDamage", "expand", "help", "metricsUnavailable", "phaseShare", "allSkills", "phaseSkills", "skillShare", "combined", "selectPhase", "previousPhase", "nextPhase"];
  function labels(locale) { return Object.fromEntries(keys.map((key, i) => [key, (text[locale] || text.en)[i]])); }
  function integer(value, maximum = Number.MAX_SAFE_INTEGER) { return Number.isSafeInteger(value) && value >= 0 && value <= maximum; }
  function validMetrics(stats, skill) {
    return stats == null || typeof stats === "object" && !Array.isArray(stats) &&
      integer(stats.attemptCount, 1000000) && stats.attemptCount >= skill.hitCount &&
      integer(stats.evadeCount, stats.attemptCount - skill.hitCount) &&
      ["criticalHits", "frontAttackHits", "backAttackHits", "perfectHits", "doubleDamageHits", "parryHits"].every(key => integer(stats[key], skill.hitCount)) &&
      ["multiHitCount", "useCount", "periodicHitCount"].every(key => integer(stats[key], 1000000)) &&
      integer(stats.minHit, skill.damage) && integer(stats.maxHit, skill.damage) && stats.maxHit >= stats.minHit &&
      integer(stats.periodicDamage, skill.damage);
  }
  function skillDetail(skill, metadata, phaseDamage) {
    const stats = skill.metrics;
    if (!stats || !validMetrics(stats, skill)) return null;
    return measuredDetail(skill, metadata, phaseDamage);
  }
  function measuredDetail(skill, metadata, phaseDamage) {
    const stats = skill.metrics;
    const rate = value => skill.hitCount > 0 ? value * 100 / skill.hitCount : 0;
    const position = value => stats.frontAttackHits + stats.backAttackHits > 0 ? rate(value) : null;
    return { skillCode: skill.skillCode, rawSkillCode: skill.rawSkillCode, skillName: metadata?.skillName,
      skillLevel: metadata?.skillLevel, specializationFlags: metadata?.specializationFlags || [],
      totalDamage: skill.damage, hitCount: skill.hitCount, attemptCount: stats.attemptCount, evadeCount: stats.evadeCount,
      blockHits: 0, blockRate: 0, multiHitCount: stats.multiHitCount, useCount: stats.useCount,
      periodicDamage: stats.periodicDamage, periodicHitCount: stats.periodicHitCount,
      healingAmount: 0, healingHitCount: 0, drainHealingAmount: 0,
      hitRate: stats.attemptCount > 0 ? skill.hitCount * 100 / stats.attemptCount : 0,
      evadeRate: stats.attemptCount > 0 ? stats.evadeCount * 100 / stats.attemptCount : 0,
      criticalRate: rate(stats.criticalHits), frontAttackRate: position(stats.frontAttackHits), backAttackRate: position(stats.backAttackHits),
      perfectRate: rate(stats.perfectHits), doubleDamageRate: rate(stats.doubleDamageHits), parryRate: rate(stats.parryHits),
      averageDamage: skill.hitCount > 0 ? skill.damage / skill.hitCount : 0, minHit: stats.minHit, maxHit: stats.maxHit,
      damagePercentage: phaseDamage > 0 ? skill.damage * 100 / phaseDamage : 0, averageUseIntervalMilliseconds: null };
  }
  const guardLabels = {
    "ko": [
      "그로기 기여도",
      "누적 그로기",
      "발동 전",
      "일부 감소량은 사용자를 확인할 수 없습니다. 개인 수치는 확인된 감소량만 포함합니다."
    ],
    "zh-TW": [
      "眩暈貢獻率",
      "累計眩暈值",
      "尚未觸發",
      "部分削減量來源不明，個人數值只計入已確認的削減量。"
    ],
    "ja-JP": [
      "グロッキー貢献度",
      "累計グロッキー",
      "発動前",
      "一部の減少量は付与者が不明です。個人値には確認済みの分のみ含まれます。"
    ],
    "th-TH": [
      "สัดส่วน Stagger",
      "Stagger สะสม",
      "ก่อนเกิด",
      "ไม่ทราบแหล่งที่มาของบางส่วน ตัวเลขส่วนบุคคลแสดงเฉพาะส่วนที่ยืนยันได้"
    ],
    "de-DE": [
      "Benommenheitsanteil",
      "Benommenheit gesamt",
      "Noch nicht ausgelöst",
      "Nur eindeutig zugeordnete Beiträge zählen zum persönlichen Wert."
    ],
    "fr-FR": [
      "Part de déséquilibre",
      "Déséquilibre cumulé",
      "Non déclenché",
      "Seules les contributions attribuées avec certitude sont incluses dans le total individuel."
    ],
    "es-ES": [
      "Aporte al tambaleo",
      "Tambaleo acumulado",
      "Sin activar",
      "La cifra individual solo incluye las reducciones de origen confirmado."
    ],
    "pt-BR": [
      "Contrib. de desequilíbrio",
      "Desequilíbrio total",
      "Não ativado",
      "O valor individual inclui apenas reduções de origem confirmada."
    ],
    "ru-RU": [
      "Вклад в ошеломление",
      "Всего ошеломления",
      "Не сработало",
      "В личном результате учтены только подтверждённые значения."
    ],
    "vi": [
      "Tỷ lệ Stagger",
      "Tổng Stagger",
      "Chưa kích hoạt",
      "Chỉ tính phần đóng góp cá nhân đã xác nhận."
    ],
    "en": [
      "Stagger share",
      "Total stagger",
      "Not triggered",
      "Some reductions are unattributed. Personal totals include only confirmed contributions."
    ]
  };
  function soloEncounter(options) {
    const record = options?.record;
    if (!Array.isArray(record?.players) || record.players.length !== 1 ||
        ![0, 1].includes(Number(record.partySize ?? 0)) || record.supportPlayers?.length ||
        !(Number(options.detail?.actorId) > 0) ||
        Number(record.players[0]?.actorId) !== Number(options.detail.actorId)) return false;
    const bossDungeon = String(record.bossKey || "").split(":")[0];
    const key = options.dungeonKey || record.dungeonKey || bossDungeon;
    if (record.soloGuardExcluded || record.unattributedSummonDamage || record.pendingSummonDamage?.length ||
        (record.dungeonKey && record.dungeonKey !== key) ||
        (bossDungeon && bossDungeon !== key)) return false;
    const code = Number(record.mobCode || options.mobCode || 0);
    if (!Number.isInteger(code)) return false;
    const map = Number(record.mapId || 0);
    if (key === "urugugu-fanaticism-solo")
      return (!map || map === 600193) && (!code || code === 2300970 || code === 2300972);
    if (key === "arcanis-normal-solo") return map === 600182 && (code === 2300373 || code === 2300369);
    if (key === "arcanis-hard-solo") return map === 600183 && (code === 2300490 || code === 2300472);
    if (key === "arcanis-normal" || key === "arcanis-hard") return false;
    if (map && map !== 200003) {
      // A single visible row alone does not prove a solo kill.
      const damage = Number(record.players[0]?.totalDamage);
      return Number.isInteger(map) && ((map >= 600000 && map < 700000) || (map >= 60000 && map < 70000)) &&
        code > 0 && code !== 2400032 && code !== 2400035 && key && !/nightmare|dummy|field-boss/.test(key) &&
        record.confirmedKill === true && (!record.replayType || record.replayType === "kill") &&
        (!record.uploaderIdentity?.actorId || Number(record.uploaderIdentity.actorId) === Number(options.detail.actorId)) &&
        Number(record.partySize) === 1 && damage > 0 && damage === Number(record.totalDamage) &&
        (!record.partyTotalDamage || damage === Number(record.partyTotalDamage));
    }
    switch (key) {
      case "global-nightmare-kaisinel-10": return !code || (code >= 2980130 && code <= 2980139);
      case "nightmare-vellum-10": return !code || (code >= 2980330 && code <= 2980339);
      case "nightmare-armael-10": return code >= 2980360 && code <= 2980369;
      case "nightmare-atheron-10": return !code || code === 2980229;
      default: return false;
    }
  }
  function guardModel(guard, durationSeconds, options) {
    if (!guard || !integer(guard.total, 140737488289792) || !guard.total || !integer(guard.amount, guard.total) ||
        !integer(guard.unassigned, guard.total - guard.amount) || !Array.isArray(guard.rounds) || guard.rounds.length > 128) return null;
    let { amount, total, unassigned } = guard, last = 0;
    for (const row of guard.rounds) {
      if (!row || !integer(row.milliseconds, Math.ceil(durationSeconds * 1000)) || row.milliseconds < last ||
          !integer(row.total, total) || !integer(row.amount, Math.min(amount, row.total)) ||
          !integer(row.unassigned, Math.min(unassigned, row.total - row.amount))) return null;
      total -= row.total;
      amount -= row.amount;
      unassigned -= row.unassigned;
      last = row.milliseconds;
    }
    if (amount + unassigned > total) return null;
    // Historical records can have unmatched reductions. Never treat a single
    // visible row in an ordinary dungeon as proof of a solo encounter.
    if (guard.unassigned > 0 && guard.amount + guard.unassigned === guard.total && soloEncounter(options)) {
      return { ...guard, amount: guard.total, unassigned: 0,
        rounds: guard.rounds.map(row => ({ ...row, amount: row.total, unassigned: 0 })) };
    }
    return guard;
  }
  function model(analysis, durationSeconds, totalDamage, options) {
    if (!analysis || analysis.version !== 1 || !Array.isArray(analysis.phases) || analysis.phases.length > 128 ||
        !Number.isFinite(durationSeconds) || durationSeconds <= 0 || durationSeconds > 86400 || !integer(totalDamage)) return null;
    let previousEnd = 0, damage = 0, milliseconds = 0;
    const phases = [];
    for (const phase of analysis.phases) {
      if (!phase || !integer(phase.startMilliseconds) || !integer(phase.endMilliseconds, Math.ceil(durationSeconds * 1000)) ||
          phase.startMilliseconds < previousEnd || phase.endMilliseconds <= phase.startMilliseconds ||
          !integer(phase.damage, totalDamage - damage) || !integer(phase.hitCount, 1000000) ||
          !Array.isArray(phase.skills) || phase.skills.length > 192) return null;
      let skillDamage = 0, hits = 0;
      const identities = new Set();
      for (const skill of phase.skills) {
        if (!skill || !integer(skill.skillCode, 2147483647) || !integer(skill.rawSkillCode, 2147483647) ||
            !(skill.skillCode > 0 || skill.rawSkillCode > 0) || !integer(skill.damage, phase.damage - skillDamage) ||
            !integer(skill.hitCount, phase.hitCount - hits) || !validMetrics(skill.metrics, skill)) return null;
        const key = `${skill.skillCode}:${skill.rawSkillCode}`;
        if (identities.has(key)) return null;
        identities.add(key); skillDamage += skill.damage; hits += skill.hitCount;
      }
      if (skillDamage !== phase.damage || hits !== phase.hitCount) return null;
      const duration = phase.endMilliseconds - phase.startMilliseconds;
      phases.push({ ...phase, duration, dps: phase.damage * 1000 / duration,
        partial: phase.startObserved !== true || phase.endObserved !== true,
        skills: [...phase.skills].sort((a, b) => b.damage - a.damage || b.hitCount - a.hitCount || a.skillCode - b.skillCode) });
      previousEnd = phase.endMilliseconds; damage += phase.damage; milliseconds += duration;
    }
    return { phases, damage, milliseconds, guard: guardModel(analysis.guard, durationSeconds, totalDamage > 0 ? options : null), dps: milliseconds > 0 ? damage * 1000 / milliseconds : null,
      partial: analysis.complete !== true || phases.some(phase => phase.partial) };
  }
  function element(tag, className, content) {
    const node = document.createElement(tag);
    node.className = className;
    if (content != null) node.textContent = content;
    return node;
  }
  function timestamp(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}.${String(milliseconds % 1000).padStart(3, "0")}`;
  }

  function combine(data) {
    const grouped = new Map();
    let hitCount = 0;
    for (const phase of data.phases) {
      hitCount += phase.hitCount;
      for (const skill of phase.skills) {
        const key = skill.skillCode || skill.rawSkillCode;
        const total = grouped.get(key);
        if (!total) {
          grouped.set(key, { ...skill, metrics: skill.metrics ? { ...skill.metrics } : null });
          continue;
        }
        total.damage += skill.damage;
        total.hitCount += skill.hitCount;
        const current = total.metrics, next = skill.metrics;
        if (!current || !next) {
          total.metrics = null;
          continue;
        }
        for (const field of ["attemptCount", "evadeCount", "criticalHits", "frontAttackHits", "backAttackHits",
          "perfectHits", "doubleDamageHits", "parryHits", "multiHitCount", "useCount", "periodicHitCount", "periodicDamage"])
          current[field] += next[field];
        current.maxHit = Math.max(current.maxHit, next.maxHit);
        if (next.minHit && (!current.minHit || current.minHit > next.minHit)) current.minHit = next.minHit;
      }
    }
    return { duration: data.milliseconds, damage: data.damage, hitCount, dps: data.dps, partial: data.partial,
      skills: [...grouped.values()].sort((a, b) => b.damage - a.damage || b.hitCount - a.hitCount || a.skillCode - b.skillCode) };
  }
  const captions = {
    ko: ["합산", "구간 비교", "부분 관측", "발동 전 기여도", "구간 피해", "합산 피해", "합산 DPS", "합산 타수", "전투 시각", "전체 그로기 기여도", "구간 비율"],
    en: ["All", "Compare", "Partial", "Pre-stagger share", "Window damage", "Total damage", "Combined DPS", "Total hits", "Combat time", "Overall stagger share", "Share"],
    "zh-TW": ["合計", "比較時段", "部分觀測", "觸發前貢獻率", "時段傷害", "總傷害", "合計 DPS", "總命中次數", "戰鬥時間", "整體眩暈貢獻率", "時段占比"],
    "ja-JP": ["合計", "区間比較", "一部観測", "発動前の貢献度", "区間ダメージ", "合計ダメージ", "合計 DPS", "合計ヒット数", "戦闘時刻", "全体のグロッキー貢献度", "区間割合"],
    "th-TH": ["รวม", "เปรียบเทียบช่วง", "บางส่วน", "สัดส่วนก่อนเกิด", "ดาเมจในช่วง", "ดาเมจรวม", "DPS รวม", "จำนวนครั้งรวม", "เวลาต่อสู้", "สัดส่วน Stagger รวม", "สัดส่วน"],
    "de-DE": ["Gesamt", "Vergleichen", "Teilweise", "Anteil vor Beginn", "Phasenschaden", "Gesamtschaden", "Gesamt-DPS", "Treffer gesamt", "Kampfzeit", "Benommenheitsanteil gesamt", "Anteil"],
    "fr-FR": ["Total", "Comparer", "Partiel", "Part avant effet", "Dégâts de la période", "Dégâts cumulés", "DPS cumulé", "Coups cumulés", "Temps de combat", "Part de déséquilibre totale", "Part"],
    "es-ES": ["Total", "Comparar", "Parcial", "Aporte previo", "Daño del periodo", "Daño total", "DPS total", "Golpes totales", "Tiempo de combate", "Aporte al tambaleo total", "Porcentaje"],
    "pt-BR": ["Total", "Comparar", "Parcial", "Contribuição prévia", "Dano do período", "Dano total", "DPS total", "Total de acertos", "Tempo de combate", "Contrib. total de desequilíbrio", "Parcela"],
    "ru-RU": ["Итого", "Сравнить", "Частично", "Вклад до начала", "Урон за период", "Общий урон", "Общий DPS", "Всего попаданий", "Время боя", "Общий вклад в ошеломление", "Доля"],
    vi: ["Tổng", "So sánh", "Một phần", "Đóng góp trước đó", "Sát thương trong khoảng", "Tổng sát thương", "DPS tổng", "Tổng số đòn", "Thời gian chiến đấu", "Tổng tỷ lệ Stagger", "Tỷ lệ"]
  };
  function button(className, title, action) {
    const node = element("button", className, title);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }
  function showDialog(host, label, content) {
    const dialog = element("dialog", "groggy-dialog");
    dialog.setAttribute("aria-label", label);
    const close = button("groggy-close", "×", () => dialog.close());
    close.setAttribute("aria-label", document.getElementById("detail-close")?.ariaLabel || "Escape");
    const heading = element("div", "groggy-dialog-title");
    heading.append(element("strong", "", label), close);
    dialog.append(heading, content);
    dialog.addEventListener("keydown", event => event.stopPropagation());
    dialog.addEventListener("click", event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)
        dialog.close();
    });
    dialog.addEventListener("close", () => dialog.remove(), { once: true });
    host.append(dialog);
    dialog.showModal();
    dialog.querySelector("[aria-pressed=true]")?.focus();
  }


  const shortHeadings = {
    ko: ["사용", "타수", "치명타", "후방", "완벽", "강타"],
    en: ["Uses", "Hits", "Crit", "Back", "Perfect", "Double"],
    "zh-TW": ["使用", "命中", "暴擊", "後方", "完美", "強擊"],
    "ja-JP": ["使用", "ヒット", "クリティカル", "後方", "完璧", "強打"],
    "th-TH": ["ใช้", "ฮิต", "คริติคอล", "ด้านหลัง", "สมบูรณ์", "โจมตีหนัก"],
    "de-DE": ["Einsätze", "Treffer", "Krit.", "Hinten", "Perfekt", "Wucht"],
    "fr-FR": ["Util.", "Coups", "Crit.", "Dos", "Parfait", "Puissant"],
    "es-ES": ["Usos", "Golpes", "Crít.", "Espalda", "Perfor.", "Golpe"],
    "pt-BR": ["Usos", "Acertos", "Crít.", "Costas", "Perfeito", "Potente"],
    "ru-RU": ["Прим.", "Удары", "Крит.", "Сзади", "Соверш.", "Мощн."],
    vi: ["Dùng", "Đòn", "Chí mạng", "Sau", "Hoàn hảo", "Đòn mạnh"]
  };
  function buildSkills(phase, options, view, t, shareLabel, phaseName, number) {
    const { label, metricVisible } = options;
    const korean = options.locale === "ko";
    const [uses, hits, critical, back, perfect, double] = shortHeadings[options.locale] || shortHeadings.en;
    const columns = [
      ["uses", uses, "useCount", label("useCount")],
      ["hits", hits, "hitCount", t.hits],
      ["critical", critical, "criticalRate", label("critical")],
      ["back", back, "backAttackRate", label("back")],
      ["perfect", perfect, "perfectRate", label("perfect")],
      ["double", double, "doubleDamageRate", label("doubleDamage")],
      ["damage", korean ? "피해량" : t.skillDamage, "damage"],
      ["share", korean && view.phase < 0 ? "합산 비율" : shareLabel, "share"]
    ].filter(([key]) => ["uses", "damage", "share"].includes(key) || metricVisible(key));
    const rows = element("div", "groggy-skills");
    const head = element("div", "groggy-skill-heading");
    const scroll = element("div", "groggy-scroll");
    const count = element("strong", "groggy-skill-count", `${phaseName(view.phase)} ${t.skill} `);
    count.append(element("b", "", number.format(phase.skills.length)));
    head.append(count);
    const title = (key, name) => name + (view.sort === key ? view.desc ? " ↓" : " ↑" : "");
    if (!columns.some(([key]) => key === view.sort)) {
      view.sort = "damage";
      view.desc = true;
    }
    for (const [key, name, , tooltip] of columns) {
      const order = button(`groggy-cell groggy-${key}`, "", () => {
        view.desc = view.sort !== key || !view.desc;
        view.sort = key;
        sort();
      });
      order.title = key === "share" ? t.phaseShare : tooltip || name;
      order.dataset.order = key;
      head.append(order);
    }
    let expanded;
    const skills = options.detail.skills || [];
    const entries = phase.skills.map(skill => {
      const metadata = skills.find(row => Number(row.skillCode) === skill.skillCode && Number(row.rawSkillCode) === skill.rawSkillCode) ||
        skills.find(row => skill.skillCode && Number(row.skillCode) === skill.skillCode) || { ...skill, skillName: t.skill };
      const detail = skill.metrics ? measuredDetail(skill, metadata, phase.damage) : null;
      const row = detail ? options.skillRow(detail) : element("article", "groggy-legacy-skill");
      row.classList.add("groggy-row");
      const more = row.querySelector(".detail-skill-chips") || element("p", "groggy-help", t.metricsUnavailable);
      const summary = button("groggy-row-toggle", "", () => {
        if (expanded && expanded !== summary) {
          expanded.setAttribute("aria-expanded", "false");
          expanded.nextElementSibling.hidden = true;
        }
        more.hidden = !more.hidden;
        summary.setAttribute("aria-expanded", String(!more.hidden));
        expanded = more.hidden ? null : summary;
      });
      summary.setAttribute("aria-expanded", "false");
      more.hidden = true;
      const identity = element("span", "groggy-identity");
      if (detail) {
        identity.append(row.querySelector(".detail-skill-icon"), row.querySelector(".detail-skill-title"));
      } else {
        const icon = element("span", "detail-skill-icon");
        options.icon?.(icon, metadata, 28);
        identity.append(icon, element("strong", "detail-skill-name", options.skillName?.(metadata) || metadata.skillName || t.skill));
        more.append(element("span", "", ` ${t.hits} ${number.format(skill.hitCount)}`));
      }
      summary.append(identity);
      const share = phase.damage ? skill.damage * 100 / phase.damage : 0;
      const values = { ...detail, hitCount: skill.hitCount, damage: skill.damage, share };
      for (const [key, name, field] of columns) {
        const cell = element("span", `groggy-cell groggy-${key}`);
        const value = values[field];
        if (key === "share") {
          cell.title = t.phaseShare;
          const track = row.querySelector(".detail-skill-track") || element("span", "detail-skill-track");
          if (!track.firstChild) {
            const bar = element("span", "detail-skill-bar");
            bar.style.width = `${share}%`;
            track.append(bar);
          }
          const percent = row.querySelector(".detail-skill-share") || element("strong", "detail-skill-share", options.formatPercent(share, 1));
          track.title = percent.title = t.phaseShare;
          cell.append(track, percent);
        } else if (key === "damage") {
          cell.append(row.querySelector(".detail-skill-damage") || element("strong", "detail-skill-damage", number.format(skill.damage)));
        } else {
          cell.textContent = key === "uses" || key === "hits"
            ? value == null || key === "uses" && !value ? "—" : number.format(value)
            : more.querySelector(`[data-detail-metric="${key}"] b`)?.textContent || "—";
          if (cell.textContent === "—") values[field] = null;
          cell.title = `${name} ${cell.textContent}`;
        }
        summary.append(cell);
      }
      summary.append(element("span", "groggy-chevron"));
      row.replaceChildren(summary, more);
      return { row, values };
    });
    function sort() {
      for (const [key, name] of columns) {
        const order = head.querySelector(`[data-order="${key}"]`);
        order.textContent = title(key, name);
        order.setAttribute("aria-pressed", String(view.sort === key));
      }
      const field = columns.find(([key]) => key === view.sort)[2];
      const sorted = [...entries].sort((a, b) => {
        const left = a.values[field], right = b.values[field];
        if (left == null || right == null) return Number(left == null) - Number(right == null);
        return view.desc ? right - left : left - right;
      });
      rows.replaceChildren(...sorted.map(entry => entry.row));
      scroll.scrollTop = 0;
    }
    sort();
    scroll.append(head, rows);
    if (!entries.length) scroll.append(element("p", "groggy-empty", `${t.skill} 0`));
    return scroll;
  }


  const views = new WeakMap();
  function sync(options) {
    const host = document.getElementById("detail-groggy");
    const tabs = document.getElementById("detail-scope-tabs");
    const full = document.getElementById("detail-skill-rows");
    const heading = full?.parentElement.querySelector(".detail-ledger-header");
    if (!host || !tabs || !full || !heading) return;
    host.querySelector("dialog[open]")?.close();
    host.replaceChildren();
    tabs.replaceChildren();
    const data = options.unavailable ? null : model(options.detail?.groggyAnalysis, Number(options.record?.durationSeconds), Number(options.detail?.totalDamage), options);
    host.hidden = true;
    tabs.hidden = !data;
    full.hidden = heading.hidden = false;
    if (!data) {
      views.delete(host);
      full.removeAttribute("role");
      full.removeAttribute("aria-labelledby");
      return;
    }
    const { phases, guard } = data;
    let view = views.get(host);
    if (!view || view.record !== options.record) {
      view = { record: options.record, scope: "full", phase: 0, fullOffset: 0, sort: "damage", desc: true };
      views.set(host, view);
    }
    if (view.actorId !== options.detail.actorId) {
      view.actorId = options.detail.actorId;
      view.fullOffset = 0;
      if (view.phase >= 0) view.phase = Math.max(0, phases.findIndex(phase => phase.startMilliseconds === view.start));
    }
    if (phases.length < 2 || view.phase >= phases.length) view.phase = 0;
    const locale = options.locale || "en";
    const t = labels(locale);
    const [all, compare, partial, before, damage, totalDamage, totalDps, hits, time, overall, share] = captions[locale] || captions.en;
    const [contribution, cumulative, pending, unassigned] = guardLabels[locale] || guardLabels.en;
    const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    const seconds = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
    const rate = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });
    const duration = phase => seconds.format(phase.duration / 1000) + (locale === "ko" ? "초" : " s");
    const phaseName = index => index < 0 ? all : locale === "ko" ? `${index + 1}구간`
      : ["ja-JP", "zh-TW"].includes(locale) ? `第${index + 1}${t.phase}` : `${t.phase} ${index + 1}`;
    const span = (phase, index) => index < 0 ? t.combined : `${timestamp(phase.startMilliseconds)} – ${timestamp(phase.endMilliseconds)}`;
    const round = phase => guard?.rounds.find(row => row.milliseconds === phase.startMilliseconds);
    const percent = row => !row?.total || (!row.amount && row.unassigned) ? "—" : rate.format(row.amount / row.total);
    const fraction = row => `${!row.amount && row.unassigned ? "—" : number.format(row.amount)} / ${number.format(row.total)}`;
    let combined;
    const sum = () => combined ??= combine(data);
    const scope = element("div", "groggy-scope");
    scope.setAttribute("role", "tablist");
    const allTab = button("detail-scope-tab", t.allSkills, () => showScope("full"));
    const groggyTab = button("detail-scope-tab", t.title, () => showScope("groggy"));
    groggyTab.append(element("b", "", phases.length));
    allTab.id = "detail-scope-all";
    groggyTab.id = "detail-scope-groggy";
    for (const [tab, panel] of [[allTab, full], [groggyTab, host]]) {
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tab.id);
      scope.append(tab);
    }
    const navigation = element("div", "groggy-navigation");
    tabs.append(scope, navigation);
    let populated = false;
    function showScope(name, save = true) {
      if (save && view.scope === "full") view.fullOffset = full.scrollTop;
      view.scope = name;
      const active = name === "groggy";
      full.hidden = heading.hidden = active;
      host.hidden = !active;
      navigation.hidden = !active || !phases.length;
      for (const [tab, selected] of [[allTab, !active], [groggyTab, active]]) {
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
      }
      if (active && !populated) {
        populate();
        populated = true;
      }
      if (active && save && matchMedia("(max-width: 640px)").matches) {
        const first = host.querySelector(".groggy-row");
        if (first && first.getBoundingClientRect().bottom > innerHeight)
          tabs.scrollIntoView({ block: "start", behavior: "instant" });
      }
      if (!active) full.scrollTop = view.fullOffset;
    }
    scope.onkeydown = event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const target = event.key === "Home" || event.key !== "End" && view.scope === "groggy" ? allTab : groggyTab;
      target.click();
      target.focus();
    };
    function select(index, focus) {
      if (index < -1 || index >= phases.length || phases.length < 2) return;
      if (view.phase !== index) {
        view.phase = index;
        populate();
      }
      const target = navigation.querySelector(focus);
      if (target?.offsetWidth && !target.disabled) target.focus({ preventScroll: true });
      else [...navigation.querySelectorAll(".groggy-picker")].find(item => item.offsetWidth)?.focus({ preventScroll: true });
    }
    function flag(node) {
      const badge = element("span", "groggy-partial", partial);
      badge.title = t.partialHelp;
      node.append(badge);
    }
    function showComparison() {
      const content = element("div", "groggy-compare");
      const header = element("div", "groggy-compare-head");
      for (const label of [t.phase, time, t.time, t.skillDamage, "DPS", before]) header.append(element("span", "", label));
      content.append(header);
      function choice(phase, index) {
        const row = button("groggy-choice", "", () => {
          row.closest("dialog").close();
          select(index, ".groggy-phase-button[aria-pressed=true]");
        });
        row.dataset.phase = index;
        row.setAttribute("aria-pressed", String(index === view.phase));
        const clock = element("span", "", span(phase, index));
        if (phase.partial) flag(clock);
        row.append(element("b", "", phaseName(index)), clock, element("span", "", duration(phase)),
          element("span", "", number.format(phase.damage)), element("strong", "", number.format(phase.dps)),
          element("span", "", index < 0 ? "—" : percent(round(phase))));
        content.append(row);
      }
      choice(sum(), -1);
      phases.forEach(choice);
      if (data.partial) content.append(element("p", "groggy-help", t.partialHelp));
      showDialog(host, compare, content);
    }
    function showGuard() {
      const content = element("div", "groggy-breakdown");
      const line = (name, stamp, row, cls) => {
        const item = element("div", cls);
        item.append(element("b", "", name), element("span", "", stamp), element("span", "", fraction(row)), element("strong", "", percent(row)));
        content.append(item);
      };
      line(cumulative, "", guard, "groggy-guard-total");
      guard.rounds.forEach((row, i) => {
        const index = phases.findIndex(phase => phase.startMilliseconds === row.milliseconds);
        line(index < 0 ? "#" + (i + 1) : phaseName(index), timestamp(row.milliseconds), row, "groggy-guard-round");
      });
      if (!guard.rounds.length) content.append(element("p", "groggy-help", pending));
      if (guard.unassigned > 0) content.append(element("p", "groggy-help", unassigned));
      showDialog(host, contribution, content);
    }

    function buildNavigation(phase) {
      navigation.replaceChildren();
      const many = phases.length > 5;
      navigation.classList.toggle("many", many);
      if (phases.length > 1) {
        if (!many) {
          const quick = element("div", "groggy-quick");
          for (let i = -1; i < phases.length; i++) {
            const tab = button("groggy-phase-button", phaseName(i), () => select(i, ".groggy-phase-button[aria-pressed=true]"));
            if (i >= 0 && !["ko", "zh-TW", "ja-JP"].includes(locale)) {
              tab.title = phaseName(i);
              tab.setAttribute("aria-label", tab.title);
              tab.textContent = String(i + 1);
            }
            tab.dataset.phase = i;
            tab.setAttribute("aria-pressed", String(i === view.phase));
            quick.append(tab);
          }
          quick.onkeydown = event => {
            if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
            event.preventDefault();
            select(event.key === "Home" ? -1 : event.key === "End" ? phases.length - 1 :
              view.phase + (event.key === "ArrowLeft" ? -1 : 1), ".groggy-phase-button[aria-pressed=true]");
          };
          const open = button("groggy-picker", compare, showComparison);
          open.setAttribute("aria-haspopup", "dialog");
          quick.append(open);
          navigation.append(quick);
        }
        const pager = element("div", "groggy-pager");
        const prev = button("groggy-previous", "‹", () => select(view.phase - 1, ".groggy-previous"));
        const next = button("groggy-next", "›", () => select(view.phase + 1, ".groggy-next"));
        prev.disabled = view.phase <= 0;
        next.disabled = view.phase === phases.length - 1;
        prev.setAttribute("aria-label", t.previousPhase);
        next.setAttribute("aria-label", t.nextPhase);
        const pick = button("groggy-picker", `${phaseName(view.phase)} / ${phases.length}`, showComparison);
        pick.setAttribute("aria-haspopup", "dialog");
        pick.title = compare;
        pager.append(prev, pick, next);
        navigation.append(pager);
      }
      const clock = element("div", "groggy-clock");
      if (phase.partial || phases.length === 1 && data.partial) flag(clock);
      clock.append(element("strong", "groggy-time", span(phase, view.phase)), element("span", "groggy-duration", duration(phase)));
      navigation.append(clock);
    }
    function populate() {
      host.replaceChildren();
      host.dataset.phase = view.phase;
      const summary = element("div", "groggy-summary");
      const metric = (name, value, cls) => {
        const item = element("div", cls);
        item.append(element("span", "", name), element("strong", "", value));
        summary.append(item);
      };
      const aggregate = view.phase === -1;
      const phase = aggregate ? sum() : phases[view.phase];
      view.start = phase?.startMilliseconds;
      if (phase) {
        buildNavigation(phase);
        metric(aggregate ? totalDamage : damage, number.format(phase.damage), "groggy-amount");
        metric(aggregate ? totalDps : t.dps, number.format(phase.dps), "groggy-dps");
      }
      if (guard) {
        const info = button("groggy-guard", "", showGuard);
        info.setAttribute("aria-haspopup", "dialog");
        info.title = guard.unassigned ? unassigned : contribution;
        info.append(element("span", "", overall), element("strong", "", percent(guard)), element("span", "groggy-fraction", fraction(guard)));
        summary.append(info);
        if (phase && !aggregate) metric(before, percent(round(phase)), "groggy-before");
      }
      if (aggregate) metric(hits, number.format(phase.hitCount), "groggy-before");
      if (summary.childElementCount) host.append(summary);
      if (phase) host.append(buildSkills(phase, options, view, t, share, phaseName, number));
      else host.append(element("p", "groggy-empty", data.partial ? `${t.empty} ${t.partialHelp}` : t.empty));
    }
    showScope(view.scope, false);
  }
  globalThis.NotMeterGroggyAnalysis = Object.freeze({ model, labels, sync, skillDetail, combine });
})();
