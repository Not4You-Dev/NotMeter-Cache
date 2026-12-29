(() => {
  "use strict";

  const locales = ["ko", "en", "zh-TW", "th-TH", "ja-JP", "de-DE", "fr-FR", "es-ES", "pt-BR", "ru-RU", "vi"];
  const text = {
    bossHp: ["보스 HP","Boss HP","首領 HP","HP บอส","ボスHP","Boss-HP","PV du boss","PS del jefe","HP do chefe","HP босса","HP của boss"],
    timelineUnavailable: ["시간별 DPS를 불러오지 못했습니다.","Couldn’t load the DPS timeline.","無法載入 DPS 走勢。","โหลดกราฟ DPS ไม่สำเร็จ","DPS推移を読み込めませんでした。","DPS-Verlauf konnte nicht geladen werden.","Impossible de charger l’évolution du DPS.","No se pudo cargar el gráfico de DPS.","Não foi possível carregar o gráfico de DPS.","Не удалось загрузить график DPS.","Không tải được biểu đồ DPS."],
    analysis: ["DPS 분석","DPS analysis","DPS 分析","วิเคราะห์ DPS","DPS分析","DPS-Analyse","Analyse DPS","Análisis DPS","Análise de DPS","Анализ DPS","Phân tích DPS"],
    timeline: ["시간별 DPS","DPS over time","DPS 走勢","DPS ตามเวลา","DPS推移","DPS-Verlauf","Évolution du DPS","DPS en el tiempo","DPS por tempo","Динамика DPS","DPS theo thời gian"],
    average: ["누적 평균","Cumulative avg.","累積平均","เฉลี่ยสะสม","累積平均","Gesamtmittel","Moyenne cumulée","Media acumulada","Média acumulada","С начала боя","TB tích lũy"],
    drag: ["드래그로 구간 선택","Drag to select a range","拖曳選取區間","ลากเพื่อเลือกช่วงเวลา","ドラッグで範囲選択","Zeitraum durch Ziehen wählen","Glisser pour choisir la période","Arrastra para elegir un tramo","Arraste para escolher o intervalo","Выделите интервал мышью","Kéo để chọn khoảng thời gian"],
    full: ["전체 전투","Full fight","整場戰鬥","ทั้งการต่อสู้","戦闘全体","Ganzer Kampf","Tout le combat","Todo el combate","Combate inteiro","Весь бой","Cả trận"],
    pin: ["시점 고정","Pin time","固定時間點","ตรึงเวลา","時点を固定","Fixieren","Épingler","Fijar","Fixar","Закрепить","Ghim mốc"],
    unpin: ["고정 해제","Unpin","取消固定","เลิกตรึง","固定解除","Lösen","Détacher","Soltar","Desafixar","Открепить","Bỏ ghim"],
    totalDps: ["전체 DPS","Total DPS","總 DPS","DPS รวม","合計DPS","Gesamt-DPS","DPS total","DPS total","DPS total","Общий DPS","Tổng DPS"],
    selectedDps: ["선택 DPS","Selected DPS","所選 DPS","DPS ที่เลือก","選択中のDPS","DPS-Auswahl","DPS sélectionné","DPS elegido","DPS selecionado","DPS выбора","DPS đã chọn"],
    showAll: ["전체 표시","Show all","全部顯示","แสดงทั้งหมด","すべて表示","Alle anzeigen","Tout afficher","Mostrar todo","Mostrar tudo","Показать всех","Hiện tất cả"],
    onlySelected: ["선택한 캐릭터만","Selected only","僅顯示所選角色","เฉพาะที่เลือก","選択中のみ","Nur Auswahl","Sélection seule","Solo selección","Só selecionado","Только игрок","Chỉ người đã chọn"],
    participants: ["참여자 비교","Participants","參與者比較","เปรียบเทียบผู้เข้าร่วม","参加者比較","Teilnehmervergleich","Participants","Participantes","Participantes","Участники","So sánh người chơi"],
    participantTotal: ["참여자 전체","All participants","所有參與者","ผู้เข้าร่วมทั้งหมด","参加者全員","Alle Teilnehmer","Tous les participants","Todos los participantes","Todos os participantes","Все участники","Tất cả người chơi"],
    character: ["캐릭터","Character","角色","ตัวละคร","キャラクター","Charakter","Personnage","Personaje","Personagem","Персонаж","Nhân vật"],
    share: ["기여도","Share","貢獻度","สัดส่วน","貢献度","Anteil","Part","Aporte","Parcela","Вклад","Đóng góp"],
    damage: ["피해량","Damage","傷害量","ความเสียหาย","ダメージ","Schaden","Dégâts","Daño","Dano","Урон","Sát thương"],
    skillStats: ["스킬별 기록","Skill breakdown","技能明細","สถิติสกิล","スキル別記録","Fertigkeiten","Par compétence","Por habilidad","Por habilidade","По умениям","Theo kỹ năng"],
    openDetail: ["전투 상세 보기","Combat details","查看戰鬥詳情","ดูรายละเอียดการต่อสู้","戦闘詳細を表示","Kampfdetails","Détails du combat","Detalles del combate","Detalhes do combate","Детали боя","Chi tiết trận"],
    uses: ["사용","Casts","施放","ใช้","使用","Einsätze","Usages","Usos","Usos","Прим.","Dùng"],
    hits: ["타수","Hits","命中","โดน","ヒット","Treffer","Coups","Golpes","Acertos","Попад.","Trúng"],
    ratio: ["비율","Share","占比","สัดส่วน","割合","Anteil","Part","Parte","Parcela","Доля","Tỉ lệ"],
    allSkills: ["전체 스킬","All skills","全部技能","ทุกสกิล","全スキル","Alle Fertigkeiten","Toutes les compétences","Todas las habilidades","Todas as habilidades","Все умения","Mọi kỹ năng"],
    castsPerMinute: ["분당 사용 횟수","Casts per minute","每分鐘施放次數","จำนวนครั้งที่ใช้สกิลต่อนาที","1分あたりの使用回数","Einsätze pro Minute","Utilisations par minute","Usos por minuto","Usos por minuto","Применений в минуту","Số lần dùng mỗi phút"],
    hitsPerMinute: ["분당 타수","Hits per minute","每分鐘命中次數","จำนวนครั้งที่โจมตีโดนต่อนาที","1分あたりのヒット数","Treffer pro Minute","Coups par minute","Golpes por minuto","Acertos por minuto","Попаданий в минуту","Số lần trúng mỗi phút"],
    noTimeline: ["이 기록에는 시간별 피해량이 없어 전체 전투 통계만 표시됩니다.","This record has no damage timeline. Only full-fight stats are available.","此紀錄未儲存各時段傷害，僅顯示整場戰鬥統計。","บันทึกนี้ไม่มีข้อมูลความเสียหายตามเวลา จึงแสดงเฉพาะสถิติทั้งการต่อสู้","時間ごとのダメージ記録がないため、戦闘全体の統計のみ表示します。","Für diesen Kampf fehlen zeitliche Schadensdaten. Nur Gesamtwerte sind verfügbar.","Ce combat ne contient pas de relevé des dégâts dans le temps. Seuls les totaux sont disponibles.","Este registro no incluye el daño a lo largo del tiempo. Solo se muestran los datos del combate completo.","Este registro não inclui a evolução do dano. Apenas as estatísticas do combate inteiro estão disponíveis.","Урон по времени не записан. Доступна только статистика за весь бой.","Bản ghi này thiếu dữ liệu sát thương theo thời gian. Chỉ hiển thị thống kê cả trận."],
    loading: ["전투 기록을 불러오는 중…","Loading combat data…","正在載入戰鬥紀錄…","กำลังโหลดบันทึกการต่อสู้…","戦闘記録を読み込み中…","Lade Kampfdaten…","Chargement du combat…","Cargando el combate…","Carregando combate…","Загрузка данных боя…","Đang tải dữ liệu trận…"],
    noData: ["표시할 전투 기록이 없습니다.","No combat data available.","沒有可顯示的戰鬥紀錄。","ไม่มีข้อมูลการต่อสู้ที่จะแสดง","表示できる戦闘記録がありません。","Keine Kampfdaten verfügbar.","Aucune donnée de combat.","No hay datos de combate.","Sem dados de combate.","Нет данных о бое.","Không có dữ liệu trận đấu."],
    timePoint: ["DPS 확인 시점","DPS timestamp","DPS 時間點","เวลาที่ดู DPS","DPSの確認時点","DPS-Zeitpunkt","Instant du DPS","Momento del DPS","Instante do DPS","Момент DPS","Mốc thời gian DPS"],
    recent: ["최근 {0}초","Last {0}s","最近 {0} 秒","ล่าสุด {0} วิ","直近{0}秒","Letzte {0} s","Dernières {0} s","Últimos {0} s","Últimos {0} s","За {0} с","{0} giây qua"],
    people: ["{0}명","{0} players","{0} 人","{0} คน","{0}人","{0} Spieler","{0} joueurs","{0} jugadores","{0} jogadores","{0} чел.","{0} người"],
    seconds: ["{0}초","{0}s","{0} 秒","{0} วิ","{0}秒","{0} s","{0} s","{0} s","{0} s","{0} с","{0} giây"],
    toggleGraph: ["{0} 그래프 표시 전환","Toggle graph for {0}","切換 {0} 的圖表","เปิดหรือปิดกราฟของ {0}","{0}のグラフ表示を切り替え","Kurve für {0} umschalten","Afficher ou masquer la courbe de {0}","Mostrar u ocultar la curva de {0}","Mostrar ou ocultar a curva de {0}","Показать или скрыть график {0}","Hiện hoặc ẩn biểu đồ của {0}"],
    nextMembers: ["다음 {0}명","Next {0}","下 {0} 人","ถัดไป {0} คน","次の{0}人","Nächste {0}","{0} suivants","Siguientes {0}","Próximos {0}","Ещё {0}","{0} người sau"],
    previousMembers: ["이전 {0}명","Previous {0}","上 {0} 人","ก่อนหน้า {0} คน","前の{0}人","Vorige {0}","{0} précédents","{0} anteriores","{0} anteriores","Назад на {0}","{0} người trước"],
    skill: ["스킬","Skill","技能","สกิล","スキル","Fähigkeit","Compétence","Habilidad","Habilidade","Умение","Kỹ năng"],
    groggy: ["그로기","Stagger","眩暈","Stagger","グロッキー","Benommenheit","Déséquilibre","Tambaleo","Desequilíbrio","Ошеломление","Stagger"],
    detail: ["전투 상세","Combat details","戰鬥詳情","รายละเอียดการต่อสู้","戦闘詳細","Kampfdetails","Détails du combat","Detalles del combate","Detalhes do combate","Детали боя","Chi tiết trận"],
  };

  function labels(locale) {
    const index = locales.indexOf(locale === "th" ? "th-TH" : locale);
    return Object.fromEntries(Object.entries(text).map(([key, row]) => [key, row[index] || row[1]]));
  }

  const palette = ["#f2c57c", "#65d6c4", "#87b6f3", "#c79dec", "#f1948f", "#97cf79", "#e99dbc", "#8fd7ed", "#e1db80", "#a399f8"];
  const integer = n => Number.isSafeInteger(n) && n >= 0;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
  const rateFormat = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const number = n => Number.isFinite(n) ? numberFormat.format(n) : "—";
  const rate = n => Number.isFinite(n) ? rateFormat.format(n) : "—";
  const percent = (n, total) => n != null && total > 0 ? rate(n * 100 / total) + "%" : "—";
  const clock = t => [Math.floor(t / 60), t % 60].map(v => String(v).padStart(2, "0")).join(":");
  const format = (pattern, value) => pattern.replace("{0}", () => String(value));

  function stats(damage, uses, hits, seconds) {
    return {
      damage, uses, hits,
      dps: seconds > 0 ? damage / seconds : null,
      cpm: seconds > 0 && uses != null ? uses * 60 / seconds : null,
      hpm: seconds > 0 && hits != null ? hits * 60 / seconds : null,
    };
  }

  function combine(items, seconds, damage) {
    const count = key => items.length && items.every(item => item?.[key] != null)
      ? items.reduce((n, item) => n + item[key], 0) : null;
    return stats(damage, count("uses"), count("hits"), seconds);
  }

  function createModel({ record, timeline, bossHp, selectedIndex, shouldDisplaySkill = () => true }) {
    const duration = Number(record.durationSeconds);
    const length = duration > 0 && duration <= 86400 ? Math.ceil(duration) : 0;
    const positions = record.players.map((_, i) => i);
    if (positions.length > 10) {
      positions.sort((a, b) => record.players[b].totalDamage - record.players[a].totalDamage);
      if (positions.indexOf(selectedIndex) >= 10) positions[9] = selectedIndex;
      positions.length = 10;
    }
    const members = positions.map((sourceIndex, index) => {
      const player = record.players[sourceIndex];
      const rows = [];
      let prefix = null, invalid = false;
      const skills = Array.isArray(player.skills) ? player.skills : [];
      skills.forEach((skill, i) => {
        if (!skill || !shouldDisplaySkill(skill) ||
            !(skill.totalDamage > 0 || skill.hitCount > 0 || skill.useCount > 0 || skill.attemptCount > 0)) return;
        const points = timeline?.[sourceIndex]?.[i];
        const full = stats(skill.totalDamage || 0, skill.useCount ?? 0, skill.hitCount ?? 0, duration);
        const row = { skill, full };
        rows.push(row);
        if (!length || !Array.isArray(points) || !points.length) return;
        prefix ??= new Float64Array(length + 1);
        let last = -1, damage = 0, uses = 0, hits = 0;
        for (const point of points) {
          if (!Array.isArray(point) || point.length !== 5 || !point.every(integer) ||
              point[0] <= last || point[0] > length || point[4] > point[1]) {
            invalid = true;
            return;
          }
          last = point[0];
          damage += point[1];
          uses += point[2];
          hits += point[3];
          prefix[Math.min(length, last + 1)] += point[4];
        }
        if (damage === full.damage) {
          row.points = points;
          row.validUses = uses === full.uses;
          row.validHits = hits === full.hits;
        }
      });
      if (prefix) {
        for (let i = 1; i <= length; ++i) prefix[i] += prefix[i - 1];
        if (invalid || !integer(player.totalDamage) || prefix[length] !== player.totalDamage) prefix = null;
      }
      const color = bossHp && index === 4 ? "#b0cc7c" : bossHp && index === 5 ? "#f39f5d" : palette[index % palette.length];
      return { player, index, sourceIndex, rows, prefix, color };
    });

    function curve(member, average) {
      if (!member.prefix) return null;
      const values = new Float64Array(length + 1);
      for (let i = 1; i <= length; i++) {
        const start = average ? 0 : Math.max(0, i - 10);
        values[i] = (member.prefix[i] - member.prefix[start]) / (Math.min(i, duration) - start);
      }
      return values;
    }

    function range(start, end) {
      const full = start === 0 && end === length;
      const seconds = full ? duration : Math.min(end, duration) - start;
      const results = members.map(member => {
        const { player, rows, prefix } = member;
        const available = full || Boolean(prefix);
        const details = rows.map(row => {
          if (full) return { skill: row.skill, value: row.full };
          if (!available || !row.points) return { skill: row.skill, value: null };
          let damage = 0, uses = 0, hits = 0;
          for (const [t, d, u, h] of row.points) {
            if (t < start) continue;
            if (t >= end && end !== length) break;
            damage += d;
            uses += u;
            hits += h;
          }
          return { skill: row.skill, value: stats(damage, row.validUses ? uses : null, row.validHits ? hits : null, seconds) };
        });
        const damage = full ? player.totalDamage : available ? prefix[end] - prefix[start] : null;
        const value = !integer(damage) ? null : !details.length && !damage ? stats(0, 0, 0, seconds) :
          combine(details.map(d => d.value), seconds, damage);
        return { member, details, value };
      });
      const values = results.map(r => r.value).filter(Boolean);
      return { results, total: values.length ? combine(values, seconds, values.reduce((sum, v) => sum + v.damage, 0)) : null };
    }
    return { members, length, duration, range, curve, bossHp, hasTimeline: members.some(m => m.prefix && m.player.totalDamage > 0) };
  }

  function dragRange(mode, anchor, at, start, end, length) {
    if (mode === "start") return [Math.min(at, end - 1), end];
    if (mode === "end") return [start, Math.max(at, start + 1)];
    if (mode === "pan") {
      const delta = clamp(at - anchor, -start, length - end);
      return [start + delta, end + delta];
    }
    return at === anchor ? [start, end] : [Math.min(anchor, at), Math.max(anchor, at)];
  }

  function element(tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = "cdps-" + className;
    if (content != null) el.textContent = content;
    return el;
  }
  function button(className, title, activate) {
    const el = element("button", className, title);
    el.type = "button";
    el.addEventListener("click", activate);
    return el;
  }
  function sortRows(rows, order) {
    return [...rows].sort((a, b) => {
      const x = a.value?.[order.key], y = b.value?.[order.key];
      if (x == null || y == null) return (x == null) - (y == null);
      return order.desc ? y - x : x - y;
    });
  }

  function linePath(values, x, y, pixels) {
    const path = new Path2D();
    path.moveTo(x(0), y(0));
    const last = values.length - 1;
    if (last > 3 * pixels) {
      const stride = Math.ceil(last / pixels);
      for (let i = 1; i <= last; i += stride) {
        let low = i, high = i;
        for (let j = i + 1; j <= last && j < i + stride; j++) {
          if (values[j] < values[low]) low = j;
          if (values[j] > values[high]) high = j;
        }
        const a = Math.min(low, high), b = Math.max(low, high);
        path.lineTo(x(a), y(values[a]));
        path.lineTo(x(b), y(values[b]));
      }
      path.lineTo(x(last), y(values[last]));
    } else {
      let slope = values[1] - values[0];
      for (let i = 1; i <= last; i++) {
        const delta = values[i] - values[i - 1];
        const next = i === last ? delta : values[i + 1] - values[i];
        const tangent = delta * next > 0 ? 2 * delta * next / (delta + next) : 0;
        path.bezierCurveTo(x(i - 2 / 3), y(values[i - 1] + slope / 3),
          x(i - 1 / 3), y(values[i] - tangent / 3), x(i), y(values[i]));
        slope = tangent;
      }
    }
    return path;
  }

  const tick = n => {
    const scale = 10 ** Math.floor(Math.log10(Math.max(1, n)));
    return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(i => scale * i >= n) * scale;
  };
  const compact = n => {
    const unit = n >= 1e9 ? 3 : n >= 1e6 ? 2 : n >= 1e3 ? 1 : 0;
    return Number((n / 1000 ** unit).toFixed(2)) + ["", "K", "M", "B"][unit];
  };


  function hpPath(values, x, y) {
    const path = new Path2D();
    let connected = false;
    for (let i = 0; i < values.length; i++) {
      const v = values[i];
      if (!Number.isFinite(v)) {
        connected = false;
        continue;
      }
      if (connected) path.lineTo(x(i), y(v));
      else if (Number.isFinite(values[i + 1])) path.moveTo(x(i), y(v));
      else {
        path.moveTo(x(i) + 1.2, y(v));
        path.arc(x(i), y(v), 1.2, 0, Math.PI * 2);
      }
      connected = true;
    }
    return path;
  }

  function createPlot(host, t, model, zones, state, handlers) {
    const { length, members, bossHp } = model;
    const base = element("canvas", "chart");
    const overlay = element("canvas", "cursor");
    overlay.tabIndex = 0;
    overlay.setAttribute("role", "slider");
    overlay.setAttribute("aria-label", t.timePoint);
    overlay.setAttribute("aria-valuemin", bossHp ? "0" : "1");
    overlay.setAttribute("aria-valuemax", length);
    host.append(base, overlay);
    const ctx = base.getContext("2d"), top = overlay.getContext("2d");
    const overview = new Float64Array(length + 1);
    const rolling = members.map(m => model.curve(m, false));
    for (const series of rolling) if (series) {
      for (let i = 1; i <= length; i++) overview[i] += series[i];
    }
    let average, series = rolling, paths = [], width, height, x, y, left, right, bottom, track, drag;
    let geometryKey, overviewLine, hpLine, hpY, frame;
    const css = getComputedStyle(host);
    const color = key => css.getPropertyValue("--detail-" + key).trim();
    const edge = color("line"), ink = color("text"), muted = color("muted"), mint = color("green"), bg = color("bg");
    const coral = color("hp"), badge = color("hp-badge");
    const axisFont = bossHp ? '600 12px "Pretendard Variable", Pretendard, system-ui, sans-serif' : '600 11px "JetBrains Mono", Consolas, monospace';
    const timeLabels = [];
    const visible = i => series[i] && !state.hidden.has(i);

    function paintLines() {
      if (!x) return;
      const active = visible(state.highlight) ? state.highlight : state.focus;
      ctx.save();
      ctx.beginPath();
      ctx.rect(left, 0, right - left, bottom);
      ctx.clip();
      ctx.lineJoin = ctx.lineCap = "round";
      function draw(i, bold) {
        ctx.strokeStyle = members[i].color;
        ctx.lineWidth = bold ? 2.5 : 1.5;
        ctx.globalAlpha = bold ? 1 : state.highlight != null ? .42 : .9;
        if (bold) {
          const area = new Path2D(paths[i]);
          area.lineTo(right, bottom);
          area.lineTo(left, bottom);
          area.closePath();
          const gradient = ctx.createLinearGradient(0, 0, 0, bottom);
          gradient.addColorStop(0, members[i].color + "38");
          gradient.addColorStop(1, members[i].color + "00");
          ctx.fillStyle = gradient;
          ctx.fill(area);
        }
        ctx.stroke(paths[i]);
      }
      members.forEach((m, i) => { if (visible(i) && i !== active) draw(i, false); });
      if (visible(active)) draw(active, true);
      ctx.restore();
      if (hpLine) {
        ctx.save();
        ctx.lineJoin = ctx.lineCap = "round";
        ctx.strokeStyle = bg;
        ctx.lineWidth = 5;
        ctx.stroke(hpLine);
        ctx.strokeStyle = coral;
        ctx.lineWidth = 2.5;
        ctx.stroke(hpLine);
        ctx.restore();
      }
    }

    function render() {
      cancelAnimationFrame(frame);
      width = host.clientWidth;
      height = host.clientHeight;
      if (width < 100 || height < 100) return;
      const ratio = Math.min(3, window.devicePixelRatio || 1);
      for (const c of [ctx, top]) {
        c.canvas.width = Math.round(width * ratio);
        c.canvas.height = Math.round(height * ratio);
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
        c.font = axisFont;
      }
      series = state.average ? average ??= members.map(m => model.curve(m, true)) : rolling;
      let max = 1, peak = 1;
      for (let j = 1; j <= length; j++) {
        peak = Math.max(peak, overview[j]);
        for (let i = 0; i < series.length; i++) if (visible(i)) max = Math.max(max, series[i][j]);
      }
      const levels = !state.showHp && (width < 900 || height < 270) ? 3 : 4;
      const step = tick(max / levels);
      max = levels * step;
      left = 44;
      for (let i = 0; i <= max; i += step) left = Math.max(left, Math.ceil(ctx.measureText(compact(i)).width) + 12);
      right = width - (state.showHp ? 46 : length >= 6000 ? 24 : 20);
      bottom = height - 50;
      track = height - 24;
      const chartTop = zones.length ? 24 : 14;
      x = second => left + second * (right - left) / length;
      y = value => bottom - value * (bottom - chartTop) / max;
      hpY = value => bottom - value * (bottom - chartTop) / 100;
      ctx.fillStyle = muted;
      ctx.strokeStyle = edge;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.beginPath();
      for (let i = 0; i <= max; i += step) {
        const pos = Math.round(y(i)) + .5;
        ctx.fillText(compact(i), left - 8, pos);
        ctx.moveTo(left, pos);
        ctx.lineTo(right, pos);
      }
      ctx.stroke();
      if (state.showHp) {
        ctx.fillStyle = coral;
        ctx.textAlign = "left";
        for (let i = 0; i <= 100; i += 25) ctx.fillText(i + "%", right + 8, hpY(i));
        ctx.fillStyle = muted;
      }
      const every = length * 64 / (right - left);
      const stride = [1, 2, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180, 300, 600, 900, 1800, 3600, 7200, 14400, 28800, 43200]
        .find(i => i >= every) || length;
      ctx.setLineDash([3, 4]);
      ctx.textAlign = "center";
      ctx.beginPath();
      timeLabels.length = 0;
      const addLabel = second => {
        const text = clock(second);
        timeLabels.push({ at: x(second), text, width: ctx.measureText(text).width });
      };
      for (let i = 0; i < length; i += stride) {
        if (right - x(i) < 48) break;
        addLabel(i);
        ctx.moveTo(x(i), chartTop);
        ctx.lineTo(x(i), bottom);
      }
      ctx.stroke();
      addLabel(length);
      let lastLabel = 0;
      for (const zone of zones) {
        const a = x(zone.start), b = x(zone.end);
        ctx.fillStyle = ctx.strokeStyle = mint;
        ctx.globalAlpha = .07;
        ctx.fillRect(a, chartTop, b - a, bottom - chartTop);
        ctx.globalAlpha = .42;
        ctx.strokeRect(a, chartTop, b - a, bottom - chartTop);
        ctx.globalAlpha = 1;
        const w = ctx.measureText(zone.label).width;
        const mid = clamp((a + b) / 2, w / 2 + 4, width - w / 2 - 4);
        if (mid - w / 2 > lastLabel) {
          ctx.fillText(zone.label, mid, 11);
          lastLabel = mid + w / 2 + 8;
        }
      }
      ctx.setLineDash([]);
      const pixels = (right - left) * ratio;
      const key = [width, height, ratio, state.average, max, state.showHp].join("/");
      if (geometryKey !== key) {
        paths = series.map(line => line ? linePath(line, x, y, pixels) : null);
        hpLine = state.showHp ? hpPath(bossHp, x, hpY) : null;
        overviewLine = linePath(overview, x, value => track + 16 - 14 * value / peak, pixels);
        geometryKey = key;
      }
      paintLines();
      ctx.fillStyle = edge;
      ctx.fillRect(left, track, right - left, 16);
      ctx.strokeStyle = ctx.fillStyle = muted;
      ctx.stroke(overviewLine);
      ctx.globalAlpha = .23;
      ctx.fill(overviewLine);
      ctx.globalAlpha = 1;
      cursor();
    }

    function hpCursor(cx, value) {
      const cy = hpY(value), label = rate(value) + "%";
      const w = Math.ceil(top.measureText("100.0%").width) + 16;
      const bx = clamp(cx + w + 16 <= right ? cx + 10 : cx - w - 10, left, right - w);
      const by = clamp(cy - 23, hpY(100), bottom - 23);
      top.beginPath();
      top.arc(cx, cy, 5, 0, 2 * Math.PI);
      top.strokeStyle = bg;
      top.lineWidth = 2;
      top.fillStyle = coral;
      top.fill();
      top.stroke();
      top.beginPath();
      top.roundRect(bx, by, w, 22, 5);
      top.fillStyle = badge;
      top.fill();
      top.textBaseline = "middle";
      top.textAlign = "center";
      top.fillStyle = bg;
      top.fillText(label, bx + w / 2, by + 11);
      top.lineWidth = 1;
    }

    function cursor(start = state.start, end = state.end) {
      if (!x) return;
      const cx = x(state.at);
      top.clearRect(0, 0, width, height);
      const h = y(0);
      top.fillStyle = bg;
      top.globalAlpha = .56;
      top.fillRect(left, 0, x(start) - left, h);
      top.fillRect(x(end), 0, right - x(end), h);
      top.globalAlpha = 1;
      top.strokeStyle = muted;
      top.strokeRect(x(start), track, x(end) - x(start), 16);
      for (const u of [x(start), x(end)]) {
        top.fillStyle = ink;
        top.beginPath();
        top.roundRect(u - 4, track - 1, 8, 18, 3);
        top.fill();
        top.fillStyle = bg;
        for (const i of [-1.5, .5]) top.fillRect(u + i, track + 4, 1, 8);
      }
      top.beginPath();
      top.setLineDash([3, 3]);
      top.strokeStyle = state.pinned ? ink : muted;
      top.moveTo(cx, 18);
      top.lineTo(cx, h);
      top.stroke();
      top.setLineDash([]);
      members.forEach(({ color }, i) => {
        if (!visible(i)) return;
        top.beginPath();
        top.arc(cx, y(series[i][state.at]), i === state.focus ? 4 : 3, 0, 2 * Math.PI);
        top.fillStyle = color;
        top.fill();
        top.strokeStyle = bg;
        top.stroke();
      });
      const value = state.showHp ? bossHp[state.at] : null;
      if (Number.isFinite(value)) hpCursor(cx, value);
      const text = clock(state.at);
      const w = Math.max(46, top.measureText(text).width + 10), pos = clamp(cx, w / 2, width - w / 2);
      top.textBaseline = "middle";
      top.textAlign = "center";
      top.fillStyle = muted;
      for (const tick of timeLabels) {
        if (Math.abs(tick.at - pos) > (w + tick.width) / 2 + 4) top.fillText(tick.text, tick.at, bottom + 12);
      }
      top.beginPath();
      top.roundRect(pos - w / 2, bottom + 2, w, 20, 4);
      top.fillStyle = ink;
      top.fill();
      top.fillStyle = bg;
      top.fillText(text, pos, bottom + 12);
      overlay.setAttribute("aria-valuenow", state.at);
      overlay.setAttribute("aria-valuetext", Number.isFinite(value) ? text + ", " + t.bossHp + " " + rate(value) + "%" : text);
    }

    function position(e) {
      const rect = overlay.getBoundingClientRect();
      const px = e.clientX - rect.left, py = e.clientY - rect.top;
      const at = clamp(Math.round((px - left) * length / (right - left)), 0, length);
      const a = Math.abs(px - x(state.start)), b = Math.abs(px - x(state.end));
      const mode = py < track - 6 ? "select" : Math.min(a, b) <= 9 ? a <= b ? "start" : "end" :
        at > state.start && at < state.end && state.end - state.start < length ? "pan" : "select";
      return { at, mode, inTrack: py >= track - 6 };
    }

    overlay.onpointerdown = e => {
      if (!x || e.button !== 0 || !e.isPrimary) return;
      overlay.focus({ preventScroll: true });
      overlay.setPointerCapture(e.pointerId);
      drag = position(e);
    };
    const preview = at => dragRange(drag.mode, drag.at, at, state.start, state.end, length);
    overlay.onpointermove = e => {
      if (!x || !e.isPrimary) return;
      const { at, mode, inTrack } = position(e);
      if (!drag) {
        overlay.style.cursor = mode === "pan" ? "grab" : mode === "select" ? "crosshair" : "ew-resize";
        if (!state.pinned && !inTrack && state.at !== at) handlers.read(at, false);
        return;
      }
      const range = preview(at);
      cursor(...range);
      handlers.stamp(...range);
    };
    overlay.onpointerup = e => {
      if (!drag || !e.isPrimary) return;
      const at = position(e).at;
      const [start, end] = preview(at);
      const anchor = drag;
      drag = null;
      if (start !== state.start || end !== state.end) handlers.select(start, end);
      else {
        handlers.stamp(state.start, state.end);
        if (anchor.mode === "select" && anchor.at === at && !anchor.inTrack)
          handlers.read(at, !state.pinned || Math.max(bossHp ? 0 : 1, at) !== state.at);
        else cursor();
      }
    };
    overlay.onlostpointercapture = () => {
      if (!drag) return;
      drag = null;
      cursor();
      handlers.stamp(state.start, state.end);
    };
    overlay.ondblclick = () => handlers.select(0, length);
    overlay.onkeydown = e => {
      if (e.key === "ArrowLeft") handlers.read(state.at - 1, state.pinned);
      else if (e.key === "ArrowRight") handlers.read(state.at + 1, state.pinned);
      else if (e.key === "Home") handlers.read(0, state.pinned);
      else if (e.key === "End") handlers.read(length, state.pinned);
      else if (e.key === " ") handlers.read(state.at, !state.pinned);
      else return;
      e.preventDefault();
    };
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(render);
    }
    const observer = new ResizeObserver(() => {
      if (width !== host.clientWidth || height !== host.clientHeight) render();
    });
    observer.observe(host);
    return {
      render, cursor, schedule,
      value: i => visible(i) ? series[i][state.at] : null,
      stop() { cancelAnimationFrame(frame); observer.disconnect(); },
    };
  }


  function mount(container, options) {
    const { locale, record, onDetail, identity, jobIcon, skillIcon, skillName } = options;
    const t = labels(locale);
    const model = createModel(options);
    const { members, length, hasTimeline, bossHp } = model;
    const root = element("div", "root");
    container.replaceChildren(root);
    if (!members.length) {
      root.append(element("div", "empty", t.noData));
      return () => root.remove();
    }
    const state = {
      focus: Math.max(0, members.findIndex(m => m.sourceIndex === options.selectedIndex)),
      at: length, pinned: false, average: false, start: 0, end: length, hidden: new Set(), showHp: Boolean(bossHp),
      page: 0, limit: 8, party: { key: "dps", desc: true }, skills: { key: "damage", desc: true },
    };
    const zones = [];
    const ordered = hasTimeline ? [members[state.focus], ...members.filter(m => m.index !== state.focus)] : [];
    for (const { player } of ordered) {
      const data = globalThis.NotMeterGroggyAnalysis?.model(player.groggyAnalysis, model.duration, player.totalDamage);
      if (!data?.phases.length) continue;
      data.phases.forEach((phase, i) => {
        const start = Math.floor(phase.startMilliseconds / 1000), end = Math.min(length, Math.ceil(phase.endMilliseconds / 1000));
        const nth = i + 1;
        const label = locale === "ko" ? nth + "차 " + t.groggy : locale === "zh-TW" ? "第" + nth + "次" + t.groggy :
          locale === "ja-JP" ? nth + "回目の" + t.groggy : t.groggy + " " + nth;
        if (end > start) zones.push({ start, end, label });
      });
      break;
    }
    const visual = element("section", "visual");
    const tables = element("div", "tables");
    root.classList.toggle("cdps-legacy", !hasTimeline);
    root.classList.toggle("cdps-many", members.length > (bossHp ? 5 : 4));
    root.classList.toggle("cdps-has-hp", hasTimeline && Boolean(bossHp));
    root.append(visual, tables);
    const graphTitle = element("strong", "title", t.timeline);
    const moment = element("strong", "moment");
    const period = element("span", "sub");
    const sum = element("strong", "sum");
    const sumLabel = element("span", "sub");
    const pin = button("pin", null, () => read(state.at, !state.pinned));
    const pinLabel = element("span", null);
    const mark = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    mark.setAttribute("viewBox", "0 0 18 20");
    mark.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(mark.namespaceURI, "path");
    path.setAttribute("d", "M6 2H12L11 8L15 12H3L7 8Z M9 12V19");
    mark.append(path);
    pin.append(mark, pinLabel);
    const stampEl = element("span", "stamp");
    const ranges = element("div", "segment");
    const modes = element("div", "segment");
    const only = button("action", t.onlySelected, () => {
      state.hidden = new Set(members.filter(m => m.index !== state.focus).map(m => m.index));
      updateGraph();
    });
    let plot, hpValue, hpBar, result = model.range(0, length);
    const legend = [];
    function stamp(start, end) {
      stampEl.textContent = clock(start) + " – " + clock(end) + "  ·  " + format(t.seconds, end - start);
    }
    function read(at, pinned) {
      state.at = clamp(at, bossHp ? 0 : 1, length);
      state.pinned = pinned;
      moment.textContent = clock(state.at);
      period.textContent = state.average ? t.average : format(t.recent, Math.min(10, state.at));
      pinLabel.textContent = pinned ? t.unpin : t.pin;
      pin.setAttribute("aria-pressed", pinned);
      if (state.showHp) {
        const hp = bossHp[state.at];
        hpValue.textContent = Number.isFinite(hp) ? rate(hp) + "%" : "—";
        hpBar.style.width = Number.isFinite(hp) ? hp + "%" : "0";
      }
      let total = 0, visible = 0;
      for (const [i, item] of legend.entries()) {
        const value = plot.value(i);
        if (value != null) {
          total += value;
          visible++;
        }
        item.value.textContent = number(value);
      }
      sumLabel.textContent = visible < members.length ? t.selectedDps : t.totalDps;
      sum.textContent = number(total);
      plot.cursor();
    }
    const windows = [{ start: 0, end: length, label: t.full }, ...zones];
    function updateSelection() {
      for (const [i, el] of [...ranges.children].entries()) {
        el.setAttribute("aria-pressed", windows[i].start === state.start && windows[i].end === state.end);
      }
      stamp(state.start, state.end);
    }
    function select(start, end) {
      state.start = start;
      state.end = end;
      updateSelection();
      read(state.at <= start || state.at > end ? end : state.at, false);
      result = model.range(start, end);
      renderRoster(true);
      renderSkills();
    }
    function updateGraph() {
      if (!plot) return;
      modes.children[0].setAttribute("aria-pressed", state.average);
      modes.children[1].setAttribute("aria-pressed", !state.average);
      for (const [i, item] of legend.entries()) {
        item.toggle.setAttribute("aria-checked", !item.toggle.disabled && !state.hidden.has(i));
      }
      only.disabled = !members[state.focus].prefix;
      plot.render();
      read(state.at, state.pinned);
    }

    function identify(m) {
      const name = element("span", "name");
      const readable = identity(name, m.player, m.index);
      if (readable) name.title = readable;
      return name;
    }
    function participant(m, withJob = true) {
      const person = element("span", "person");
      const job = withJob && jobIcon?.(m.player.jobName || "");
      if (job) person.append(job);
      person.append(identify(m));
      const cp = options.powerBadge?.(m.player);
      if (cp) {
        cp.className = "cdps-cp";
        person.append(cp);
      }
      return person;
    }
    function highlight(el, i) {
      if (!hasTimeline || !members[i].prefix) return;
      const change = id => {
        if (state.hidden.has(id) || state.highlight === id) return;
        state.highlight = id;
        plot.schedule();
      };
      el.onpointerenter = () => change(i);
      el.onpointerleave = () => change(null);
    }

    if (hasTimeline) {
      const header = element("header", "controls");
      for (const average of [true, false]) {
        modes.append(button("mode", average ? t.average : format(t.recent, 10), () => {
          state.average = average;
          updateGraph();
        }));
      }
      windows.forEach(z => ranges.append(button("mode", z.label, () => select(z.start, z.end))));
      header.append(graphTitle, modes);
      const body = element("div", "graph");
      const chart = element("div", "plot");
      const side = element("div", "side");
      const point = element("div", "point");
      point.append(moment, period, pin);
      const momentGroup = element("div", "moment-group");
      momentGroup.append(point);
      if (bossHp) {
        const hp = element("div", "hp");
        const title = element("span", "hp-title", t.bossHp);
        const heart = document.createElementNS(mark.namespaceURI, "svg");
        heart.setAttribute("viewBox", "0 0 24 24");
        heart.setAttribute("aria-hidden", "true");
        const shape = document.createElementNS(mark.namespaceURI, "path");
        shape.setAttribute("d", "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5");
        heart.append(shape);
        title.prepend(heart);
        hpValue = element("strong", "hp-value");
        const track = element("div", "hp-track");
        hpBar = element("div", "hp-fill");
        track.append(hpBar);
        hp.append(title, hpValue, track);
        momentGroup.append(hp);
        const toggle = button("hp-toggle", t.bossHp, () => {
          state.showHp = !state.showHp;
          toggle.setAttribute("aria-checked", state.showHp);
          hp.hidden = !state.showHp;
          updateGraph();
        });
        toggle.setAttribute("role", "checkbox");
        toggle.setAttribute("aria-checked", "true");
        toggle.prepend(element("span", "check"));
        header.append(toggle);
      }
      header.append(element("span", "hint", t.drag), ranges);
      const summary = element("div", "summary");
      summary.append(sumLabel, sum);
      const list = element("div", "legend");
      const actions = element("div", "actions");
      for (const m of members) {
        const person = participant(m, bossHp && members.length <= 5);
        const name = person.querySelector(".cdps-name");
        const value = element("span", "value");
        const toggle = button("toggle", null, () => {
          if (!state.hidden.delete(m.index)) {
            if (members.some(other => other.index !== m.index && other.prefix && !state.hidden.has(other.index))) state.hidden.add(m.index);
            else state.hidden.clear();
          }
          updateGraph();
        });
        toggle.style.setProperty("--series", m.color);
        toggle.setAttribute("role", "checkbox");
        toggle.disabled = !m.prefix;
        toggle.title = toggle.disabled ? t.noTimeline : format(t.toggleGraph, name.title || name.textContent);
        toggle.setAttribute("aria-label", toggle.title);
        toggle.append(element("span", "check"), person, value);
        highlight(toggle, m.index);
        legend.push({ toggle, value });
        list.append(toggle);
      }
      actions.append(button("action", t.showAll, () => { state.hidden.clear(); updateGraph(); }), only);
      side.append(momentGroup, summary, list, actions);
      body.append(chart, side);
      visual.append(header, body);
      plot = createPlot(chart, t, model, zones, state, { read, select, stamp });
      updateGraph();
    } else {
      visual.append(graphTitle, element("span", "sub", options.onRetry ? t.timelineUnavailable : t.noTimeline));
      if (options.onRetry) visual.append(button("action", options.retry, options.onRetry));
    }

    function makeTable(party) {
      const panel = element("section", party ? "roster" : "skills");
      const head = element("header", "head");
      const scroll = element("div", "scroll");
      const list = element("table", "grid");
      const header = list.createTHead();
      const columns = header.insertRow();
      const overall = header.insertRow();
      overall.className = "cdps-total";
      const body = list.createTBody();
      const title = party ? t.participants : t.skillStats;
      list.setAttribute("aria-label", title);
      const order = party ? state.party : state.skills;
      const fields = party ? ["character", "share", "damage", "dps", "cpm", "hpm"] :
        ["skill", "uses", "hits", "cpm", "hpm", "damage", "ratio"];
      const headerState = () => {
        for (const [i, key] of fields.entries()) {
          const cell = columns.cells[i];
          if (order.key !== key) cell.removeAttribute("aria-sort");
          else cell.setAttribute("aria-sort", order.desc ? "descending" : "ascending");
        }
      };
      fields.forEach((key, i) => {
        const cell = element("th", key);
        cell.scope = "col";
        const label = t[key] || key.toUpperCase();
        if (!i || key === "share" || key === "ratio") cell.textContent = label;
        else {
          const sort = button("sort", label, () => {
            order.desc = order.key === key ? !order.desc : true;
            order.key = key;
            headerState();
            if (party) renderRoster(true);
            else renderSkills();
          });
          if (key === "cpm" || key === "hpm") sort.title = key === "cpm" ? t.castsPerMinute : t.hitsPerMinute;
          cell.append(sort);
        }
        columns.append(cell);
      });
      headerState();
      function fill(row, name, value, total, color, rel) {
        row.replaceChildren();
        row.insertCell().append(name);
        if (color) row.style.setProperty("--series", color);
        if (rel > 0) {
          row.style.setProperty("--fill", Math.min(100, rel * 100) + "%");
          if (rel >= .01) row.style.setProperty("--edge", "2px");
        }
        for (let i = 1; i < fields.length; i++) {
          const key = fields[i];
          const cell = row.insertCell();
          cell.className = "cdps-" + key;
          cell.dataset.caption = t[key] || key.toUpperCase();
          cell.textContent = key === "share" || key === "ratio" ? percent(value?.damage, total) :
            key === "cpm" || key === "hpm" ? rate(value?.[key]) : number(value?.[key]);
        }
      }
      scroll.append(list);
      panel.append(head, scroll);
      tables.append(panel);
      return { head, scroll, body, overall, fill, title };
    }

    const party = makeTable(true), skills = makeTable(false);
    const nav = element("div", "pages");
    const page = element("span", "page");
    const previous = button("prev", null, () => { state.page--; renderRoster(); });
    const next = button("next", null, () => { state.page++; renderRoster(); });
    const count = members.length === 1 ? ({ en: "1 player", "fr-FR": "1 joueur", "es-ES": "1 jugador", "pt-BR": "1 jogador" })[locale] : null;
    nav.append(previous, page, next);
    party.head.append(element("strong", "title", party.title), element("span", "count", count || format(t.people, members.length)), nav, stampEl);
    const selectedTitle = element("strong", "selected");
    skills.head.append(selectedTitle, element("span", "tag", t.skillStats));
    if (onDetail) skills.head.append(button("details", t.openDetail, () => onDetail(members[state.focus].sourceIndex)));

    function choose(index) {
      if (state.focus === index) return;
      state.focus = index;
      if (members[index].prefix) {
        if (members.filter(m => m.prefix && !state.hidden.has(m.index)).length === 1) {
          state.hidden = new Set(members.map(m => m.index));
        }
        state.hidden.delete(index);
        const row = legend[index].toggle, view = row.parentElement;
        const offset = row.getBoundingClientRect().top - view.getBoundingClientRect().top;
        if (offset < 0) view.scrollTop += offset;
        else if (offset + row.offsetHeight > view.clientHeight) view.scrollTop += offset + row.offsetHeight - view.clientHeight;
      }
      for (const row of party.body.rows) {
        row.querySelector(".cdps-pick").setAttribute("aria-pressed", Number(row.dataset.member) === index);
      }
      updateGraph();
      renderSkills();
    }

    function renderRoster(follow = false) {
      if (state.highlight != null) {
        state.highlight = null;
        plot?.schedule();
      }
      const rows = sortRows(result.results, state.party);
      const pages = Math.ceil(rows.length / state.limit);
      if (follow) state.page = Math.floor(rows.findIndex(r => r.member.index === state.focus) / state.limit);
      state.page = clamp(state.page, 0, pages - 1);
      nav.hidden = pages < 2;
      page.textContent = (state.page + 1) + " / " + pages;
      previous.disabled = state.page === 0;
      next.disabled = state.page === pages - 1;
      previous.setAttribute("aria-label", format(t.previousMembers, state.limit));
      next.setAttribute("aria-label", format(t.nextMembers, clamp(rows.length - (state.page + 1) * state.limit, 0, state.limit)));
      const total = result.total?.damage;
      party.fill(party.overall, t.participantTotal, result.total, total);
      const maximum = Math.max(1, ...rows.map(r => r.value?.damage || 0));
      party.body.replaceChildren();
      const from = state.page * state.limit;
      for (const { member: m, value } of rows.slice(from, from + state.limit)) {
        const row = party.body.insertRow();
        const pick = button("pick", null, () => choose(m.index));
        pick.append(participant(m));
        pick.setAttribute("aria-pressed", state.focus === m.index);
        row.dataset.member = m.index;
        row.onclick = e => { if (!pick.contains(e.target)) choose(m.index); };
        party.fill(row, pick, value, total, m.color, value?.damage / maximum);
        highlight(row, m.index);
      }
      party.scroll.scrollTop = 0;
    }

    function renderSkills() {
      const { details, member, value } = result.results[state.focus];
      selectedTitle.replaceChildren(participant(member));
      skills.fill(skills.overall, t.allSkills, value, value?.damage);
      skills.body.replaceChildren();
      const maximum = Math.max(1, ...details.map(r => r.value?.damage || 0));
      for (const row of sortRows(details, state.skills)) {
        const skill = row.skill;
        const name = skillName(skill);
        const label = element("span", "person");
        const icon = element("span", "icon");
        skillIcon?.(icon, skill, 24);
        label.append(icon, element("span", "name", name));
        const level = Math.trunc(Number(skill.skillLevel));
        const levelText = level > 0 && level <= 99 ? "Lv. " + level : "";
        if (levelText) label.append(element("span", "level", levelText));
        label.title = levelText ? name + " · " + levelText : name;
        skills.fill(skills.body.insertRow(), label, row.value, value?.damage, member.color, row.value?.damage / maximum);
      }
      if (!details.length) {
        const cell = skills.body.insertRow().insertCell();
        cell.colSpan = 7;
        cell.textContent = t.noData;
      }
      skills.scroll.scrollTop = 0;
    }

    updateSelection();
    renderRoster(true);
    renderSkills();
    const resize = new ResizeObserver(() => {
      const height = party.scroll.clientHeight - party.overall.parentElement.offsetHeight;
      if (height <= 0) return;
      const rowSize = Number.parseInt(getComputedStyle(root).getPropertyValue("--minimum-row"), 10);
      const limit = clamp(Math.floor(height / rowSize), 4, Math.max(4, members.length));
      if (state.limit !== limit) {
        state.limit = limit;
        renderRoster(true);
      }
      party.body.style.setProperty("--member-height", clamp(Math.floor(height / Math.max(4, party.body.rows.length)), rowSize, Math.max(64, rowSize)) + "px");
    });
    resize.observe(party.scroll);
    return () => {
      resize.disconnect();
      plot?.stop();
      root.remove();
    };
  }

  globalThis.NotMeterCombatDps = Object.freeze({ mount, labels, createModel, dragRange });
})();
