(() => {
  "use strict";
  const labels = {
    "ko": ["심연의 재련: 루드라 챌린지","이벤트 던전","처치 일시","네임드마다 각 직업에서 가장 먼저 처치한 20명을 표시합니다. 같은 캐릭터는 최초 처치만 집계하며, 순위는 실제 처치 날짜와 시각으로 정합니다.","아직 등록된 처치 기록이 없습니다."],
    "zh-TW": ["深淵重鑄：盧德萊","活動副本","擊殺時間","每位首領依實際擊殺日期與時間，列出各職業最先擊殺的 20 名角色。每個角色只計首次擊殺。","尚無擊殺紀錄。"],
    "en": ["Abyssal Reforging: Ludra Challenge","Event dungeon","Defeated at","For each boss, the first 20 characters of each class to defeat it are ranked by the date and time of the kill. Only a character’s first kill counts.","No kills recorded yet."],
    "ja-JP": ["深淵の再錬：ルドラチャレンジ","イベントダンジョン","討伐日時","ボスごとに、討伐日時が早い順に各クラスの先着20人を表示します。キャラクターごとに初回討伐のみを集計します。","討伐記録はまだありません。"],
    "de-DE": ["Neuschmieden des Abgrunds: Ludra-Herausforderung","Event-Dungeon","Besiegt am","Pro Boss werden die ersten 20 Charaktere jeder Klasse nach Datum und Uhrzeit ihres ersten Sieges aufgeführt.","Noch keine Siege verzeichnet."],
    "fr-FR": ["Reforge abyssale : défi de Ludra","Donjon événementiel","Date de victoire","Pour chaque boss, les 20 premiers personnages de chaque classe sont classés selon la date et l’heure de leur première victoire.","Aucune victoire enregistrée."],
    "es-ES": ["Reforja abisal: desafío de Ludra","Mazmorra de evento","Fecha de la derrota","Por cada jefe se muestran los primeros 20 personajes de cada clase en derrotarlo, según la fecha y hora de su primera victoria.","Aún no hay victorias registradas."],
    "pt-BR": ["Reforja abissal: desafio de Ludra","Masmorra de evento","Data da vitória","Para cada chefe, os primeiros 20 personagens de cada classe são classificados pela data e hora da primeira vitória.","Nenhuma vitória registrada."],
    "ru-RU": ["Перековка Бездны: испытание Рудры","Событийное подземелье","Дата и время победы","Для каждого босса указаны первые 20 персонажей каждого класса в порядке даты и времени их первой победы.","Побед пока нет."],
    "th": ["หลอมใหม่แห่งห้วงลึก: ท้าทายลูดรา","ดันเจียนกิจกรรม","วันเวลาที่ปราบ","บอสแต่ละตัวจะแสดง 20 ตัวละครแรกของแต่ละอาชีพที่ปราบได้ เรียงตามวันเวลาที่ตัวละครนั้นปราบบอสได้ครั้งแรก","ยังไม่มีบันทึกการปราบบอส"],
    "vi": ["Tái rèn Vực Thẳm: Thử thách Ludra","Phó bản sự kiện","Thời điểm hạ boss","Mỗi boss hiển thị 20 nhân vật đầu tiên của mỗi lớp hạ được boss, xếp theo ngày giờ hạ boss lần đầu của từng nhân vật.","Chưa có ghi nhận hạ boss."],
  };
  const columns = {
    ko: ["평균 DPS", "최고 DPS", "평균 DPS 비교", "직업별 최초 처치 최대 20명 기준"],
    "zh-TW": ["平均 DPS", "最高 DPS", "平均 DPS 比較", "依各職業最先擊殺的最多 20 名角色計算"],
    en: ["Average DPS", "Highest DPS", "Average DPS comparison", "Based on the first 20 clears per class"],
    "ja-JP": ["平均 DPS", "最高 DPS", "平均 DPS 比較", "クラスごとの先着最大20人が対象"],
    "de-DE": ["Ø DPS", "Beste DPS", "Ø DPS im Vergleich", "Die ersten 20 Siege pro Klasse"],
    "fr-FR": ["DPS moyen", "DPS maximal", "Comparaison du DPS moyen", "Les 20 premiers personnages de chaque classe"],
    "es-ES": ["DPS medio", "DPS máximo", "Comparación del DPS medio", "Los primeros 20 personajes de cada clase"],
    "pt-BR": ["DPS médio", "DPS máximo", "Comparação do DPS médio", "Os primeiros 20 personagens de cada classe"],
    "ru-RU": ["Средний DPS", "Макс. DPS", "Сравнение среднего DPS", "Первые 20 персонажей каждого класса"],
    th: ["DPS เฉลี่ย", "DPS สูงสุด", "เปรียบเทียบ DPS เฉลี่ย", "คำนวณจาก 20 ตัวละครแรกของแต่ละอาชีพ"],
    vi: ["DPS trung bình", "DPS cao nhất", "So sánh DPS trung bình", "Tính theo tối đa 20 nhân vật đầu tiên của mỗi lớp"],
  };
  const bosses = [
    [2301071, "이격의 라후", "Isolation Specialist Rahu", "隔絕者拉胡"],
    [2301072, "심연의 날개 케투", "Abyssal Wings Ketu", "深淵翅膀凱圖"],
    [2301079, "영겁의 루드라", "Eternal Ludra", "永劫盧德萊"],
  ];
  function bossBoards(published, locale) {
    return bosses.map(([mobCode, ko, en, zh]) => ({
      jobs: published?.find(row => row.mobCode === mobCode)?.jobs || {},
      mobCode, bossName: ko, label: locale === "ko" ? ko : locale === "zh-TW" ? zh : en,
    }));
  }
  function text(locale) {
    const [name, event, time, notice, empty] = labels[locale] || labels[locale?.split("-")[0]] || labels.en;
    const [average, maximum, comparison, basis] = columns[locale] || columns[locale?.split("-")[0]] || columns.en;
    return { name, event, time, notice, empty, average, maximum, comparison, basis };
  }
  function classStandings(jobs, recordsByJob = {}) {
    const standings = jobs.map(job => {
      const clears = (recordsByJob[job.job] || []).slice(0, 20);
      const average = clears.length && clears.every(row => Number.isFinite(row.averageDps) && row.averageDps >= 0)
        ? clears.reduce((total, row) => total + row.averageDps, 0) / clears.length : null;
      const maximum = average === null ? null : Math.max(...clears.map(row => row.averageDps));
      return { ...job, average, maximum, time: clears[0]?.killDateText || "—", rank: null };
    });
    standings.sort((a, b) => (b.average ?? -1) - (a.average ?? -1));
    for (let i = 0; i < standings.length; i++) {
      const row = standings[i];
      if (row.average !== null) row.rank = i && standings[i - 1].average === row.average ? standings[i - 1].rank : i + 1;
    }
    return standings;
  }
  globalThis.NotMeterRudraChallenge = Object.freeze({ text, classStandings, bossBoards });
})();
