(() => {
  "use strict";
  const labels = {"ko":["보스 공격 가동률","전체 전투 기준","확인된 무적 제외","공격","공백","무적","전체 보기","파티원 비교","직접 적중 후 3초간 공격으로 집계합니다. 공백을 선택하면 앞뒤 5초를 확대합니다.","이 기록에는 타격 시간 자료가 없습니다.","최장 공백"],"en":["Boss hit uptime","Full fight","Confirmed immunity excluded","Active","Gap","Immune","Full timeline","Party comparison","Each direct hit covers 3 seconds. Select a gap to zoom in with 5 seconds of context on each side.","Hit timing is unavailable for this record.","Longest gap"],"zh-TW":["首領攻擊覆蓋率","以整場戰鬥計算","已扣除確認的無敵時間","攻擊","空檔","無敵","完整時間軸","隊員比較","每次直接命中計入 3 秒。選取空檔可放大查看前後各 5 秒。","此紀錄沒有命中時間資料。","最長空檔"],"ja-JP":["ボス攻撃稼働率","戦闘全体が対象","確認済みの無敵時間を除外","攻撃","空白","無敵","全体表示","パーティ比較","直接命中から3秒を集計します。空白を選ぶと前後5秒を拡大します。","この記録には命中時刻がありません。","最長の空白"],"de-DE":["Angriffszeit am Boss","Gesamter Kampf","Bestätigte Immunität abgezogen","Aktiv","Pause","Immun","Gesamte Zeitachse","Gruppenvergleich","Jeder direkte Treffer zählt für 3 Sekunden. Eine Pause zeigt je 5 Sekunden davor und danach.","Für diesen Kampf fehlen Trefferzeiten.","Längste Pause"],"fr-FR":["Temps d’attaque du boss","Combat entier","Immunité confirmée déduite","Actif","Pause","Immunisé","Vue complète","Comparaison du groupe","Chaque coup direct couvre 3 s. Sélectionnez une pause pour voir les 5 s avant et après.","Les horaires des coups sont indisponibles.","Pause la plus longue"],"es-ES":["Tiempo de ataque al jefe","Combate completo","Sin inmunidad confirmada en el cómputo","Activo","Pausa","Inmune","Ver todo","Comparar grupo","Cada impacto directo cuenta 3 s. Selecciona una pausa para ver los 5 s anteriores y posteriores.","Este registro no incluye los tiempos de impacto.","Pausa más larga"],"pt-BR":["Tempo de ataque ao chefe","Combate inteiro","Imunidade confirmada descontada","Ativo","Pausa","Imune","Ver tudo","Comparar grupo","Cada acerto direto conta por 3 s. Selecione uma pausa para ver os 5 s antes e depois.","Este registro não contém os horários dos acertos.","Maior pausa"],"ru-RU":["Время атак по боссу","Весь бой","Без подтверждённой неуязвимости","Атака","Пауза","Неуязвимость","Весь бой","Сравнение группы","Прямое попадание засчитывает 3 с. Выберите паузу, чтобы увидеть по 5 с до и после неё.","В записи нет времени попаданий.","Самая долгая пауза"],"th-TH":["เวลาที่โจมตีบอส","ตลอดการต่อสู้","หักช่วงอมตะที่ยืนยันแล้ว","โจมตี","ช่วงว่าง","อมตะ","ดูทั้งหมด","เปรียบเทียบสมาชิก","นับ 3 วินาทีต่อการโจมตีโดยตรง เลือกช่วงว่างเพื่อดูเวลา 5 วินาทีก่อนและหลัง","ไม่มีข้อมูลเวลาที่โจมตีโดนในบันทึกนี้","ช่วงว่างนานที่สุด"],"vi-VN":["Thời gian đánh trúng boss","Toàn bộ trận","Đã trừ thời gian miễn nhiễm được xác nhận","Tấn công","Khoảng trống","Miễn nhiễm","Xem toàn bộ","So sánh tổ đội","Mỗi đòn trúng trực tiếp được tính 3 giây. Chọn khoảng trống để xem 5 giây trước và sau.","Bản ghi này không có thời điểm đánh trúng.","Khoảng trống dài nhất"]};
  function model(data, seconds) {
    if (!data || !Number.isFinite(seconds) || seconds <= 0 || !Number.isInteger(data.durationMs) ||
        data.durationMs <= 0 || data.durationMs > 86400000 || Math.abs(seconds * 1000 - data.durationMs) > 1.01) return null;
    const occupied = [];
    for (const [key, kind] of [["active", 0], ["immune", 2]]) {
      const list = data[key];
      if (!Array.isArray(list) || list.length % 2 || list.length > 65536) return null;
      let end = -1;
      for (let i = 0; i < list.length; i += 2) {
        const a = list[i], b = list[i + 1];
        if (!Number.isInteger(a) || !Number.isInteger(b) || a <= end || b <= a || b > data.durationMs) return null;
        occupied.push({ a, b, kind }); end = b;
      }
    }
    const spans = [];
    let end = 0, active = 0, immune = 0;
    for (const s of occupied.sort((x, y) => x.a - y.a)) {
      if (s.a < end) return null;
      if (s.a > end) spans.push({ a: end, b: s.a, kind: 1 });
      spans.push(s); end = s.b;
      if (s.kind === 0) active += s.b - s.a;
      else immune += s.b - s.a;
    }
    if (end < data.durationMs) spans.push({ a: end, b: data.durationMs, kind: 1 });
    return { spans, active, immune, duration: data.durationMs, available: data.durationMs - immune };
  }
  function node(tag, text, cls) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  const comparisonLabels = {
    ko: {
      party: "파티원", duration: "전투 시간", active: "공격 시간", gap: "총 공백", rate: "전체 가동률",
      first: "첫 공격", count: "공백 횟수", opening: "첫 1초", full: "전체 전투", sec: "초",
      attacking: "공격 중인 인원", noHits: "공격 없음", current: "시점", shortRate: "가동률", shortGap: "공백"
    },
    en: {
      party: "Party", duration: "Fight duration", active: "Active time", gap: "Total gap", rate: "Overall uptime",
      first: "First hit", count: "Gaps", opening: "First second", full: "Full fight", sec: "s",
      attacking: "Attacking", noHits: "No hits", current: "Time", shortRate: "Uptime", shortGap: "Gap"
    },
    "zh-TW": {
      party: "隊員", duration: "戰鬥時間", active: "攻擊時間", gap: "總空檔", rate: "整體覆蓋率",
      first: "首次命中", count: "空檔次數", opening: "前 1 秒", full: "整場戰鬥", sec: "秒",
      attacking: "攻擊人數", noHits: "未命中任何攻擊", current: "時間點", shortRate: "覆蓋率", shortGap: "空檔"
    },
    "ja-JP": {
      party: "パーティメンバー", duration: "戦闘時間", active: "攻撃時間", gap: "合計空白時間", rate: "全体稼働率",
      first: "初撃", count: "空白回数", opening: "最初の1秒", full: "戦闘全体", sec: "秒",
      attacking: "攻撃中の人数", noHits: "攻撃なし", current: "時点", shortRate: "稼働率", shortGap: "空白"
    },
    "de-DE": {
      party: "Gruppe", duration: "Kampfdauer", active: "Angriffszeit", gap: "Pausenzeit", rate: "Aktivitätsanteil",
      first: "Erster Treffer", count: "Pausen", opening: "Erste Sekunde", full: "Gesamter Kampf", sec: "\u00A0s",
      attacking: "Angreifer", noHits: "Keine Treffer", current: "Zeitpunkt", shortRate: "Aktiv", shortGap: "Pause"
    },
    "fr-FR": {
      party: "Groupe", duration: "Durée du combat", active: "Temps actif", gap: "Temps de pause", rate: "Activité totale",
      first: "Premier coup", count: "Pauses", opening: "Première seconde", full: "Combat entier", sec: "\u00A0s",
      attacking: "Attaquants", noHits: "Aucun coup", current: "Instant", shortRate: "Activité", shortGap: "Pause"
    },
    "es-ES": {
      party: "Grupo", duration: "Duración del combate", active: "Tiempo activo", gap: "Pausa total", rate: "Actividad total",
      first: "Primer golpe", count: "Pausas", opening: "Primer segundo", full: "Combate completo", sec: "\u00A0s",
      attacking: "Atacantes", noHits: "Sin impactos", current: "Instante", shortRate: "Actividad", shortGap: "Pausa"
    },
    "pt-BR": {
      party: "Grupo", duration: "Duração do combate", active: "Tempo ativo", gap: "Pausa total", rate: "Atividade total",
      first: "Primeiro acerto", count: "Pausas", opening: "Primeiro segundo", full: "Combate inteiro", sec: "\u00A0s",
      attacking: "Atacantes", noHits: "Sem acertos", current: "Instante", shortRate: "Atividade", shortGap: "Pausa"
    },
    "ru-RU": {
      party: "Группа", duration: "Длительность боя", active: "Время атак", gap: "Время пауз", rate: "Активность в бою",
      first: "Первый удар", count: "Число пауз", opening: "Первая секунда", full: "Весь бой", sec: "\u00A0с",
      attacking: "Атакуют", noHits: "Нет попаданий", current: "Момент", shortRate: "Активность", shortGap: "Пауза"
    },
    "th-TH": {
      party: "สมาชิกปาร์ตี้", duration: "เวลาต่อสู้", active: "เวลาโจมตี", gap: "เวลาว่างรวม", rate: "สัดส่วนเวลาโจมตี",
      first: "โจมตีครั้งแรก", count: "จำนวนช่วงว่าง", opening: "1 วินาทีแรก", full: "ตลอดการต่อสู้", sec: "\u00A0วิ",
      attacking: "จำนวนผู้โจมตี", noHits: "ไม่มีการโจมตี", current: "เวลา", shortRate: "เวลาโจมตี", shortGap: "ช่วงว่าง"
    },
    "vi-VN": {
      party: "Tổ đội", duration: "Thời gian giao tranh", active: "Thời gian đánh", gap: "Tổng thời gian ngắt", rate: "Tỷ lệ thời gian đánh",
      first: "Đòn đầu", count: "Số lần ngắt", opening: "Giây đầu tiên", full: "Toàn bộ trận", sec: "\u00A0s",
      attacking: "Số người tấn công", noHits: "Không có đòn trúng", current: "Thời điểm", shortRate: "Tỷ lệ", shortGap: "Khoảng trống"
    }
  };

  function button(text, cls) {
    const el = node("button", text, cls);
    el.type = "button";
    return el;
  }

  function paint(track, data, from, to) {
    const stops = [], colors = ["var(--uptime-hit)", "var(--uptime-gap)", "transparent"];
    for (const { a, b, kind } of data.spans) {
      if (b <= from) continue;
      if (a >= to) break;
      const left = (Math.max(a, from) - from) / (to - from);
      const right = (Math.min(b, to) - from) / (to - from);
      const color = colors[kind];
      stops.push(`${color} ${100 * left}% ${100 * right}%`);
    }
    track.style.backgroundImage = `linear-gradient(to right,${stops.join(",")}),var(--uptime-immune)`;
  }

  function segmentAt(data, at) {
    if (!data) return null;
    let low = 0, high = data.spans.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (data.spans[mid].b <= at) low = mid + 1;
      else high = mid;
    }
    return data.spans[low] || null;
  }

  function timeMarks(from, to) {
    const ideal = (to - from) / (to - from <= 1000 ? 5 : 6);
    const unit = 10 ** Math.floor(Math.log10(ideal));
    const step = Math.max(1, Math.round(unit * [1, 1.5, 2, 3, 5, 10].reduce((a, b) =>
      Math.abs(a * unit - ideal) < Math.abs(b * unit - ideal) ? a : b)));
    const ticks = [from];
    for (let x = from + step; x <= to - step * 0.86; x += step) ticks.push(x);
    ticks.push(to);
    return ticks;
  }

  let previousRecord, previousActor, expanded = false, opening = false, focus = null;

  function sync({ record, detail, locale, unavailable, identity, selectPlayer, durationSeconds }) {
    const host = document.getElementById("detail-attack-uptime");
    if (!host) return;
    if (previousRecord !== record) expanded = opening = false;
    if (previousRecord !== record || previousActor !== detail?.actorId) focus = null;
    previousRecord = record;
    previousActor = detail?.actorId;
    host.hidden = unavailable;
    if (unavailable) { host.replaceChildren(); return; }

    const lang = Object.keys(labels).find(k => k === locale || k.split("-")[0] === String(locale).split("-")[0]) || "en";
    const t = labels[lang], text = comparisonLabels[lang];
    const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 3, useGrouping: false });
    const precise = new Intl.NumberFormat(lang, { minimumFractionDigits: 3, maximumFractionDigits: 3, useGrouping: false });
    const percent = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 1 });
    const seconds = ms => number.format(ms / 1000) + text.sec;
    const rate = data => data?.available ? percent.format(data.active / data.available) : "—";
    const selected = model(detail?.attackUptime, durationSeconds);
    const participants = record?.players?.length ? record.players : [detail];
    const member = participant => {
      const el = node("span");
      identity(el, participant);
      const name = el.querySelector(".attack-uptime-name");
      if (name?.title && !name.childElementCount) name.textContent = name.title.replace(/\[[^\]]+\]$/, "");
      return el;
    };

    const toggle = button(null, "attack-uptime-toggle");
    const panel = node("div", null, "attack-uptime-content");
    panel.id = "detail-attack-uptime-content";
    toggle.setAttribute("aria-controls", panel.id);
    toggle.onclick = () => { expanded = !expanded; draw(); };
    host.replaceChildren(toggle, panel);

    function draw() {
      toggle.setAttribute("aria-expanded", String(expanded));
      toggle.replaceChildren(node("strong", t[0], "attack-uptime-title"), member(detail));
      if (selected) toggle.append(node("strong", rate(selected), "attack-uptime-percent"));
      panel.hidden = !expanded;
      panel.replaceChildren();
      panel.onkeydown = null;
      if (!expanded) return;
      const rows = participants.map(player => ({
        player, data: player === detail ? selected : model(player.attackUptime, durationSeconds)
      }));
      if (!rows.some(r => r.data)) {
        panel.append(node("div", t[9], "attack-uptime-empty"));
        return;
      }
      const duration = selected?.duration ?? rows.find(r => r.data).data.duration;
      const durationLabel = node("span", text.duration, "attack-uptime-duration");
      durationLabel.append(node("b", seconds(duration)));
      if (selected?.immune) durationLabel.append(node("span", t[2]), node("b", seconds(selected.available)));
      const legend = node("span", null, "attack-uptime-legend");
      const kinds = rows.some(r => r.data?.immune) ? 3 : 2;
      for (let i = 0; i < kinds; ++i) legend.append(node("span", t[i + 3], "kind-" + i));
      toggle.append(durationLabel, legend);

      const gaps = selected?.spans.filter(s => s.kind === 1) || [];
      const longest = gaps.reduce((best, s) => !best || s.b - s.a > best.b - best.a ? s : best, null);
      focus = gaps.find(s => s.a === focus?.a && s.b === focus?.b) || null;
      const columns = node("div", null, "attack-uptime-columns");
      const party = node("span", text.party);
      party.append(node("b", rows.length));
      const axis = node("span", null, "attack-uptime-axis");
      const gapHeader = node("span", text.gap.length > 10 ? text.shortGap : text.gap);
      const rateHeader = node("span", text.rate.length > 10 ? text.shortRate : text.rate);
      columns.append(party, axis, node("span", text.active, "attack-uptime-active"), gapHeader, rateHeader);
      const table = node("div", null, "attack-uptime-rows");
      const ruler = node("div", null, "attack-uptime-ruler");
      ruler.setAttribute("aria-hidden", "true");
      const guide = node("span", null, "attack-uptime-guide");
      const tag = node("b");
      guide.append(tag);
      const footer = node("div", null, "attack-uptime-bottom");
      const summary = node("div", null, "attack-uptime-summary");
      const probe = node("div", null, "attack-uptime-probe");
      const scope = node("div", null, "attack-uptime-scope");
      const full = button(text.full), first = button(text.opening);
      first.hidden = duration <= 1000;
      scope.append(full, first);
      scope.hidden = first.hidden && !gaps.length;
      footer.append(summary, probe, scope);
      panel.append(columns, table, footer);

      let from, to;
      const resetProbe = () => {
        guide.hidden = probe.hidden = true;
        summary.hidden = false;
      };
      const atPointer = (event, rail) => {
        const bounds = rail.getBoundingClientRect();
        if (!bounds.width || event.clientX < bounds.left || event.clientX > bounds.right) return null;
        return Math.min(to - 1, from + Math.floor((event.clientX - bounds.left) / bounds.width * (to - from)));
      };
      function showProbe(event, rail) {
        const at = atPointer(event, rail);
        if (at === null || focus) { resetProbe(); return; }
        const x = 100 * (at - from) / (to - from);
        guide.hidden = probe.hidden = false;
        guide.style.left = x + "%";
        tag.style.transform = x < 12 ? "none" : x > 88 ? "translateX(-100%)" : "translateX(-50%)";
        tag.textContent = seconds(at);
        const state = segmentAt(selected, at);
        const count = rows.filter(r => segmentAt(r.data, at)?.kind === 0).length;
        probe.textContent = [text.current + " " + seconds(at), state ? t[3 + state.kind] : "—", text.attacking + " " + count].join("  ·  ");
        summary.hidden = true;
      }

      function drawRange(gap, useOpening = false) {
        focus = gap;
        opening = !gap && useOpening && duration > 1000;
        from = gap ? Math.max(0, gap.a - 5000) : 0;
        to = gap ? Math.min(duration, gap.b + 5000) : opening ? 1000 : duration;
        resetProbe();
        full.setAttribute("aria-pressed", String(!gap && !opening));
        first.setAttribute("aria-pressed", String(opening));
        axis.replaceChildren();
        axis.classList.toggle("wide", seconds(to).length > 7 || seconds(from).length > 7);
        ruler.replaceChildren(guide);
        for (const mark of timeMarks(from, to)) {
          const tick = node("span", seconds(mark)), rule = node("i");
          tick.style.left = rule.style.left = (mark - from) / (to - from) * 100 + "%";
          axis.append(tick);
          ruler.append(rule);
        }
        for (const r of rows) if (r.data) paint(r.rail, r.data, from, to);
        summary.replaceChildren();
        if (!selected) { summary.textContent = t[9]; return; }
        if (gap) {
          const picker = node("select");
          picker.setAttribute("aria-label", t[4]);
          for (const s of gaps) {
            const option = node("option", seconds(s.a) + " – " + seconds(s.b));
            option.selected = gap === s;
            picker.append(option);
          }
          picker.onchange = () => { drawRange(gaps[picker.selectedIndex]); summary.querySelector("select").focus(); };
          summary.append(picker, node("span", t[4] + " " + seconds(gap.b - gap.a)));
          return;
        }
        const start = selected.spans.find(s => s.kind === 0);
        const metric = (label, value, el = node("span")) => {
          el.append(label, node("b", value));
          summary.append(el);
        };
        metric(text.first, start ? seconds(start.a) : text.noHits);
        metric(lang === "ko" ? t[4] : text.count, gaps.length + (lang === "ko" ? "회" : ""));
        const longestLabel = longest ? button(null, "attack-uptime-longest") : node("span");
        if (longest) longestLabel.onclick = () => { drawRange(longest); summary.querySelector("select").focus(); };
        metric(t[10], seconds(longest ? longest.b - longest.a : 0), longestLabel);
      }

      full.onclick = () => drawRange(null);
      first.onclick = () => drawRange(null, true);
      for (const r of rows) {
        const { player, data } = r;
        const current = player === detail;
        const row = button(null, "attack-uptime-party");
        row.setAttribute("aria-pressed", String(current));
        const track = node("span", null, "attack-uptime-track");
        r.rail = node("span", null, "attack-uptime-rail");
        track.append(r.rail);
        const idle = data ? data.available - data.active : null;
        row.append(member(player), track,
          node("span", data ? precise.format(data.active / 1000) + text.sec : "—", "attack-uptime-active"),
          node("span", data ? seconds(idle) : "—", idle ? "attack-uptime-gap" : "attack-uptime-muted"),
          node("strong", rate(data), "attack-uptime-rate"));
        if (!data) {
          track.classList.add("missing");
          track.title = t[9];
        }
        if (current && gaps.length) {
          track.title = t[8];
          row.onkeydown = e => {
            if (!["ArrowLeft", "ArrowRight", "Enter", " "].includes(e.key) || e.target !== row) return;
            e.preventDefault();
            const i = gaps.indexOf(focus);
            drawRange(e.key === "ArrowLeft" ? gaps[Math.max(0, i - 1)] :
              e.key === "ArrowRight" ? gaps[Math.min(gaps.length - 1, i + 1)] : focus || longest);
          };
        }
        row.onclick = e => {
          if (e.target.closest(".nmask")) return;
          if (!current) {
            selectPlayer(player.actorId);
            if (!e.detail) host.querySelector('.attack-uptime-party[aria-pressed="true"]')?.focus({preventScroll:true});
            return;
          }
          if (!track.contains(e.target)) return;
          const at = atPointer(e, r.rail);
          const hit = at !== null ? segmentAt(data, at) : null;
          if (hit?.kind === 1) drawRange(hit);
        };
        track.onpointermove = track.onpointerdown = e => showProbe(e, r.rail);
        track.onpointerleave = e => { if (e.pointerType !== "touch") resetProbe(); };
        table.append(row);
      }
      table.append(ruler);
      panel.onkeydown = e => {
        if (e.key !== "Escape" || (!focus && !opening) || e.target.tagName === "SELECT") return;
        e.preventDefault();
        e.stopPropagation();
        drawRange(null);
      };
      drawRange(focus, opening);
    }
    draw();
  }
  globalThis.NotMeterAttackUptime = { model, sync };
})();
