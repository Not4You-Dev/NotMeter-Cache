(() => {
  "use strict";
  const order = ["마도성","살성","호법성","궁성","검성","수호성","정령성","치유성","권성"];
  const labels = {
    ko:["랭킹 · 통계","직업 DPS 비교","CP 보정 · 중앙값 100 기준 직업 성능과 신뢰도","CP 보정 직업 점수","신뢰도 등급","상위 25%","초기화","제외된 직업 없음 · 전체 파티 집계","{count}개 직업 제외 · 해당 직업이 없는 파티만 집계","직업 {jobs}개 · 보스 {contents}개"],
    en:["Rankings · Statistics","Class DPS comparison","CP-adjusted class performance and reliability, with a median baseline of 100","CP-adjusted class scores","Confidence grades","Top 25%","Reset","No excluded classes · all parties","{count} excluded classes · parties without those classes","{jobs} classes · {contents} bosses"],
    "zh-TW":["排名 · 統計","職業 DPS 比較","CP 校正 · 以中位數 100 比較職業表現與樣本穩定性","CP 校正職業分數","樣本穩定性等級","前 25%","重設","未排除職業 · 全部隊伍","排除 {count} 個職業 · 僅統計不含這些職業的隊伍","{jobs} 個職業 · {contents} 個首領"],
    "ja-JP":["ランキング · 統計","クラスDPS比較","CP補正 · 中央値100を基準にクラス性能と標本の安定性を比較","CP補正クラススコア","信頼度グレード","上位25%","リセット","除外なし · 全パーティ","{count}クラス除外 · 該当クラスのいないパーティのみ","{jobs}クラス · {contents}ボス"],
    "de-DE":["Ranglisten · Statistik","Klassen-DPS im Vergleich","CP-bereinigte Klassenleistung und Stichprobenstabilität mit Median 100","CP-bereinigte Klassenwerte","Stabilitätsstufen","Obere 25%","Zurücksetzen","Keine Klassen ausgeschlossen · alle Gruppen","{count} Klassen ausgeschlossen · Gruppen ohne diese Klassen","{jobs} Klassen · {contents} Bosse"],
    "fr-FR":["Classements · Statistiques","Comparaison des DPS par classe","Performances et stabilité des échantillons corrigées des CP, médiane à 100","Scores corrigés des CP","Niveaux de fiabilité","Top 25%","Réinitialiser","Aucune classe exclue · tous les groupes","{count} classes exclues · groupes sans ces classes","{jobs} classes · {contents} boss"],
    "es-ES":["Clasificaciones · Estadísticas","Comparación de DPS por clase","Rendimiento y estabilidad de muestras ajustados por CP, con mediana 100","Puntuación ajustada por CP","Grados de fiabilidad","25% superior","Restablecer","Sin clases excluidas · todos los grupos","{count} clases excluidas · grupos sin esas clases","{jobs} clases · {contents} jefes"],
    "pt-BR":["Rankings · Estatísticas","Comparação de DPS por classe","Desempenho e estabilidade da amostra ajustados por CP, com mediana 100","Pontuação ajustada por CP","Graus de confiabilidade","Top 25%","Redefinir","Nenhuma classe excluída · todos os grupos","{count} classes excluídas · grupos sem essas classes","{jobs} classes · {contents} chefes"],
    "ru-RU":["Рейтинги · Статистика","Сравнение DPS классов","Показатели классов с поправкой на CP и устойчивость выборки, медиана 100","Оценки с поправкой на CP","Уровни надёжности","Лучшие 25%","Сбросить","Без исключений · все группы","Исключено классов: {count} · группы без них","Классов: {jobs} · боссов: {contents}"],
    vi:["Xếp hạng · Thống kê","So sánh DPS theo lớp","Hiệu suất và độ ổn định mẫu đã điều chỉnh CP, lấy trung vị 100","Điểm lớp đã điều chỉnh CP","Mức độ tin cậy","Top 25%","Đặt lại","Không loại trừ · tất cả nhóm","Loại {count} lớp · nhóm không có các lớp đó","{jobs} lớp · {contents} boss"],
  };
  const scopeLabels = {
    ko: ["한국 · 대만", "글로벌", "집계 범위", "집계 서비스", "집계 CP 기준", "최소 CP", "한국·대만은 같은 주간 캐시를 사용하고, 글로벌은 별도 표본입니다.", "최소 CP만 지정하며 상한은 없습니다.", "현재 CP {cp} 이상 전체 표본 · 파티 CP 차이 ≤100K · 기여 >10%"],
    en: ["Korea · Taiwan", "Global", "Sample scope", "Sample region", "CP threshold", "Minimum CP", "Korea and Taiwan share the weekly cache. Global uses a separate sample.", "Only minimum CP is applied. There is no upper limit.", "All samples at CP {cp}+ · party CP gap ≤100K · contribution >10%"],
    "zh-TW": ["韓國 · 台灣", "全球", "統計範圍", "統計服務區", "統計 CP 門檻", "最低 CP", "韓國和台灣共用每週快取，全球使用獨立樣本。", "只設最低 CP，沒有上限。", "目前 CP {cp} 以上的所有樣本 · 隊伍 CP 差距 ≤100K · 貢獻 >10%"],
    "ja-JP": ["韓国 · 台湾", "グローバル", "集計範囲", "集計地域", "集計CP基準", "最低CP", "韓国と台湾は週次キャッシュを共有し、グローバルは別の標本を使用します。", "最低CPのみを指定し、上限はありません。", "CP {cp}以上の全標本 · パーティー内CP差 ≤100K · 貢献度 >10%"],
    "th-TH": ["เกาหลี · ไต้หวัน", "โกลบอล", "ขอบเขตการนับ", "ภูมิภาค", "เกณฑ์ CP", "CP ขั้นต่ำ", "เกาหลีและไต้หวันใช้แคชรายสัปดาห์ร่วมกัน ส่วนโกลบอลใช้กลุ่มตัวอย่างแยก", "กำหนดเฉพาะ CP ขั้นต่ำ โดยไม่มีขีดจำกัดสูงสุด", "ตัวอย่างทั้งหมดที่ CP {cp}+ · ส่วนต่าง CP ในปาร์ตี้ ≤100K · สัดส่วนความเสียหาย >10%"],
    "de-DE": ["Korea · Taiwan", "Global", "Stichprobenbereich", "Region", "CP-Schwelle", "Mindest-CP", "Korea und Taiwan teilen sich den Wochencache. Global nutzt eine eigene Stichprobe.", "Es gilt nur der CP-Mindestwert. Es gibt keine Obergrenze.", "Alle Stichproben ab CP {cp} · CP-Abstand der Gruppe ≤100K · Schadensanteil >10%"],
    "fr-FR": ["Corée · Taïwan", "Global", "Périmètre", "Région", "Seuil de CP", "CP min.", "La Corée et Taïwan partagent le cache hebdomadaire. Global utilise un échantillon distinct.", "Seul le minimum de CP s’applique. Il n’y a pas de plafond.", "Tous les échantillons à CP {cp}+ · écart de CP du groupe ≤100K · contribution >10%"],
    "es-ES": ["Corea · Taiwán", "Global", "Ámbito", "Región", "Umbral de CP", "CP mín.", "Corea y Taiwán comparten la caché semanal. Global usa una muestra aparte.", "Solo se aplica el CP mínimo. No hay límite superior.", "Todas las muestras con CP {cp}+ · diferencia de CP del grupo ≤100K · contribución >10%"],
    "pt-BR": ["Coreia · Taiwan", "Global", "Escopo", "Região", "Limite de CP", "CP mín.", "Coreia e Taiwan compartilham o cache semanal. Global usa uma amostra separada.", "Só se aplica o CP mínimo. Não há limite máximo.", "Todas as amostras com CP {cp}+ · diferença de CP do grupo ≤100K · contribuição >10%"],
    "ru-RU": ["Корея · Тайвань", "Глобальный", "Область выборки", "Регион", "Порог CP", "Мин. CP", "Корея и Тайвань используют общий недельный кэш. У глобального региона своя выборка.", "Действует только минимум CP. Верхнего предела нет.", "Все образцы с CP {cp}+ · разброс CP в группе ≤100K · вклад >10%"],
    vi: ["Hàn Quốc · Đài Loan", "Toàn cầu", "Phạm vi", "Khu vực", "Ngưỡng CP", "CP tối thiểu", "Hàn Quốc và Đài Loan dùng chung bộ nhớ đệm tuần. Toàn cầu dùng mẫu riêng.", "Chỉ áp dụng CP tối thiểu, không có giới hạn trên.", "Mọi mẫu từ CP {cp}+ · chênh lệch CP nhóm ≤100K · đóng góp >10%"],
  };
  const resultLabels = {
    "ko": {
      captions: ["집계 지역","최소 CP","비교 기준","파티 구성"],
      exclude: "직업 제외", metrics: ["중앙값","상위 25%","상위 10%"],
      rules: [["검증된 처치만","허수아비·우루구구 1인 제외","훈련용 허수아비 제외"],["파티 CP 차이 ≤ 100K","본인 피해 기여도 10% 초과"],["보스별 두 번째 DPS","상위 3회 중 대표 기록 1건"],["직업 중앙값 100","같은 보스·10K CP별 보정"]],
      rank: "순위", job: "직업", score: "보정 점수", delta: "기준 대비", interval: "변동 범위", characters: "캐릭터", records: "대표 기록", confidence: "신뢰도", place: "{n}위",
    },
    "en": {
      captions: ["Region","Minimum CP","Compare by","Party makeup"],
      exclude: "Exclude classes", metrics: ["Median","Top 25%","Top 10%"],
      rules: [["Verified kills only","No dummies or solo Urugugu","Training dummies excluded"],["Party CP gap ≤ 100K","Personal damage share > 10%"],["2nd-best DPS per boss","One result from the top 3"],["Class median = 100","Adjusted by boss and 10K CP band"]],
      rank: "Rank", job: "Class", score: "Adjusted score", delta: "vs. median", interval: "Range", characters: "Characters", records: "Records", confidence: "Confidence", place: "#{n}",
    },
    "zh-TW": {
      captions: ["統計地區","最低 CP","比較基準","隊伍組成"],
      exclude: "排除職業", metrics: ["中位數","前 25%","前 10%"],
      rules: [["僅計已驗證的擊殺","排除稻草人及烏魯古古峽谷單人紀錄","排除訓練用稻草人"],["隊伍 CP 差距 ≤ 100K","個人傷害占比超過 10%"],["各首領次高 DPS","取前 3 次中的 1 筆代表紀錄"],["職業中位數為 100","依相同首領及每 10K CP 區間校正"]],
      rank: "排名", job: "職業", score: "校正分數", delta: "與中位數之差", interval: "波動範圍", characters: "角色數", records: "代表紀錄", confidence: "可信度", place: "第 {n} 名",
    },
    "ja-JP": {
      captions: ["集計地域","最低CP","比較基準","パーティー構成"],
      exclude: "クラス除外", metrics: ["中央値","上位25%","上位10%"],
      rules: [["検証済みの討伐のみ","カカシとウルググ峡谷のソロを除外","訓練用カカシを除外"],["パーティー内CP差 ≤ 100K","本人のダメージ貢献率が10%超"],["ボス別に2番目に高いDPS","上位3回から代表記録を1件採用"],["クラス間の中央値は100","同じボスで10K CP帯ごとに補正"]],
      rank: "順位", job: "クラス", score: "補正スコア", delta: "中央値比", interval: "変動幅", characters: "キャラ数", records: "代表記録", confidence: "信頼度", place: "{n}位",
    },
    "th-TH": {
      captions: ["ภูมิภาค","CP ขั้นต่ำ","เกณฑ์เปรียบเทียบ","สมาชิกปาร์ตี้"],
      exclude: "ยกเว้นอาชีพ", metrics: ["มัธยฐาน","สูงสุด 25%","สูงสุด 10%"],
      rules: [["นับเฉพาะการสังหารที่ยืนยันแล้ว","ไม่รวมหุ่นฝึกและอูรูกูกูแบบเดี่ยว","ไม่รวมหุ่นฝึกซ้อม"],["ส่วนต่าง CP ในปาร์ตี้ ≤ 100K","สัดส่วนความเสียหายส่วนตัวเกิน 10%"],["DPS อันดับ 2 ของแต่ละบอส","เลือก 1 สถิติจาก 3 ครั้งที่ดีที่สุด"],["มัธยฐานทุกอาชีพเท่ากับ 100","ปรับตามบอสและช่วง CP ละ 10K"]],
      rank: "อันดับ", job: "อาชีพ", score: "คะแนนปรับแล้ว", delta: "เทียบมัธยฐาน", interval: "ช่วงคะแนน", characters: "ตัวละคร", records: "สถิติที่เลือก", confidence: "ความเชื่อมั่น", place: "อันดับ {n}",
    },
    "fr-FR": {
      captions: ["Région","CP min.","Critère","Composition du groupe"],
      exclude: "Exclure des classes", metrics: ["Médiane","Top 25 %","Top 10 %"],
      rules: [["Victoires vérifiées","Hors mannequins et Urugugu en solo","Mannequins d’entraînement exclus"],["Écart de CP du groupe ≤ 100K","Part des dégâts infligés > 10 %"],["2ᵉ meilleur DPS par boss","Un résultat sur les 3 meilleurs"],["Médiane des classes à 100","Par boss et tranche de 10K CP"]],
      rank: "Rang", job: "Classe", score: "Score ajusté", delta: "Écart à la médiane", interval: "Plage", characters: "Personnages", records: "Résultats", confidence: "Fiabilité", place: "Rang {n}",
    },
    "de-DE": {
      captions: ["Region","Mindest-CP","Vergleichswert","Gruppenaufbau"],
      exclude: "Klassen ausschließen", metrics: ["Median","Obere 25 %","Obere 10 %"],
      rules: [["Nur bestätigte Siege","Ohne Puppen und Solo-Urugugu","Ohne Trainingspuppen"],["CP-Abstand in der Gruppe ≤ 100K","Eigener Schadensanteil > 10 %"],["Zweitbester DPS je Boss","Ein Wert aus den besten 3 Kämpfen"],["Klassenmedian bei 100","Je Boss und 10K-CP-Bereich"]],
      rank: "Rang", job: "Klasse", score: "Bereinigter Wert", delta: "Zum Median", interval: "Spanne", characters: "Charaktere", records: "Wertungen", confidence: "Stabilität", place: "Rang {n}",
    },
    "es-ES": {
      captions: ["Región","CP mín.","Comparar por","Composición del grupo"],
      exclude: "Excluir clases", metrics: ["Mediana","25 % superior","10 % superior"],
      rules: [["Solo bajas verificadas","Sin muñecos ni Urugugu en solitario","Sin muñecos de entrenamiento"],["Diferencia de CP del grupo ≤ 100K","Aporte de daño individual > 10 %"],["2.º mejor DPS por jefe","Un registro de los 3 mejores"],["Mediana de clases de 100","Por jefe y tramo de 10K CP"]],
      rank: "Puesto", job: "Clase", score: "Puntos ajustados", delta: "Dif. con mediana", interval: "Rango", characters: "Personajes", records: "Registros", confidence: "Fiabilidad", place: "Puesto {n}",
    },
    "pt-BR": {
      captions: ["Região","CP mín.","Comparar por","Composição do grupo"],
      exclude: "Excluir classes", metrics: ["Mediana","Top 25%","Top 10%"],
      rules: [["Só vitórias verificadas","Sem bonecos nem Urugugu solo","Sem bonecos de treinamento"],["Diferença de CP do grupo ≤ 100K","Contribuição de dano pessoal > 10%"],["2º melhor DPS por chefe","Um registro dos 3 melhores"],["Mediana das classes em 100","Por chefe e faixa de 10K CP"]],
      rank: "Posição", job: "Classe", score: "Pontos ajustados", delta: "vs. mediana", interval: "Variação", characters: "Personagens", records: "Registros", confidence: "Confiança", place: "{n}º lugar",
    },
    "vi": {
      captions: ["Khu vực","CP tối thiểu","Tiêu chí so sánh","Thành phần nhóm"],
      exclude: "Loại trừ lớp", metrics: ["Trung vị","Top 25%","Top 10%"],
      rules: [["Chỉ tính lượt hạ boss đã xác minh","Loại trừ hình nộm và Urugugu một người","Loại trừ hình nộm luyện tập"],["Chênh lệch CP nhóm ≤ 100K","Tỷ lệ sát thương cá nhân > 10%"],["DPS cao thứ 2 mỗi boss","Chọn 1 trong 3 lần tốt nhất"],["Trung vị các lớp là 100","Theo boss và từng khoảng 10K CP"]],
      rank: "Hạng", job: "Lớp", score: "Điểm hiệu chỉnh", delta: "So với trung vị", interval: "Khoảng điểm", characters: "Nhân vật", records: "Bản ghi", confidence: "Độ tin cậy", place: "Hạng {n}",
    },
    "ru-RU": {
      captions: ["Регион","Мин. CP","Критерий","Состав группы"],
      exclude: "Исключить классы", metrics: ["Медиана","Топ 25%","Топ 10%"],
      rules: [["Только проверенные победы","Без манекенов и соло в Уругугу","Без тренировочных манекенов"],["Разница CP в группе ≤ 100K","Личная доля урона > 10%"],["Второй по величине DPS на боссе","Один бой из трёх лучших"],["Медиана классов равна 100","По боссам с шагом в 10K CP"]],
      rank: "Место", job: "Класс", score: "Балл с поправкой", delta: "К медиане", interval: "Диапазон", characters: "Персонажи", records: "Записи", confidence: "Надёжность", place: "{n}-е место",
    },
  };
  const icons = {
    medal: '<svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15"></path><path d="M11 12 5.12 2.2"></path><path d="m13 12 5.88-9.8"></path><path d="M8 7h8"></path><circle cx="12" cy="17" r="5"></circle><path d="M12 18v-2h-.5"></path></svg>',
    chevron: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg>',
    gauge: '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path></svg>',
    metric: '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21v-6"></path><path d="M12 21V3"></path><path d="M19 21V9"></path></svg>',
    users: '<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><path d="M16 3.128a4 4 0 0 1 0 7.744"></path><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><circle cx="9" cy="7" r="4"></circle></svg>',
    sliders: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 5H3"></path><path d="M12 19H3"></path><path d="M14 3v4"></path><path d="M16 17v4"></path><path d="M21 12h-9"></path><path d="M21 19h-5"></path><path d="M21 5h-7"></path><path d="M8 10v4"></path><path d="M8 12H3"></path></svg>',
    globe: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.54 15H17a2 2 0 0 0-2 2v4.54"></path><path d="M7 3.34V5a3 3 0 0 0 3 3 2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17"></path><path d="M11 21.95V18a2 2 0 0 0-2-2 2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05"></path><circle cx="12" cy="12" r="10"></circle></svg>',
    calendar: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v3"></path><path d="M16 2v3"></path><rect x="3" y="3" width="18" height="18" rx="2"></rect><path d="M3 9h18"></path><path d="M8 13h.01"></path><path d="M12 13h.01"></path><path d="M16 13h.01"></path><path d="M8 17h.01"></path><path d="M12 17h.01"></path><path d="M16 17h.01"></path></svg>',
    person: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="5"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg>',
    shield: '<svg xmlns="http://www.w3.org/2000/svg" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg>',
    help: '<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5"></path><path d="M12 17h.01"></path></svg>',
    close: '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>',
  };
  let root, legacy, model, chipsSignature = "", headerLocale = "", headerRegion = "KR";
  const element = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value != null) node.textContent = value;
    return node;
  };
  const query = selector => root.querySelector(selector);
  function position(value, minimum, maximum) { return Math.max(0,Math.min(100,(Number(value)-minimum)/(maximum-minimum)*100)); }
  function metricRange(row, metric) {
    const bounds = metric === "p75Score" ? {low: row.confidenceLow, high: row.confidenceHigh}
      : metric === "p90Score" ? row.p90Range : row.p50Range;
    return bounds && Number.isFinite(bounds.low) && Number.isFinite(bounds.high) &&
      bounds.low >= 0 && bounds.high > 0 && bounds.high >= bounds.low ? bounds : null;
  }
  function comparisonRows(rows, contents, metric) {
    const eligible = [], partial = [], insufficient = [];
    for (const row of rows) {
      if (!(row.rank > 0 && Number.isFinite(row[metric]) && row[metric] > 0) || row.confidenceGrade === "insufficient") {
        insufficient.push(row);
      } else if (contents > 0 && row.contentCoverage >= Math.ceil(contents * 0.75)) {
        eligible.push(row);
      } else {
        partial.push(row);
      }
    }
    const byScore = (a, b) => b[metric] - a[metric] || b.uniqueCharacters - a.uniqueCharacters;
    return [
      ...eligible.sort(byScore).map((row, i) => ({row, rank: i + 1, insufficient: false})),
      ...partial.sort(byScore).map(row => ({row, rank: 0, insufficient: false})),
      ...insufficient.sort((a, b) => b.uniqueCharacters - a.uniqueCharacters).map(row => ({row, rank: 0, insufficient: true})),
    ];
  }
  function range(rows, metric) {
    const values = rows.flatMap(row => { const band = metricRange(row, metric); return [row[metric], band?.low, band?.high]; })
      .filter(n => Number.isFinite(n) && n > 0);
    const low = Math.min(70, ...values), high = Math.max(120, ...values);
    const span = high - low;
    const step = [10, 20, 25, 50, 100].find(size => size * 6 >= span) || Math.ceil(span / 600) * 100;
    const minimum = Math.max(0, 100 - Math.ceil((100 - low) / step) * step);
    const maximum = 100 + Math.ceil((high - 100) / step) * step;
    const ticks = [];
    for (let n = 100; n >= minimum; n -= step) ticks.unshift(n);
    for (let n = 100 + step; n <= maximum; n += step) ticks.push(n);
    return {minimum, maximum, ticks};
  }

  const metrics = ["p50Score", "p75Score", "p90Score"];
  const metricName = key => key.slice(0, 3).toUpperCase();
  const scoreText = (item, key) => !item.insufficient && item.row[key] > 0 ? item.row[key].toFixed(1) : "—";
  function interval(item, metric) {
    const band = !item.insufficient && metricRange(item.row, metric);
    return band ? `${band.low.toFixed(1)}–${band.high.toFixed(1)}` : "—";
  }
  function grade(item) {
    const value = item.insufficient ? "—" : item.row.confidenceGrade;
    const badge = element("span", `grade g-${item.insufficient ? "off" : value}`, value);
    badge.title = model.t("classPerformanceGrade", {grade: value});
    return badge;
  }
  function delta(item, metric) {
    if (item.insufficient) return element("span", "delta mono", "—");
    const diff = item.row[metric] - 100;
    return element("span", `delta mono ${diff >= 0 ? "up" : "dn"}`, `${diff >= 0 ? "+" : ""}${diff.toFixed(1)}%`);
  }
  function jobIcon(name, size) {
    const icon = element("img");
    icon.src = `./assets/jobs/${encodeURIComponent(name)}.png`;
    icon.alt = "";
    icon.width = icon.height = size;
    return icon;
  }
  function jobButton(name, cls) {
    const button = element("button", cls);
    button.type = "button";
    button.dataset.jobName = name;
    return button;
  }
  function podium(item, metric, copy) {
    const {row, rank} = item;
    const seat = jobButton(row.jobName, `gu-seat gu-seat-${rank}`);
    const title = element("span", "gu-title");
    title.innerHTML = icons.medal;
    title.append(element("b", "", copy.place.replace("{n}", rank)));
    const token = element("span", "gu-token");
    token.append(jobIcon(row.jobName, 96));
    const bio = element("span", "gu-bio");
    const name = element("strong", "", model.jobName(row.jobName));
    name.append(grade(item));
    bio.append(name, element("b", "mono", scoreText(item, metric)), delta(item, metric));
    seat.append(title, token, bio);
    return seat;
  }
  function createRow(item, metric, contents) {
    const {row, rank, insufficient} = item;
    const button = jobButton(row.jobName, "gu-line gu-job perf-row");
    const identity = element("span", "identity");
    identity.append(jobIcon(row.jobName, 34), element("b", "", model.jobName(row.jobName)));
    const score = element("span", "pr-score");
    score.append(element("b", "mono", scoreText(item, metric)));
    const count = model.service === "Global" ? row.sampleCount : row.uniqueCharacters;
    const arrow = element("span", "gu-arrow");
    arrow.innerHTML = icons.chevron;
    button.append(element("span", "pr-rank rank mono" + (rank && rank <= 3 ? " top" : ""), rank || "—"),
      identity, score, delta(item, metric), element("span", "mono", interval(item, metric)),
      element("span", "mono", count?.toLocaleString(model.locale) ?? "—"), grade(item), arrow);
    if (!rank) {
      const reason = insufficient ? model.exclusionReasons(row, contents).join(" · ") || model.t("classPerformanceInsufficient")
        : `${model.t("classPerformancePartial")} · ${row.contentCoverage}/${contents}`;
      button.append(element("span", "pr-meta", reason));
    }
    return button;
  }
  function renderChart(metric, contents, copy) {
    const leaders = model.rows.filter(item => !item.insufficient && item.rank >= 1 && item.rank <= 3);
    const hero = query(".gu-hero");
    hero.hidden = !leaders.length;
    hero.replaceChildren(...leaders.map(item => podium(item, metric, copy)));
    query(".perf-rows").replaceChildren(...model.rows.map(item => createRow(item, metric, contents)));
    query(".gu-head").hidden = !model.rows.length;
  }
  function showDetails(item, copy) {
    const {row, rank, insufficient} = item;
    const {t, locale, metric} = model;
    const name = model.jobName(row.jobName);
    const title = query(".detail h2");
    title.replaceChildren(jobIcon(row.jobName, 36), element("span", "", rank ? copy.place.replace("{n}", rank) + " · " + name : name), grade(item));
    query(".detail-metrics").replaceChildren(...metrics.map((key, i) => {
      const cell = element("div", key === metric ? "active" : "");
      cell.append(element("span", "", metricName(key) + " " + copy.metrics[i]), element("b", "mono", scoreText(item, key)));
      return cell;
    }));
    const total = model.selectedSnapshot?.totalContentCount || 0;
    const details = [
      insufficient && (model.exclusionReasons(row, total).join(" · ") || t("classPerformanceInsufficient")),
      !rank && !insufficient && t("classPerformancePartial"),
      !insufficient && `${metricName(metric)} ${copy.interval} · ${interval(item, metric)}`,
      t("classPerformanceCoverage", {value: row.contentCoverage, total}),
      model.service !== "Global" && row.uniqueCharacters != null && t("classPerformanceCharacters", {value:row.uniqueCharacters.toLocaleString(locale)}),
      row.sampleCount != null && t("classPerformanceSamples", {value:row.sampleCount.toLocaleString(locale)}),
    ];
    query(".detail-info").replaceChildren(...details.filter(Boolean).map(text => element("p","",text)));
    query(".detail").showModal();
  }
  function action(selector) { legacy.querySelector(selector)?.click(); }
  function thresholdLabel(service, cp) {
    return `${cp}${service === "Global" ? "K" : "M"}`;
  }
  function renderScope(locale, service, cp) {
    const [domestic, global, scope, , , , regionHelp, minimumHelp, status] = scopeLabels[locale] || scopeLabels.en;
    const {captions} = resultLabels[locale] || resultLabels.en;
    root.querySelectorAll(".gu-caption span").forEach((node, i) => node.textContent = captions[i]);
    root.querySelectorAll(".gu-region button").forEach(button => {
      button.textContent = button.dataset.service === "Global" ? global : locale === "ko" ? "한국·대만" : domestic;
      button.setAttribute("aria-pressed", String(button.dataset.service === service));
    });
    const options = query(".gu-cp .gu-choices");
    if (options.dataset.service !== service || options.lang !== locale) {
      options.lang = locale;
      options.dataset.service = service;
      const choices = legacy.querySelectorAll("[data-performance-minimum-cp]:not([hidden])");
      options.replaceChildren(...Array.from(choices, source => {
        const button = element("button", "mono", source.textContent.trim());
        button.type = "button";
        button.dataset.cp = source.dataset.performanceMinimumCp;
        return button;
      }));
    }
    for (const button of options.children) button.setAttribute("aria-pressed", String(Number(button.dataset.cp) === cp * 1000));
    query(".gu-region").title = regionHelp;
    query(".gu-cp").title = minimumHelp;
    query(".gu-controls").setAttribute("aria-label", scope);
    query(".gu-rules").title = status.replace("{cp}", thresholdLabel(service, cp));
  }

  function renderScoreChart(metric, ui) {
    const chart = query(".gu-chart");
    const items = model.rows.filter(item => item.rank > 0 && !item.insufficient);
    const bars = query(".gu-bars");
    chart.hidden = items.length === 0;
    if (chart.hidden) {
      bars.replaceChildren();
      return;
    }

    const {minimum, maximum, ticks} = range(items.map(item => item.row), metric);
    const at = score => position(score, minimum, maximum);
    const base = at(100);
    const hasRange = items.some(item => metricRange(item.row, metric));
    query(".gu-chart-title").textContent = metricName(metric) + " " + ui.score;
    query(".gu-baseline").textContent = model.t("classPerformanceBaseline");
    query(".gu-legend").hidden = !hasRange;
    query(".gu-legend span").textContent = ui.interval;
    query(".gu-axis").replaceChildren(...ticks.map(value => {
      const tick = element("span", value === 100 ? "gu-tick mono base" : "gu-tick mono");
      tick.style.setProperty("--tick", at(value) + "%");
      tick.append(element("span", "", value));
      return tick;
    }));
    bars.replaceChildren(...items.map(item => {
      const {row} = item;
      const score = row[metric];
      const value = at(score);
      const band = metricRange(row, metric);
      const name = model.jobName(row.jobName);
      const label = scoreText(item, metric);
      const direction = score > 100 ? "above" : score < 100 ? "below" : "equal";
      const bar = jobButton(row.jobName, "gu-bar " + direction);
      const identity = element("span", "gu-bar-name");
      identity.append(jobIcon(row.jobName, 24), element("b", "", name));
      const plot = element("span", "gu-track");
      const stick = element("span", "gu-stick");
      stick.style.setProperty("--start", Math.min(base, value) + "%");
      stick.style.setProperty("--span", Math.abs(value - base) + "%");
      plot.append(stick);
      let edge = value;
      if (band) {
        const line = element("span", "gu-whisker");
        line.style.setProperty("--start", at(band.low) + "%");
        line.style.setProperty("--span", (at(band.high) - at(band.low)) + "%");
        plot.append(line);
        edge = score < 100 ? Math.min(value, at(band.low)) : Math.max(value, at(band.high));
      }
      const number = element("b", "gu-bar-score mono", label);
      number.style.setProperty("--edge", edge + "%");
      bar.title = [name, metricName(metric) + " " + label, band && ui.interval + " " + interval(item, metric)].filter(Boolean).join(" · ");
      bar.setAttribute("aria-label", bar.title);
      bar.setAttribute("aria-haspopup", "dialog");
      bar.append(identity, plot, number);
      return bar;
    }));
  }

  function setSearchOpen(open) {
    document.body.classList.toggle("performance-search-open",open);
    query('[data-action="search-scope"]').setAttribute("aria-expanded",String(open));
  }
  function header() {
    const n=element("header","hd");
    n.innerHTML=`<div class="hd-row1"><div class="hd-in"><a class="nm-logo" href="./"><img src="./assets/notmeter-icon.png" alt=""><span>NotMeter</span></a><form class="hs" role="search"><button type="button" class="hs-scope-btn" data-action="search-scope"><b>한국</b><span class="hs-dot"></span><span class="all-servers">전체 서버</span><span class="caret"></span></button><span class="glass"></span><input type="search" maxlength="20" placeholder="캐릭터 이름 검색" aria-label="캐릭터 이름 검색"><kbd>/</kbd></form><span class="hd-sp"></span><span class="hd-clock mono"><i class="nv-live"></i><time></time><small>KST</small></span><div class="hd-region"><button type="button" data-header-region="KR">한국</button><button type="button" data-header-region="TW">대만</button><button type="button" data-header-region="GL">글로벌</button></div><div class="hd-pop"><span class="globe"></span><select aria-label="Language"></select><span class="caret"></span></div><button type="button" class="nv-all" data-action="menu"><span class="nv-grid"><i></i><i></i><i></i><i></i></span><span class="all-menu-label">전체 메뉴</span></button><button type="button" class="hd-dl" data-action="download">미터기 다운로드</button><button type="button" class="hd-burger" data-action="menu" aria-label="전체 메뉴"><i></i><i></i><i></i></button></div></div><div class="hd-row2"><nav class="hd-in" aria-label="주 메뉴"></nav></div><div class="header-region-menu" hidden><button type="button" data-header-region="KR">한국 · 전체 서버</button><button type="button" data-header-region="TW">대만 · 전체 서버</button><button type="button" data-header-region="GL">글로벌 · 전체 서버</button></div><div class="all-menu-sheet" hidden></div>`;
    n.querySelector("form").addEventListener("submit",event=>{
      event.preventDefault();const input=document.getElementById("character-search-input");input.value=n.querySelector("input").value;
      input.dispatchEvent(new Event("input",{bubbles:true}));setSearchOpen(true);
      document.getElementById("character-search-form").requestSubmit();
    });
    n.querySelector(".header-region-menu").remove();
    const language=element("button","language-trigger");language.type="button";language.dataset.action="language";language.setAttribute("aria-expanded","false");
    language.append(element("span","language-label"),n.querySelector(".hd-pop > .caret"));n.querySelector("select").replaceWith(language);
    const menu=element("div","language-menu");menu.hidden=true;n.querySelector(".hd-pop").append(menu);
    return n;
  }
  function syncHeader(locale) {
    const ko=locale==="ko";
    if(headerLocale!==locale) {
      headerLocale=locale;
      const groups=[['랭킹 · 통계',[['ranking','던전 랭킹','bars'],['class-top10','직업 종합 TOP 10','stack'],['class-performance','직업 DPS 비교','dot-line'],['boss-resistance','보스 저항','shield']]],['빌드 · 도구',[['setup-guide','세팅 가이드','grid'],['stat-efficiency','스탯 효율 계산기','plus'],['pet-tracker','펫 트래커','paw']]],['실시간',[['field-boss','필드보스','diamond'],['artifact','아티팩트','square']]],['커뮤니티',[['meter-sharing','미터 공유','pair']]]];
      const ids={'class-top10':'class-top10-button','class-performance':'class-performance-button','boss-resistance':'boss-resistance-button','setup-guide':'contribution-button','stat-efficiency':'stat-efficiency-button','pet-tracker':'pet-tracker-button','field-boss':'field-boss-button','artifact':'artifact-button','meter-sharing':'optimization-button'};
      const nav=query(".hd-row2 nav");nav.replaceChildren();
      groups.forEach(([group,items],index)=>{
        const section=element("div","nv-group"),title=element("div","nv-glabel",ko?group:(index===2?model.t("navigationCommunity"):model.t(["navigationRankings","navigationBuilds","navigationCommunity","navigationCommunity"][index])));const links=element("div","nv-items");
        items.forEach(([id,name,glyph])=>{const link=element("a",`nv${id==="class-performance"?" on":""}`);link.href=id==="pet-tracker"?"./pet-tracker.html":`./?view=${id}`;
          const icon=element("span",`nv-ic nv-${glyph}`);icon.setAttribute("aria-hidden","true");icon.append(element("i"),element("i"),element("i"));
          const text=ko?name:id==="class-performance"?(labels[locale]||labels.en)[1]:document.getElementById(ids[id])?.textContent.replace(/NEW/g,"").trim()||model.t("backToRanking");
          if(glyph==="grid")icon.append(element("i"));
          if(id==="class-performance")link.setAttribute("aria-current","page");
          link.append(icon,document.createTextNode(text));if(["field-boss","artifact"].includes(id))link.append(element("i","nv-live"));links.append(link);
        });section.append(title,links);nav.append(section);
      });
      query(".all-menu-sheet").replaceChildren(...Array.from(nav.children).map(n=>n.cloneNode(true)));
      for(const original of document.querySelectorAll('.topbar .service-links a')) {
        const target=new URL(original.href);
        if([...root.querySelectorAll('.all-menu-sheet a')].some(a=>{const existing=new URL(a.href);return existing.pathname===target.pathname&&existing.searchParams.get("view")===target.searchParams.get("view");}))continue;
        const link=element("a","nv",original.querySelector(".service-link-label")?.textContent||original.textContent.trim());link.href=original.getAttribute("href");
        if(original.target){link.target=original.target;link.rel=original.rel;}
        query(".all-menu-sheet .nv-group:last-child .nv-items").append(link);
      }
      const original=document.getElementById("language-button");query(".language-menu").replaceChildren(...Array.from(original.options).map(option=>{const button=element("button",option.value===locale?"on":"",option.textContent);button.type="button";button.dataset.locale=option.value;button.setAttribute("aria-pressed",String(option.value===locale));return button;}));query(".language-label").textContent=original.selectedOptions[0]?.textContent;
      query(".hs input").placeholder=ko?"캐릭터 이름 검색":document.getElementById("character-search-input").placeholder;
      query(".hs input").setAttribute("aria-label",query(".hs input").placeholder);
      for(const [region,selector] of [["KR",'[data-character-region="kr"]'],["TW",'[data-character-region="tw"]'],["GL",'#character-global-region-label']])query(`.hd-region [data-header-region="${region}"]`).textContent=region==="GL"?document.querySelector(selector).textContent:document.querySelector(selector).closest("label").querySelector("[data-region-name]").textContent;
      query(".all-servers").textContent=ko?"전체 서버":"All servers";query(".all-menu-label").textContent=ko?"전체 메뉴":"All menus";query(".hd-dl").textContent=ko?"미터기 다운로드":"Download NotMeter";
    }
    const active=model.service==="Global"?"GL":headerRegion==="TW"?"TW":"KR";
    headerRegion=active;root.querySelectorAll('[data-header-region]').forEach(n=>n.classList.toggle("on",n.dataset.headerRegion===active));
    const selected=document.querySelector('#character-search-regions input:checked');
    query(".hs-scope-btn b").textContent=selected?.closest("label")?.querySelector("[data-region-name]")?.textContent||"KR";
    query(".all-servers").textContent=document.getElementById("character-global-server-value")?.textContent||(ko?"전체 서버":"All servers");
    query(".hd-clock time").textContent=new Date().toLocaleTimeString("ko-KR",{hour12:false,timeZone:"Asia/Seoul"});
  }
  function fonts() {
    if(!document.body.classList.contains("class-performance-view")) return;
    for(const [id,href] of [["performance-renewal-sans","https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"],["performance-renewal-mono","https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap"]]) {
      if(document.getElementById(id)) continue;
      const link=element("link"); link.id=id; link.rel="stylesheet"; link.href=href; document.head.append(link);
    }
  }
  function mount() {
    const surface=document.getElementById("class-performance-surface");
    if(!surface||surface.querySelector("notmeter-performance")) return;
    legacy=element("div"); legacy.dataset.performanceLegacy="";
    legacy.append(...surface.childNodes);
    const host=element("notmeter-performance"); root=host.attachShadow({mode:"open"});
    root.innerHTML = `<link rel="stylesheet" href="./assets/class-performance-renewal.css?v=20261222-class-graph">
      <div class="nm-wrap gu-body">
        <div class="gu-top"><h1></h1><span>${icons.calendar}<span class="sub"></span></span></div>
        <aside class="warning" hidden></aside>
        <div class="gu-controls" role="group">
          <div class="gu-field gu-region" role="group" aria-labelledby="region-label">
            <div class="gu-caption" id="region-label">${icons.globe}<span></span></div>
            <div class="gu-choices">
              <button type="button" data-service="KR/TW"></button>
              <button type="button" data-service="Global"></button>
            </div>
          </div>
          <div class="gu-field gu-cp" role="group" aria-labelledby="cp-label">
            <div class="gu-caption" id="cp-label">${icons.gauge}<span></span></div>
            <div class="gu-choices"></div>
          </div>
          <div class="gu-field gu-metric" role="group" aria-labelledby="metric-label">
            <div class="gu-caption" id="metric-label">${icons.metric}<span></span></div>
            <div class="gu-choices">${metrics.map(key => `<button type="button" data-metric="${key}"><i class="mono">${metricName(key)}</i><span></span></button>`).join("")}</div>
          </div>
          <div class="gu-field gu-party-filter" role="group" aria-labelledby="party-label">
            <div class="gu-caption" id="party-label">${icons.users}<span></span></div>
            <button type="button" class="gu-ex" data-action="exclude" aria-haspopup="dialog">${icons.sliders}<span></span><b class="mono" hidden></b></button>
          </div>
        </div>
        <button type="button" class="gu-rules" data-action="rules" aria-haspopup="dialog">
          <span><i class="gu-check">${icons.shield}</i><span><b></b><small></small></span></span>
          ${icons.chevron}
          <span><i class="gu-party">${icons.person.repeat(3)}</i><span><b></b><small></small></span></span>
          ${icons.chevron}
          <span><i class="gu-best" aria-hidden="true"><em>1</em><em>2</em><em>3</em></i><span><b></b><small></small></span></span>
          ${icons.chevron}
          <span><i class="gu-notch" aria-hidden="true"><em>100</em></i><span><b></b><small></small></span></span>
        </button>
        <div class="gu-hero" hidden></div>
        <details class="gu-chart" open hidden>
          <summary>
            <b class="gu-chart-title"></b>
            <span class="gu-baseline"></span>
            <span class="gu-legend"><i aria-hidden="true"></i><span></span></span>
            ${icons.chevron}
          </summary>
          <div class="gu-plot">
            <div class="gu-axis" aria-hidden="true"></div>
            <div class="gu-bars"></div>
          </div>
        </details>
        <section class="gu-results">
          <div class="gu-line gu-head"><span></span><span></span><span></span><span></span><span></span><span></span>
            <button type="button" data-action="rules" aria-haspopup="dialog"><span></span>${icons.help}</button><span class="gu-arrow"></span>
          </div>
          <div class="perf-rows"></div>
          <div class="empty" role="status"></div>
        </section>
        <p class="foot-note"></p>
        <dialog class="exclusions" aria-labelledby="exclude-title">
          <div class="dialog-top"><h2 id="exclude-title"></h2><button type="button" data-action="close">${icons.close}</button></div>
          <p></p><div class="ex-grid"></div><div class="ex-status"><span role="status"></span><button type="button" data-action="reset"></button></div>
        </dialog>
        <dialog class="method" aria-labelledby="method-title">
          <div class="dialog-top"><h2 id="method-title"></h2><button type="button" data-action="close">${icons.close}</button></div>
          <div class="steps"></div>
          <section class="confidence"><h4></h4><div class="grades"></div><p class="tiny"></p></section>
          <details class="method-details"><summary></summary><div></div></details>
        </dialog>
        <dialog class="detail" aria-labelledby="detail-title">
          <div class="dialog-top"><h2 id="detail-title"></h2><button type="button" data-action="close">${icons.close}</button></div>
          <div class="detail-metrics"></div><div class="detail-info"></div>
        </dialog>
      </div>`;
    for (const dialog of root.querySelectorAll("dialog")) {
      dialog.addEventListener("click", event => {
        if (event.target !== dialog) return;
        const box = dialog.getBoundingClientRect();
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
      });
    }


    const ownHeader = !document.getElementById("homepage-redesign");
    if (ownHeader) root.prepend(element("div","nm-ambient"),header());
    root.addEventListener("click",event=>{
      const button=event.target.closest("button"); if(!button) return;
      if(button.dataset.action==="download") document.getElementById("download-button").click();
      if(button.dataset.action==="menu") {const menu=query(".all-menu-sheet");menu.hidden=!menu.hidden;button.setAttribute("aria-expanded",String(!menu.hidden));}
      if(button.dataset.action==="language") {const menu=query(".language-menu");menu.hidden=!menu.hidden;button.setAttribute("aria-expanded",String(!menu.hidden));}
      if(button.dataset.locale) {const original=document.getElementById("language-button");original.value=button.dataset.locale;original.dispatchEvent(new Event("change",{bubbles:true}));query(".language-menu").hidden=true;query('[data-action="language"]').setAttribute("aria-expanded","false");}
      if(button.dataset.action==="search-scope") setSearchOpen(!document.body.classList.contains("performance-search-open"));
      if(button.dataset.headerRegion) {headerRegion=button.dataset.headerRegion;action(`[data-performance-service="${headerRegion==="GL"?"Global":"KR/TW"}"]`);syncHeader(model.locale);}
      if(button.dataset.action==="reset") action("#class-performance-composition-reset");
      if (button.dataset.service && button.dataset.service !== model.service) action(`[data-performance-service="${button.dataset.service}"]`);
      if (button.dataset.cp && Number(button.dataset.cp) !== model.minimumCombatPower) action(`[data-performance-minimum-cp="${button.dataset.cp}"]`);
      if(button.dataset.metric) action(`[data-performance-metric="${button.dataset.metric}"]`);
      if(button.dataset.job) action(`[data-composition-job="${button.dataset.job}"]`);
      if (button.dataset.action === "exclude") query(".exclusions").showModal();
      if (button.dataset.action === "rules") query(".method").showModal();
      if (button.dataset.action === "close") button.closest("dialog").close();
      if (button.dataset.jobName) {
        const item = model.rows.find(({row}) => row.jobName === button.dataset.jobName);
        if (item) showDetails(item, resultLabels[model.locale] || resultLabels.en);
      }
    });
    if (ownHeader) document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      setSearchOpen(false);
      query(".all-menu-sheet").hidden = query(".language-menu").hidden = true;
      root.querySelectorAll('[aria-expanded="true"]').forEach(node => node.setAttribute("aria-expanded","false"));
    });
    if (ownHeader) document.addEventListener("click",event=>{if(!event.composedPath().some(n=>n===host||n.id==="global-character-search"))setSearchOpen(false);});
    if (ownHeader) document.getElementById("character-search-regions").addEventListener("change",()=>syncHeader(model.locale));
    if (ownHeader) document.getElementById("character-search-input").addEventListener("input",event=>{query(".hs input").value=event.target.value;});
    if (ownHeader) new MutationObserver(()=>{if(model)syncHeader(model.locale);}).observe(document.getElementById("character-global-server-value"),{childList:true,characterData:true,subtree:true});
    surface.append(host,legacy);
    setInterval(()=>{if(document.body.classList.contains("class-performance-view")&&query(".hd-clock time"))query(".hd-clock time").textContent=new Date().toLocaleTimeString("ko-KR",{hour12:false,timeZone:"Asia/Seoul"});},1000);
  }
  function render(next) {
    if(!root) mount(); if(!root) return;
    const previous = model;
    model=next;
    const {t,locale,jobs,metric,exclusionMask}=model;
    const localeChanged = previous?.locale !== locale;
    const scopeChanged = localeChanged || previous?.service !== model.service || previous?.minimumCombatPower !== model.minimumCombatPower;
    const copy=labels[locale]||labels.en, ko=locale==="ko";
    fonts();
    if (query(".hd")) syncHeader(locale);
    const cp=model.minimumCombatPower/1000;
    if (scopeChanged) renderScope(locale, model.service, cp);
    const steps=ko?[["검증된 처치 기록만",`CP ${thresholdLabel(model.service, cp)} 이상 던전 처치 기록. 상한 없음. 훈련용 허수아비 제외.`],["파티 표본 필터","파티원과 CP가 모두 확인되어야 하며 파티 CP 차이 100K 이하, 캐릭터 피해 기여 10% 초과."],["대표 기록 1개","보스별 상위 3개 기록 중 두 번째 DPS를 사용. 같은 전투 재전송은 중복 집계하지 않음."],["같은 조건끼리 비교","같은 보스, 10K CP 구간에서 비교하고 직업 간 중앙값을 100으로 맞춰 CP 차이를 줄입니다."]]:[[t("classPerformanceCpTitle"),legacy.querySelector("#class-performance-cp-text").textContent],[t("classPerformancePartyTitle"),t("classPerformancePartyText")],[t("classPerformanceDedupeTitle"),t("classPerformanceDedupeText")],[t("classPerformanceTrustTitle"),t("classPerformanceTrustText")]];
    if (ko && model.service !== "Global") steps[0][1] += " " + t("classPerformanceSoloExcluded");
    if(scopeChanged) query(".steps").replaceChildren(...steps.map(([title,body],i)=>{const n=element("article","step");n.append(element("span","step-n mono",String(i+1).padStart(2,"0")),element("b","",title),element("p","",body));return n;}));
    const global = model.service === "Global";
    const ui = resultLabels[locale] || resultLabels.en;
    const period = model.periodLabel || t("thisWeek");
    query(".sub").textContent = period;
    query(".sub").title = legacy.querySelector("#class-performance-summary").textContent;
    query(".gu-top h1").textContent = copy[1];
    query(".method h2").textContent = copy[3];
    root.querySelectorAll('[data-action="close"]').forEach(button => button.setAttribute("aria-label", t("closeAria")));
    root.querySelectorAll(".gu-rules > span").forEach((step, index) => {
      step.querySelector("b").textContent = ui.rules[index][0];
      step.querySelector("small").textContent = ui.rules[index][global && index === 0 ? 2 : 1];
    });
    root.querySelectorAll("[data-metric]").forEach((button, i) => {
      button.querySelector("span").textContent = ui.metrics[i];
      button.setAttribute("aria-pressed", String(button.dataset.metric === metric));
      button.setAttribute("aria-label", metricName(button.dataset.metric) + " " + ui.metrics[i]);
      button.title = t(`classPerformance${metricName(button.dataset.metric)}Text`);
    });
    const columns = [ui.rank, ui.job, metricName(metric) + " " + ui.score, ui.delta, ui.interval, global ? ui.records : ui.characters, ui.confidence];
    root.querySelectorAll(".gu-head > span:not(:last-child), .gu-head button span").forEach((span, i) => span.textContent = columns[i]);
    renderScoreChart(metric, ui);
    renderChart(metric, model.selectedSnapshot?.totalContentCount || 0, ui);
    query(".empty").hidden = model.available && model.rows.some(item => !item.insufficient);
    query(".empty").textContent = t(!model.available ? "classPerformancePending" : "classPerformanceEmpty");
    query(".foot-note").textContent = [model.partialWeek && t("classPerformancePartialWeek"), t("classPerformanceCoveragePolicy"), t("classPerformanceFormulaText")].filter(Boolean).join(" ");


    query(".exclusions h2").textContent=t("classPerformanceCompositionTitle");query(".exclusions > p").textContent=ko?"선택한 직업이 하나도 없는 파티만으로 다시 계산합니다.":t("classPerformanceCompositionText");
    const signature=locale+jobs.join("|");
    if(chipsSignature!==signature){chipsSignature=signature;query(".ex-grid").replaceChildren(...order.filter(job=>jobs.includes(job)).map(job=>{const b=element("button","ex-chip"),img=element("img");b.type="button";b.dataset.job=String(jobs.indexOf(job));img.src=`./assets/jobs/${encodeURIComponent(job)}.png`;img.alt="";b.append(img,document.createTextNode(model.jobName(job)),element("span","chk"));return b;}));}
    root.querySelectorAll('[data-job]').forEach(n=>{const active=(exclusionMask&(1<<Number(n.dataset.job)))!==0;n.classList.toggle("on",active);n.setAttribute("aria-pressed",String(active));n.setAttribute("aria-label",t("classPerformanceCompositionExcludeJob",{job:model.jobName(jobs[Number(n.dataset.job)])}));});
    const count=jobs.filter((_,i)=>(exclusionMask&(1<<i))!==0).length;
    query(".gu-ex span").textContent = ui.exclude;
    query(".gu-ex b").hidden = !count;
    query(".gu-ex b").textContent = count || "";
    query(".ex-status span").textContent=count?copy[8].replace("{count}",String(count)):copy[7];query('[data-action="reset"]').hidden=count===0;query('[data-action="reset"]').textContent=copy[6];query(".ex-status").title=legacy.querySelector("#class-performance-composition-status").textContent;
    query(".confidence h4").textContent=copy[4];
    const descriptions=ko?["고유 캐릭터 250+ · 커버리지 75%+ · 보스 6+ · 변동 ±4%","100+ · 50%+ · 4+ · ±7%","40+ · 3+ · ±12%","조건 미달 · 순위에서 제외"]:[t("classPerformanceGradeAText"),t("classPerformanceGradeBText"),t("classPerformanceGradeCText"),t("classPerformanceGradeOffText")];
    if(localeChanged) query(".grades").replaceChildren(...["A","B","C","—"].map((g,i)=>{const n=element("div","gr");n.append(element("em",`grade g-${g==="—"?"off":g}`,g),element("span","",descriptions[i]));return n;}));
    const pooled = model.snapshot?.rankingBasis?.split(";").includes("matched_sparse_boss_pool");
    query(".tiny").textContent=[t("classPerformanceConfidenceNote"), pooled && t("classPerformanceSparsePool")].filter(Boolean).join(" ");
    query(".tiny").title=t("classPerformanceConfidenceNote");
    query(".method-details summary").textContent=t("classPerformanceNoticeTitle");
    if(scopeChanged || previous?.partialWeek !== model.partialWeek) query(".method-details > div").replaceChildren(...[legacy.querySelector("#class-performance-notice-text").textContent,t("classPerformanceConfidenceNote"),t("classPerformanceCellGateText"),t("classPerformanceCombineText")].map(s=>element("p","",s)));
    const warning=legacy.querySelector("#class-performance-progression-warning");query(".warning").hidden=warning.hidden;query(".warning").textContent=warning.textContent.trim();
  }
  globalThis.NotMeterClassPerformanceRenewal=Object.freeze({render,range,position,metricRange,comparisonRows});
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",mount,{once:true}); else mount();
})();
