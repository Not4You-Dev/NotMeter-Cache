(() => {
  'use strict';
  const words = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ['주신을 선택하고 노드를 눌러 효과를 확인하세요.', '활성', '미활성', '시작점', '선택한 노드', '스킬', '스탯', '활성 효과', '보드 전체', '크게 보기', '닫기', '보드를 불러오는 중…', '보드를 불러오지 못했습니다.', '다시 시도', '공개된 데바니온 정보가 없습니다.', '아직 개방되지 않은 보드입니다.', '활성화된 효과가 없습니다.', '공식 공개 정보 기준 · 캐릭터의 현재 보드', '이 보드', '노드', '화면 맞춤', '확대', '축소'],
    en: ['Choose a board, then select a node to inspect its effects.', 'Active', 'Inactive', 'Starting point', 'Selected node', 'Skills', 'Stats', 'Active effects', 'All nodes', 'Expand board', 'Close', 'Loading board…', 'Could not load this board.', 'Try again', 'No public Daevanion information.', 'This board has not been unlocked.', 'No active effects.', 'Official public data · Current character board', 'This board', 'nodes', 'Fit to view', 'Zoom in', 'Zoom out'],
    'zh-TW': ['選擇主神，點選節點查看效果。', '已啟用', '未啟用', '起點', '選取的節點', '技能', '能力值', '已啟用效果', '全部節點', '放大檢視', '關閉', '正在載入面板…', '無法載入此面板。', '重試', '暫無公開的守護力資訊。', '此面板尚未開放。', '沒有已啟用效果。', '官方公開資料 · 角色目前的面板', '此面板', '節點', '符合畫面', '放大', '縮小'],
    'ja-JP': ['主神を選び、ノードを押すと効果を確認できます。', '有効', '無効', '開始点', '選択したノード', 'スキル', 'ステータス', '有効な効果', 'すべてのノード', '拡大表示', '閉じる', 'ボードを読み込み中…', 'ボードを読み込めませんでした。', '再試行', '公開されている情報がありません。', 'このボードは未開放です。', '有効な効果はありません。', '公式公開情報 · 現在のキャラクターのボード', 'このボード', 'ノード', '画面に合わせる', '拡大', '縮小'],
    'de-DE': ['Wähle ein Brett und einen Knoten, um seine Effekte zu sehen.', 'Aktiv', 'Inaktiv', 'Startpunkt', 'Gewählter Knoten', 'Skills', 'Werte', 'Aktive Effekte', 'Alle Knoten', 'Brett vergrößern', 'Schließen', 'Brett wird geladen…', 'Dieses Brett konnte nicht geladen werden.', 'Erneut versuchen', 'Keine öffentlichen Daevanion-Daten.', 'Dieses Brett ist noch nicht freigeschaltet.', 'Keine aktiven Effekte.', 'Öffentliche offizielle Daten · Aktuelles Charakterbrett', 'Dieses Brett', 'Knoten', 'Ansicht anpassen', 'Vergrößern', 'Verkleinern'],
    'fr-FR': ['Choisissez un plateau, puis un nœud pour voir ses effets.', 'Actif', 'Inactif', 'Point de départ', 'Nœud sélectionné', 'Compétences', 'Statistiques', 'Effets actifs', 'Tous les nœuds', 'Agrandir le plateau', 'Fermer', 'Chargement du plateau…', 'Impossible de charger ce plateau.', 'Réessayer', 'Aucune donnée publique de Daevanion.', 'Ce plateau n’est pas encore débloqué.', 'Aucun effet actif.', 'Données officielles publiques · Plateau actuel du personnage', 'Ce plateau', 'nœuds', 'Ajuster à la vue', 'Agrandir', 'Réduire'],
    'es-ES': ['Elige un tablero y selecciona un nodo para ver sus efectos.', 'Activo', 'Inactivo', 'Punto de inicio', 'Nodo seleccionado', 'Habilidades', 'Estadísticas', 'Efectos activos', 'Todos los nodos', 'Ampliar tablero', 'Cerrar', 'Cargando tablero…', 'No se pudo cargar este tablero.', 'Reintentar', 'No hay datos públicos de Daevanion.', 'Este tablero aún no está desbloqueado.', 'No hay efectos activos.', 'Datos públicos oficiales · Tablero actual del personaje', 'Este tablero', 'nodos', 'Ajustar a la vista', 'Acercar', 'Alejar'],
    'pt-BR': ['Escolha um tabuleiro e selecione um nó para ver seus efeitos.', 'Ativo', 'Inativo', 'Ponto inicial', 'Nó selecionado', 'Habilidades', 'Atributos', 'Efeitos ativos', 'Todos os nós', 'Ampliar tabuleiro', 'Fechar', 'Carregando tabuleiro…', 'Não foi possível carregar este tabuleiro.', 'Tentar novamente', 'Não há dados públicos de Daevanion.', 'Este tabuleiro ainda não foi desbloqueado.', 'Não há efeitos ativos.', 'Dados públicos oficiais · Tabuleiro atual do personagem', 'Este tabuleiro', 'nós', 'Ajustar à tela', 'Ampliar', 'Reduzir'],
    'ru-RU': ['Выберите поле, затем узел, чтобы посмотреть его эффекты.', 'Активен', 'Неактивен', 'Начальная точка', 'Выбранный узел', 'Навыки', 'Характеристики', 'Активные эффекты', 'Все узлы', 'Увеличить поле', 'Закрыть', 'Загрузка поля…', 'Не удалось загрузить поле.', 'Повторить', 'Нет публичных данных Даэваниона.', 'Это поле ещё не открыто.', 'Нет активных эффектов.', 'Официальные открытые данные · Текущее поле персонажа', 'Это поле', 'узлов', 'Вписать в экран', 'Увеличить', 'Уменьшить'],
  });
  const searchWords = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: ['스킬·스탯 효과 찾기', '일치하는 노드', '일치하는 효과가 없습니다.', '이 보드의 효과', '누르면 해당 효과의 노드를 차례로 확인합니다.'],
    en: ['Find a skill or stat effect', 'Matching nodes', 'No matching effects.', 'Effects on this board', 'Select to cycle through nodes with this effect.'],
    'zh-TW': ['尋找技能或能力值效果', '符合的節點', '找不到符合的效果。', '此面板的效果', '點選可依序查看具有此效果的節點。'],
    'ja-JP': ['スキル・ステータス効果を検索', '一致するノード', '一致する効果がありません。', 'このボードの効果', '押すと、この効果を持つノードを順番に確認できます。'],
    'de-DE': ['Skill- oder Werteffekt suchen', 'Passende Knoten', 'Keine passenden Effekte.', 'Effekte auf diesem Brett', 'Anklicken, um die Knoten mit diesem Effekt durchzugehen.'],
    'fr-FR': ['Rechercher un effet', 'Nœuds correspondants', 'Aucun effet correspondant.', 'Effets de ce plateau', 'Cliquez pour parcourir les nœuds ayant cet effet.'],
    'es-ES': ['Buscar un efecto de habilidad o estadística', 'Nodos coincidentes', 'No hay efectos coincidentes.', 'Efectos de este tablero', 'Selecciona para recorrer los nodos con este efecto.'],
    'pt-BR': ['Buscar efeito de habilidade ou atributo', 'Nós correspondentes', 'Nenhum efeito encontrado.', 'Efeitos deste tabuleiro', 'Selecione para percorrer os nós com este efeito.'],
    'ru-RU': ['Найти эффект навыка или характеристики', 'Найденные узлы', 'Совпадений нет.', 'Эффекты этого поля', 'Нажмите, чтобы по очереди посмотреть узлы с этим эффектом.'],
  });
  const cache = new Map(), pending = new Map(), nameLoads = new Map(), iconLoads = new Map(), selections = new Map();
  const gestureWords = (globalThis.NotMeterI18n?.withVietnamese || (copy => copy))({
    ko: '휠로 확대·축소 · 드래그로 이동', en: 'Scroll to zoom · Drag to move',
    'zh-TW': '滾輪縮放 · 拖曳移動', 'ja-JP': 'ホイールで拡大・縮小 · ドラッグで移動',
    'de-DE': 'Mausrad zum Zoomen · Ziehen zum Verschieben', 'fr-FR': 'Molette pour zoomer · Glisser pour déplacer',
    'es-ES': 'Rueda para ampliar · Arrastra para mover', 'pt-BR': 'Role para ampliar · Arraste para mover',
    'ru-RU': 'Колесо — масштаб · Перетаскивание — перемещение',
  });
  const ttl = 5 * 60_000;
  let requestStarts = Promise.resolve(), nextRequestAt = 0;
  const warmedImages = new Set();
  let activeObserver = null, dismissTooltip = null, disposeViewport = null, activeBoardView = null;
  const element = (tag, cls, text) => {
    const value = document.createElement(tag); value.className = cls || '';
    if (text !== undefined) value.textContent = text;
    return value;
  };
  const button = (label, cls, action) => {
    const value = element('button', cls, label); value.type = 'button';
    value.addEventListener('click', action); return value;
  };
  function mark(type) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', type === 'Start' ? 'm12 3 3 6 6 3-6 3-3 6-3-6-6-3 6-3Z'
      : type === 'SkillLevel' ? 'm7 17 10-10m-4-3 7 0 0 7M4 13v7h7' : 'm12 3 8 9-8 9-8-9Z M8 12h8');
    svg.append(path); return svg;
  }
  function identity(options) {
    return [options.region, options.globalRegion, options.profile?.serverId, options.profile?.characterId].join(':');
  }
  function validate(data, options, boardId) {
    if (data?.schema !== 'notmeter-character-daevanion-v1' || data.region !== (options.region === 'ww' ? `ww-${options.globalRegion}` : options.region) || data.serverId !== Number(options.profile.serverId) ||
        data.characterId !== options.profile.characterId || data.boardId !== boardId || !Array.isArray(data.nodes) ||
        !data.nodes.length || data.nodes.length > 1024) throw new Error('Invalid board identity');
    const ids = new Set(), positions = new Set();
    for (const n of data.nodes) {
      const position = `${n.row}:${n.col}`;
      if (!Number.isInteger(n.nodeId) || n.nodeId <= 0 || ids.has(n.nodeId) || positions.has(position) ||
          !Number.isInteger(n.row) || !Number.isInteger(n.col) || n.row < 1 || n.col < 1 || n.row > 32 || n.col > 32 ||
          typeof n.open !== 'boolean' || !Array.isArray(n.effects) || n.effects.some(x => typeof x !== 'string')) throw new Error('Invalid board nodes');
      ids.add(n.nodeId); positions.add(position);
    }
    return data;
  }
  function scheduleRequest(action, shouldStart) {
    const start = requestStarts.then(async () => {
      const delay = nextRequestAt - Date.now();
      if (delay > 0) await new Promise(resolve => setTimeout(resolve, delay));
      if (shouldStart && !shouldStart()) throw new Error('Board prefetch cancelled');
      nextRequestAt = Date.now() + 350;
      return {response: action()};
    });
    requestStarts = start.then(() => {}, () => {});
    return start.then(result => result.response);
  }
  function boardKey(options, board) {
    return `${identity(options)}:${options.locale}:${board.id}:${board.openNodeCount}:${board.totalNodeCount}`;
  }
  function cached(options, board) {
    const saved = cache.get(boardKey(options,board));
    return saved && Date.now() - saved.savedAt < ttl ? saved.data : null;
  }
  async function load(options, boardId, refresh, shouldStart) {
    const board = options.boards?.find(b => b.id === boardId) || {id:boardId};
    const key = boardKey(options,board);
    const saved = cached(options,board);
    if (!refresh && saved) return saved;
    if (pending.has(key)) return pending.get(key);
    const query = new URLSearchParams({region: options.region, globalRegion: options.globalRegion || '',
      serverId: options.profile.serverId, characterId: options.profile.characterId, boardId, lang: options.locale});
    if (refresh) query.set('refresh', '1');
    const prefetch = Boolean(shouldStart);
    if (prefetch) query.set('prefetch', '1');
    const task = scheduleRequest(() => options.request(`/daevanion?${query}`, {timeoutMs: 20_000, cache: 'no-store', prefetch}), shouldStart)
      .then(data => {
        validate(data, options, boardId);
        cache.set(key, {data, savedAt: Date.now()});
        if (cache.size > 48) cache.delete(cache.keys().next().value);
        return data;
      }).finally(() => pending.delete(key));
    pending.set(key, task); return task;
  }
  async function prefetchBoards(options, boards, currentId, isCurrent) {
    const queue = boards.filter(b => Number(b.open) === 1 && b.id !== currentId);
    const results = [];
    let failures = 0;
    async function preload() {
      while (queue.length && isCurrent() && failures < 2) {
        try { results.push(await load(options, queue.shift().id, false, isCurrent)); }
        catch { failures++; }
      }
    }
    await Promise.all([preload(), preload()]);
    if (!isCurrent()) return;
    const images = await icons(options.region);
    for (const result of results) {
      for (const n of result.nodes) {
        const frame = assetIcon(images.frames[n.type === 'Start' ? 'Start' : n.grade]?.[n.open ? 0 : 1]);
        for (const src of [frame, skillIcon(images, n), startIcon(images, n, result.boardId)].filter(Boolean)) {
          if (warmedImages.has(src)) continue;
          warmedImages.add(src);
          const image = new Image(); image.decoding = 'async';
          image.onerror = () => warmedImages.delete(src); image.src = src;
        }
      }
    }
  }
  async function names(region, locale) {
    const key = `${region === 'ww' ? 'ww' : 'kr'}.${locale}`;
    if (nameLoads.has(key)) return nameLoads.get(key);
    const task = fetch(`./assets/daevanion/${key}.json?v=20261009-2`, {cache: 'force-cache', signal: AbortSignal.timeout(10000)})
      .then(r => { if (!r.ok) throw new Error('Node names unavailable'); return r.json(); })
      .then(data => {
        if (data.region !== (region === 'ww' ? 'ww' : 'kr') || data.locale !== locale || !data.names) throw new Error('Wrong node language');
        return data.names;
      }).catch(error => { nameLoads.delete(key); throw error; });
    nameLoads.set(key, task); return task;
  }
  async function icons(region) {
    const key = region === 'ww' ? 'ww' : 'kr';
    if (iconLoads.has(key)) return iconLoads.get(key);
    const task = fetch(`./assets/daevanion/${key}.icons.json?v=20261009-start-class`, {cache: 'force-cache', signal: AbortSignal.timeout(10000)})
      .then(r => { if (!r.ok) throw new Error('Icons unavailable'); return r.json(); })
      .then(data => { if (data.region !== key || !data.nodes || !data.skills || !data.frames) throw new Error('Wrong icon region'); return data; })
      .catch(error => { iconLoads.delete(key); throw error; });
    iconLoads.set(key, task); return task;
  }
  function skillIcon(catalog, node) {
    const mapping = catalog?.nodes?.[node.nodeId];
    if (node.type !== 'SkillLevel' || !mapping || mapping[0] !== node.row || mapping[1] !== node.col) return '';
    const skill = catalog.skills[mapping[2]];
    const name = (node.effects[0] || '').replace(/\s+\+\d+$/, '').normalize('NFKC').trim().toLowerCase();
    return skill?.names?.some(value => value.normalize('NFKC').trim().toLowerCase() === name) ? assetIcon(skill.icon) : '';
  }
  function assetIcon(filename) {
    return /^[a-f0-9]{64}\.webp$/.test(filename || '') ? `./assets/daevanion/icons/${filename}` : '';
  }
  function startIcon(catalog, node, boardId) {
    const mapping = catalog?.starts?.[node.nodeId];
    if (node.type !== 'Start' || !mapping || mapping[0] !== node.row || mapping[1] !== node.col || mapping[2] !== boardId) return '';
    return assetIcon(catalog.classes?.[mapping[3]]);
  }
  function iconImage(source, cls, type) {
    const image = element('img', cls); image.src = source; image.alt = ''; image.loading = 'eager';
    image.addEventListener('error', () => image.replaceWith(mark(type)), {once: true}); return image;
  }
  function summarize(nodes, translate, includeInactive = false) {
    const groups = new Map();
    for (const n of nodes.filter(n => (n.open || includeInactive) && n.type !== 'Start')) {
      for (const effect of n.effects) {
        const text = translate(effect);
        const match = text.match(/^(.*?)\s+\+(\d+(?:[.,]\d+)?)(%)?$/u);
        const kind = n.type === 'SkillLevel' ? 'skill' : 'stat';
        const key = `${kind}:${match ? match[1] + (match[3] || '') : text}`;
        const item = groups.get(key) || {kind, name: match?.[1] || text, value: 0, unit: match?.[3] || '', numeric: Boolean(match), nodes: []};
        if (match && n.open) item.value += Number(match[2].replace(',', '.'));
        if (includeInactive) { item.activeNodes ||= []; if (n.open) item.activeNodes.push(n.nodeId); }
        item.nodes.push(n.nodeId); groups.set(key, item);
      }
    }
    return [...groups.values()];
  }

  const controls = {
    ko:['활성 노드','전체 효과','전체','스킬·스탯 찾기','보드 효과','활성만','전체 주신의 효과','효과 검색','검색 지우기','주신 {b}명 · 활성 노드 {n}개'],
    en:['Active nodes','All effects','All','Find skills or stats','Board effects','Active only','Effects across boards','Find effects','Clear search','Boards {b} · Active nodes {n}'],
    'zh-TW':['已啟用節點','全部效果','全部','搜尋技能或能力值','面板效果','僅已啟用','所有主神的效果','搜尋效果','清除搜尋','主神 {b} 位 · 已啟用節點 {n} 個'],
    'ja-JP':['有効ノード','全効果','すべて','スキル・ステータス検索','ボード効果','有効のみ','全主神の効果','効果を検索','検索を消去','主神 {b}人 · 有効ノード {n}個'],
    'de-DE':['Aktive Knoten','Alle Effekte','Alle','Werte und Fertigkeiten','Bretteffekte','Nur aktive','Effekte aller Bretter','Effekt suchen','Suche löschen','Bretter {b} · Aktive Knoten {n}'],
    'fr-FR':['Nœuds actifs','Tous les effets','Tout','Stat ou compétence','Effets du plateau','Actifs uniquement','Effets des plateaux','Chercher un effet','Effacer la recherche','Plateaux {b} · Nœuds actifs {n}'],
    'es-ES':['Nodos activos','Todos los efectos','Todo','Estadística o habilidad','Efectos del tablero','Solo activos','Efectos de todos los tableros','Buscar efectos','Borrar búsqueda','Tableros {b} · Nodos activos {n}'],
    'pt-BR':['Nós ativos','Todos os efeitos','Tudo','Atributo ou habilidade','Efeitos do tabuleiro','Só ativos','Efeitos de todos os tabuleiros','Buscar efeitos','Limpar busca','Tabuleiros {b} · Nós ativos {n}'],
    'ru-RU':['Активные узлы','Все эффекты','Все','Навыки и параметры','Эффекты доски','Только активные','Эффекты всех досок','Поиск эффектов','Очистить поиск','Доски {b} · Активные узлы {n}'],
    'vi-VN':['Nút hoạt động','Mọi hiệu ứng','Tất cả','Tìm kỹ năng, chỉ số','Hiệu ứng bảng','Chỉ đã bật','Hiệu ứng các bảng','Tìm hiệu ứng','Xóa tìm kiếm','Bảng {b} · Nút hoạt động {n}'],
    'th-TH':['โหนดที่เปิด','เอฟเฟกต์ทั้งหมด','ทั้งหมด','ค้นหาสกิลหรือค่าสถานะ','เอฟเฟกต์บอร์ด','เฉพาะที่เปิด','เอฟเฟกต์ทุกบอร์ด','ค้นหาเอฟเฟกต์','ล้างการค้นหา','บอร์ด {b} · โหนดที่เปิด {n}']
  };
  const presetLabels = {
    ko: ['프리셋 코드 복사','준비 중','복사 완료','데바니온 최적화','불러오기','모든 주신의 활성 노드를 복사합니다.','활성 노드가 없습니다.','모든 주신의 정보를 확인할 수 없습니다. 캐릭터 정보를 새로고침한 뒤 다시 시도하세요.','아래 코드를 직접 복사해 주세요.'],
    en: ['Copy preset code','Preparing','Copied','Daevanion optimizer','Import','Copy active nodes from all boards.','No active nodes.','Some boards could not be verified. Refresh the character and try again.','Copy the code below manually.'],
    'zh-TW': ['複製預設代碼','準備中','已複製','守護力最佳化','匯入','複製所有主神面板的已啟用節點。','沒有已啟用的節點。','無法確認所有面板。請重新整理角色資訊後再試。','請手動複製以下代碼。'],
    'ja-JP': ['プリセットコードをコピー','準備中','コピー済み','ディーヴァニオン最適化','読み込む','すべてのボードの有効ノードをコピーします。','有効なノードがありません。','一部のボードを確認できません。キャラクター情報を更新して再試行してください。','下のコードを手動でコピーしてください。'],
    'de-DE': ['Vorlagencode kopieren','Wird erstellt','Kopiert','Daevanion-Optimierung','Importieren','Aktive Knoten aller Tafeln kopieren.','Keine aktiven Knoten.','Nicht alle Tafeln konnten geprüft werden. Aktualisiere die Charakterdaten und versuche es erneut.','Kopiere den folgenden Code manuell.'],
    'fr-FR': ['Copier le code du préréglage','Préparation','Code copié','Optimisation de Daevanion','Importer','Copier les nœuds actifs de tous les plateaux.','Aucun nœud actif.','Certains plateaux sont indisponibles. Actualisez le personnage et réessayez.','Copiez le code ci-dessous manuellement.'],
    'es-ES': ['Copiar código de ajuste','Preparando','Código copiado','Optimizador de Daevanion','Importar','Copiar los nodos activos de todos los tableros.','No hay nodos activos.','No se pudieron verificar todos los tableros. Actualiza el personaje y vuelve a intentarlo.','Copia el código de abajo manualmente.'],
    'pt-BR': ['Copiar código da predefinição','Preparando','Código copiado','Otimizador de Daevanion','Importar','Copiar os nós ativos de todos os tabuleiros.','Não há nós ativos.','Não foi possível verificar todos os tabuleiros. Atualize o personagem e tente novamente.','Copie manualmente o código abaixo.'],
    'ru-RU': ['Скопировать код пресета','Подготовка','Скопировано','Оптимизация Даэваниона','Импорт','Скопировать активные узлы всех полей.','Нет активных узлов.','Не удалось проверить все поля. Обновите данные персонажа и повторите попытку.','Скопируйте код ниже вручную.'],
    vi: ['Sao chép mã cài sẵn','Đang tạo','Đã sao chép','Tối ưu Daevanion','Nhập','Sao chép các nút đang hoạt động trên mọi bảng.','Không có nút đang hoạt động.','Không thể kiểm tra tất cả các bảng. Hãy làm mới nhân vật rồi thử lại.','Hãy sao chép mã bên dưới theo cách thủ công.'],
    'th-TH': ['คัดลอกรหัสพรีเซ็ต','กำลังเตรียม','คัดลอกแล้ว','ปรับแต่ง Daevanion','นำเข้า','คัดลอกโหนดที่เปิดใช้งานของทุกบอร์ด','ไม่มีโหนดที่เปิดใช้งาน','ไม่สามารถตรวจสอบทุกบอร์ดได้ โปรดรีเฟรชข้อมูลตัวละครแล้วลองอีกครั้ง','โปรดคัดลอกรหัสด้านล่างด้วยตนเอง']
  };
  const paths = {
    copy:'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1',
    loading:'M21 12a9 9 0 1 1-9-9',
    chart:'M5 21v-6 M12 21V3 M19 21V9', chevron:'m9 18 6-6-6-6',
    search:'M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM21 21l-4.34-4.34',
    close:'M18 6 6 18 M6 6l12 12', check:'M20 6 9 17l-5-5',
    plus:'M5 12h14 M12 5v14', minus:'M5 12h14',
    fit:'M4 7V5a1 1 0 0 1 1-1h2 M17 4h2a1 1 0 0 1 1 1v2 M20 17v2a1 1 0 0 1-1 1h-2 M7 20H5a1 1 0 0 1-1-1v-2',
    expand:'M8 3H3v5 M3 3l6 6 M16 3h5v5 M21 3l-6 6 M3 16v5h5 M3 21l6-6 M21 16v5h-5 M21 21l-6-6',
    maximize:'M15 3h6v6 M9 21H3v-6 M21 3l-7 7 M3 21l7-7'
  };
  function glyph(key, size = 16) {
    const svg = mark('Start');
    svg.firstChild.setAttribute('d', paths[key]);
    for (const [k,v] of Object.entries({width:size,height:size,fill:'none',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round'})) svg.setAttribute(k,v);
    return svg;
  }
  function iconButton(key, label, action, size) {
    const b = button('', 'ct-ico', action);
    b.title = label; b.setAttribute('aria-label', label);
    b.append(glyph(key, size));
    return b;
  }
  const num = (value, cls = '') => element('span', 'mono '+cls, value);
  function create(options) {
    const signature = JSON.stringify([identity(options), options.locale, options.boards, options.skills?.map(s => [s.name, s.icon])]);
    if (options.profile?.characterId && activeBoardView?.section.isConnected && activeBoardView.signature === signature &&
        Date.now() - activeBoardView.createdAt < ttl) return activeBoardView.section;
    activeBoardView?.close?.();
    dismissTooltip?.();
    disposeViewport?.();
    activeObserver?.disconnect(); activeObserver = null;
    const locale = words[options.locale] ? options.locale : 'en', w = words[locale], sw = searchWords[locale];
    const catalog = globalThis.NotMeterDaevanionCatalog?.[options.region === 'ww' ? 'ww' : 'kr']?.[locale];
    const section = element('section', 'character-section character-daevanion'); section.id = 'character-daevanion';
    const title = catalog?.title || 'Daevanion', c = controls[options.locale === 'vi' ? 'vi-VN' : options.locale] || controls.en;
    section.lang = options.locale || locale;
    const page = element('div', 'ct-page'), view = element('section','ct-dev');
    section.append(page); page.append(view);
    const boards = (options.boards || []).filter(b => Number.isInteger(b.id) && b.id > 0);
    const localized = {...options, locale};
    const heading = element('div','ct-head'), titles = element('div','ct-hgroup'), actions = element('div','ct-actions');
    titles.append(element('h2','',title)); heading.append(titles, actions); view.append(heading);
    const totals = element('span','ct-note');
    totals.title = w[17];
    const number = v => Number(v || 0).toLocaleString(locale, {maximumFractionDigits: 3});
    const counts = new Map(boards.map(b => [b.id, [Number(b.openNodeCount) || 0, Number(b.totalNodeCount) || 0]]));
    function updateTotals() {
      const [active,total] = [...counts.values()].reduce(([a,t],[x,y])=>[a+x,t+y], [0,0]);
      const value = num(number(active));
      value.append(' ',element('i','','/ '+number(total)));
      totals.replaceChildren(element('b','',c[0]), ' ', value);
      totals.hidden = !total;
    }
    let modal = null, disposed = false;
    const current = () => !disposed && section.isConnected;
    let clearPreset = () => {};
    activeBoardView = {signature, section, createdAt: Date.now(), close: () => { disposed = true; clearPreset(); closeDialog(); }};
    if (!boards.length) { view.append(element('p','daev-empty ct-empty',w[14])); return section; }
    updateTotals(); titles.append(totals);
    const all = button(c[1],'ct-btn',showAll);
    all.prepend(glyph('chart')); actions.append(all);
    const body = element('div','daev-layout ct-float'), rail = element('div','daev-boards ct-nav'), panel = element('div','daev-workspace');
    rail.setAttribute('role','tablist'); rail.setAttribute('aria-label',title);
    panel.id = 'daev-board-panel'; panel.setAttribute('role','tabpanel');
    body.append(rail,panel); view.append(body);
    const key = identity(options);
    let prefetchStarted = false;
    let boardId = selections.get(key), serial = 0, nodeNames = {}, iconData = null, data = null;
    let refreshOnOpen = false;
    activeBoardView.refresh = () => {
      if (!current()) return;
      clearPreset();
      closeDialog();
      for (const id of cache.keys()) if (id.startsWith(key + ':')) cache.delete(id);
      const board = boards.find(b => b.id === boardId);
      if (!serial || !board) refreshOnOpen = true;
      else if (!panel.hasAttribute('aria-busy')) void select(board, {refresh: true, reveal: false});
    };
    const boardName = b => catalog?.boards?.[b.id % 10] || options.translate(b.name);
    const translate = text => {
      if (Object.hasOwn(nodeNames, text)) return nodeNames[text];
      const match = String(text).match(/^(.*?)\s+([+\-]\d[\d.,]*%?)$/u);
      return match && Object.hasOwn(nodeNames, match[1]) ? `${nodeNames[match[1]]} ${match[2]}` : options.translate(text);
    };
    const nodeName = n => n.type === 'Start' ? w[3] : n.type === 'SkillLevel' ? translate(n.effects[0] || n.name).replace(/\s+\+\d+$/, '') : translate(n.name);
    const nodeSkillIcon = n => {
      const source = skillIcon(iconData, n); if (source) return source;
      const name = (n.effects[0] || '').replace(/\s+\+\d+$/, '');
      const skill = n.type === 'SkillLevel' && options.skills?.find(s => s.name === name || translate(s.name) === translate(name));
      return skill?.icon && /^https:\/\/assets\.playnccdn\.com\//.test(skill.icon) ? skill.icon : '';
    };
    const boardButtons = new Map();
    function closeDialog() {
      if (!modal) return;
      const previous = modal;
      modal = null;
      dismissTooltip?.(); previous.dispose?.(); previous.el.close(); previous.el.remove();
    }
    function dialog(label, big = false) {
      closeDialog(); dismissTooltip?.();
      const el = element('dialog',big ? 'ct-dialog big':'ct-dialog'), inside = element('div','ct-in');
      const header = element('div','ct-dialog-title'), content = element('div','ct-dialog-body');
      el.setAttribute('aria-label',label);
      header.append(element('h3','',label),iconButton('close',w[10],closeDialog,17));
      inside.append(header,content); el.append(inside);
      el.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
      el.addEventListener('click',e=>{if(e.target===el)closeDialog();});
      page.append(el);
      modal = {el, content}; el.showModal();
      return modal;
    }
    function presetControl() {
      const [label, preparing, copied, optimizer, importLabel, hint, empty, unavailable, manual] =
        presetLabels[options.locale === 'vi-VN' ? 'vi' : options.locale] || presetLabels[locale] || presetLabels.en;
      const sources = boards.filter(b => Number(b.open) === 1 && Number(b.openNodeCount) > 0);
      const count = sources.reduce((n, b) => n + Number(b.openNodeCount), 0);
      const copy = button('', 'ct-btn daev-copy', save);
      const feedback = element('div', 'daev-feedback'), message = element('div','daev-message');
      const close = iconButton('close',w[10],reset,15);
      let sequence = 0, timeout, ready;
      copy.title = count ? hint : empty;
      copy.setAttribute('aria-label', label);
      feedback.hidden = true;
      message.setAttribute('role','status');
      feedback.append(message,close);
      actions.append(copy);
      heading.append(feedback);
      section.addEventListener('keydown',e => { if (e.key === 'Escape' && !feedback.hidden) reset(); });
      section.addEventListener('pointerdown',e => {
        if (!feedback.hidden && !feedback.contains(e.target) && !copy.contains(e.target)) reset();
      });
      function caption(icon, text) {
        const group = element('span','',text);
        group.prepend(glyph(icon));
        copy.replaceChildren(group);
      }
      function reset() {
        clearTimeout(timeout);
        feedback.hidden = true;
        message.replaceChildren();
        copy.removeAttribute('aria-busy');
        copy.dataset.state = 'idle';
        caption('copy',label);
      }
      function clear() {
        sequence++;
        ready = null;
        reset();
      }
      function notice(error) {
        reset();
        if (error) {
          feedback.dataset.state = 'error';
          message.textContent = error;
        } else {
          copy.dataset.state = 'done';
          caption('check',copied);
          feedback.dataset.state = 'done';
          const meta = c[9].replace('{b}', number(sources.length)).replace('{n}', number(count));
          const route = element('div','daev-route');
          route.append(element('span','',optimizer),glyph('chevron',14),element('strong','',importLabel),element('kbd','','Ctrl + V'));
          message.append(element('div','daev-summary',copied+' · '+meta),route);
        }
        feedback.hidden = false;
        timeout = setTimeout(reset, error ? 7500 : 5000);
      }
      function fallback(code) {
        reset();
        const popup = dialog(label), input = element('textarea','daev-code');
        input.value = code;
        input.readOnly = true;
        input.spellcheck = false;
        input.setAttribute('aria-label',label);
        input.addEventListener('click',() => input.select());
        popup.content.append(element('p','',manual),input);
        input.focus();
        input.select();
      }
      async function prepare(id, generation) {
        const valid = () => current() && generation === sequence;
        const queue = [...sources], loaded = [];
        async function collect() {
          while (queue.length && valid()) {
            const b = queue.shift();
            loaded.push(await load(localized,b.id,false,current));
          }
        }
        await Promise.all([collect(),collect()]);
        if (!valid()) return null;
        return globalThis.NotMeterDaevanionPreset.encode(localized,id,loaded);
      }
      function codeForBoard() {
        const selected = boardId || sources[0]?.id;
        if (!ready || ready.id !== selected || Date.now() >= ready.expires) {
          const entry = {id:selected, expires:Date.now()+ttl};
          entry.promise = prepare(selected,sequence).then(code => {
            entry.code = code;
            return code;
          }).catch(error => {
            if (entry === ready) ready = null;
            throw error;
          });
          ready = entry;
        }
        return ready;
      }
      async function save() {
        if (copy.getAttribute('aria-busy') === 'true') return;
        if (!count) return notice(empty);
        reset();
        const generation = sequence, valid = () => current() && generation === sequence && section.getClientRects().length;
        copy.setAttribute('aria-busy','true');
        caption('loading',preparing);
        let code;
        try {
          const entry = codeForBoard();
          code = entry.code || await entry.promise;
          if (valid() && code) await navigator.clipboard.writeText(code);
        } catch {
          if (valid()) code ? fallback(code) : notice(unavailable);
          else if (generation === sequence) reset();
          return;
        }
        if (valid() && code) notice();
        else if (generation === sequence) reset();
      }
      reset();
      return {clear, warm() {
        if (count && current() && !ready && sources.every(b => cached(localized,b))) void codeForBoard().promise.catch(() => {});
      }};
    }
    const preset = presetControl();
    clearPreset = preset.clear;
    function field(label, update) {
      const wrap = element('div','ct-field'), input = element('input');
      input.type = 'search'; input.placeholder = label;
      input.setAttribute('aria-label',label);
      input.autocomplete = 'off'; input.maxLength = 80;
      const clear = iconButton('close',c[8],()=>{input.value='';apply();input.focus();},14);
      clear.hidden = true;
      function apply() {clear.hidden = !input.value;update(input.value);}
      input.addEventListener('input',apply);
      wrap.append(glyph('search'),input,clear);
      return {wrap,input,apply};
    }
    function tabs(labels, update) {
      const wrap = element('div','ct-seg');
      wrap.setAttribute('role','group'); wrap.setAttribute('aria-label',title);
      labels.forEach((label,i)=>{
        const b = button(label,'',()=>{
          for(const other of wrap.children) other.setAttribute('aria-pressed',String(other===b));
          update(i);
        });
        b.setAttribute('aria-pressed',String(i===0)); wrap.append(b);
      });
      return wrap;
    }
    function progress(parent, active, total) {
      const text = num(number(active), active === total ? 'up' : '');
      text.append(element('i','','/'+number(total)));
      const line = element('div','ct-progress'), fill = element('span');
      fill.style.width = (total ? 100 * active / total : 0)+'%';
      line.append(fill); parent.append(text,line);
    }
    const kindOf = n => n.type === 'Start' ? 'start' : n.type === 'SkillLevel' ? 'skill' : 'stat';
    function nodeIcon(n, id) {
      const kind = kindOf(n);
      const slot = element('span','ct-nicon '+kind+(!n.open && kind !== 'start' ? ' off' : ''));
      const frame = assetIcon(iconData.frames?.[kind === 'start' ? 'Start' : n.grade]?.[n.open ? 0 : 1]);
      const image = kind === 'start' ? startIcon(iconData,n,id) || options.jobIcon : nodeSkillIcon(n);
      if (frame) slot.append(iconImage(frame,'daev-frame',n.type));
      if (image) slot.append(iconImage(image,'ct-inside daev-'+kind+'-image',n.type));
      if (!frame && !image) slot.append(mark(n.type));
      return slot;
    }
    function effectIcon(board,effect) {
      const first = board.nodes.find(n=>n.nodeId===effect.nodes[0]);
      const icon = nodeSkillIcon(first);
      return icon ? iconImage(icon,'daev-effect-icon',first.type) : nodeIcon(first,board.boardId);
    }
    function makeGrid(board, mini = false, highlighted = []) {
      const grid = element('div',mini?'ct-grid mini':'daev-grid ct-grid');
      const nodes = [...board.nodes].sort((a,b)=>a.row-b.row||a.col-b.col);
      const minRow = Math.min(...nodes.map(n=>n.row)), minCol = Math.min(...nodes.map(n=>n.col));
      const rows = Math.max(...nodes.map(n=>n.row))-minRow+1, cols = Math.max(...nodes.map(n=>n.col))-minCol+1;
      grid.style.setProperty('--daev-cols',cols);
      grid.style.setProperty('--daev-rows',rows);
      grid.style.setProperty('--daev-ratio',cols/rows);
      const buttons = new Map();
      for(const n of nodes) {
        const cls = 'ct-node '+(mini ? highlighted.includes(n.nodeId) ? 'hit':'dim' : 'daev-node '+(n.open?'is-active':'is-inactive')+' type-'+kindOf(n));
        const b = element(mini?'span':'button',cls);
        b.style.gridRow = n.row-minRow+1; b.style.gridColumn = n.col-minCol+1;
        b.append(nodeIcon(n,board.boardId));
        if(!mini) {
          b.type='button'; b.dataset.kind=kindOf(n); b.dataset.grade=n.grade;
          const status = n.type==='Start' ? w[3] : n.open ? w[1]:w[2];
          const label = n.type==='Start' ? w[3] : [nodeName(n), ...n.effects.map(translate),status].join(' · ');
          b.setAttribute('aria-label',label); buttons.set(n.nodeId,b);
        }
        grid.append(b);
      }
      return {grid,buttons,nodes};
    }
    function showBoard(board, marked = null, initial = null) {
      const info = boards.find(b=>b.id===board.boardId);
      const popup = dialog(title+' · '+boardName(info),true);
      const target = element('div','ct-board-layout dialog');
      popup.content.append(target);
      popup.dispose = draw(board,target,true,marked,initial);
    }
    function effectsList(board, groups, state, choose, quick) {
      const effectBox = element('div','ct-effects'), header = element('div','ct-subhead'), list = element('div','ct-efflist daev-effects');
      const only = button(c[5],'ct-only',()=>{state.active=!state.active;update();});
      only.prepend(glyph('check',14)); header.append(element('h4','',c[4]),only); effectBox.append(header,list);
      const rows = groups.map(row=>{
        const item = button('','ct-ef daev-effect'+(!row.activeNodes.length?' faint':''),()=>{
          choose(row);
          if(quick)closeDialog();
          else update();
        });
        item.title=sw[4];
        item.append(effectIcon(board,row),element('span','daev-effect-label',row.name),num(row.activeNodes.length+'/'+row.nodes.length,'ct-part'));
        if (row.numeric) item.append(num('+'+number(row.value)+row.unit,'cp'));
        return {row,item};
      });
      function update() {
        only.setAttribute('aria-pressed',String(state.active));
        const shown=rows.filter(({row})=>(!state.active||row.activeNodes.length)&&(!state.kind||row.kind===state.kind)&&row.name.toLocaleLowerCase(locale).includes(state.query));
        for(const {row,item} of shown)item.setAttribute('aria-pressed',String(row===state.marked));
        if (list.contains(document.activeElement) && list.children.length===shown.length) return;
        list.replaceChildren(...shown.map(({item})=>item));
        if(!shown.length)list.append(element('p','ct-empty',sw[2]));
      }
      update();
      return {effectBox,update};
    }


    async function showAll() {
      const popup = dialog(c[6],true), target=popup.content;
      const valid=()=>current()&&modal===popup;
      target.append(element('p','daev-empty',w[11]));
      let results;
      try {
        const openBoards=boards.filter(b=>Number(b.open)===1);
        const [dictionary,images,loaded]=await Promise.all([names(options.region,locale),icons(options.region),
          Promise.all(openBoards.map(b=>load(localized,b.id,false,current)))]);
        if(!valid())return;
        nodeNames=dictionary;iconData=images;
        results=loaded;
      }catch{
        if(valid())target.replaceChildren(element('p','daev-empty',w[12]),button(w[13],'ct-btn daev-retry',showAll));
        return;
      }
      const combined = new Map();
      for(const board of results) {
        for(const row of summarize(board.nodes,translate,true)) {
          const id = JSON.stringify([row.kind,row.name,row.unit]);
          const group = combined.get(id)||{...row,value:0,from:[],active:0};
          group.value+=row.value;
          group.active+=row.activeNodes.length;
          group.from.push({board,row});
          combined.set(id,group);
        }
      }
      const entries=[...combined.values()].sort((a,b)=>b.from.length-a.from.length||b.value-a.value);
      const layout=element('div','ct-searchlayout'),left=element('div','ct-searchleft'),right=element('div','ct-results');
      const list=element('div','ct-searcheffects');
      let kind='stat',selected=null;
      const filters=tabs([w[6],w[5]],i=>{kind=i?'skill':'stat';search.input.value='';search.apply();list.scrollTo(0,0);});
      const search=field(c[7],refresh);
      left.append(filters,search.wrap,list);
      layout.append(left,right);target.replaceChildren(layout);
      function show(group) {
        selected=group;
        for(const row of list.children)row.setAttribute('aria-pressed',String(row===links.get(group)));
        const first=group.from[0];
        const head=element('div','ct-effectlead'),names=element('div');
        names.append(element('small','',c[9].replace('{b}',number(group.from.length)).replace('{n}',number(group.active))),element('h3','',group.name));
        head.append(effectIcon(first.board,first.row),names);
        if(group.numeric)head.append(num('+'+number(group.value)+group.unit,'cp'));
        const maps=element('div','ct-sourcemaps');
        for (const {board,row} of group.from) {
          const source=button('','',()=>showBoard(board,row));
          const name=element('strong','',boardName(boards.find(b=>b.id===board.boardId)));
          if(row.numeric)name.append(num('+'+number(row.value)+row.unit));
          const count=element('small','',w[1]+' '+row.activeNodes.length+' / '+row.nodes.length);
          count.append(glyph('maximize',14));
          source.append(name,makeGrid(board,true,row.nodes).grid,count);
          maps.append(source);
        }
        right.replaceChildren(head,maps);
      }
      const links=new Map(entries.map(group=>{
        const first=group.from[0], item=button('','',()=>show(group));
        item.append(effectIcon(first.board,first.row),element('span','',group.name),num(group.numeric?'+'+number(group.value)+group.unit:''),glyph('chevron',15));
        return [group,item];
      }));
      function refresh(value='') {
        const term=value.trim().toLocaleLowerCase(locale);
        const hits=entries.filter(e=>e.kind===kind&&e.name.toLocaleLowerCase(locale).includes(term));
        list.replaceChildren(...hits.map(row=>links.get(row)));
        if(hits.length)show(hits.includes(selected)?selected:hits[0]);
        else {list.append(element('p','ct-empty',sw[2]));right.replaceChildren();}
      }
      refresh();
    }

    function draw(board, target, expanded=false, marked=null, initial=null) {
      const boardId=board.boardId;
      const info=boards.find(b=>b.id===boardId);
      const name=boardName(info);
      const {grid,buttons:nodeButtons,nodes:sorted}=makeGrid(board);
      const total=sorted.filter(n=>n.type!=='Start').length;
      const active=sorted.filter(n=>n.type!=='Start'&&n.open).length;
      counts.set(boardId,[active,total]);updateTotals();
      const nav=boardButtons.get(boardId);
      nav.querySelector('small').textContent=active+' / '+total;
      nav.title=name+' '+active+' / '+total;
      const groups=summarize(sorted,translate,true).sort((a,b)=>a.kind===b.kind?0:a.kind==='skill'?-1:1);
      const state={kind:'',query:'',active:false,marked:marked&&groups.find(g=>g.name===marked.name&&g.kind===marked.kind&&g.unit===marked.unit)};
      let chosen=initial||sorted.find(n=>n.nodeId===state.marked?.nodes[0])||sorted.find(n=>n.open&&n.type==='SkillLevel')||sorted.find(n=>n.open&&n.type!=='Start')||sorted[0];
      const stage=element('div','ct-editor daev-stage'), toolbar=element('div','ct-stagebar daev-toolbar');
      const viewport=element('div','ct-lens daev-viewport'), zoom=element('div','ct-zoom board'), trans=element('div','ct-trans');
      const filters=tabs([c[2],w[5],w[6]],i=>{state.kind=['','skill','stat'][i];state.marked=null;applyFilter();});
      filters.classList.add('daev-filters');
      [...filters.children].forEach((b,i)=>{b.dataset.filter=['all','skill','stat'][i];});
      const search=field(c[3],text=>{state.query=text.trim().toLocaleLowerCase(locale);state.marked=null;applyFilter();});
      const resultCount=element('span','daev-search-count daev-sr');
      resultCount.setAttribute('aria-live','polite');
      toolbar.append(filters,search.wrap,resultCount); stage.append(toolbar,zoom); zoom.append(viewport); viewport.append(trans); trans.append(grid);
      let moving=false;
      const tooltip = element('div', 'daev-tooltip');
      tooltip.id = `daev-tooltip-${boardId}`; if(expanded)tooltip.id+='-expanded'; tooltip.hidden = true; tooltip.setAttribute('role', 'tooltip');
      const usesPopover = typeof tooltip.showPopover === 'function';
      if (usesPopover) tooltip.setAttribute('popover', 'manual');
      stage.append(tooltip);
      let tooltipAnchor = null;
      function hideTooltip() {
        tooltipAnchor?.removeAttribute('aria-describedby'); tooltipAnchor = null;
        if (usesPopover && tooltip.matches(':popover-open')) tooltip.hidePopover();
        tooltip.hidden = true;
        window.removeEventListener('scroll', hideTooltip, true);
        window.removeEventListener('resize', hideTooltip);
        window.removeEventListener('keydown', dismissOnEscape);
        window.removeEventListener('hashchange', hideTooltip);
        window.removeEventListener('popstate', hideTooltip);
        if (dismissTooltip === hideTooltip) dismissTooltip = null;
      }
      function dismissOnEscape(event) { if (event.key === 'Escape') hideTooltip(); }
      function showTooltip(n, anchor) {
        if (moving) return;
        dismissTooltip?.(); tooltipAnchor = anchor;
        const title = element('div', 'daev-tooltip-title');
        const source = nodeSkillIcon(n);
        if (source) title.append(iconImage(source, 'daev-tooltip-icon', n.type));
        title.append(element('strong', '', nodeName(n)));
        const status = element('span', `daev-node-status ${n.open ? 'is-active' : ''}`, n.type === 'Start' ? w[3] : n.open ? w[1] : w[2]);
        tooltip.replaceChildren(title, status, ...n.effects.map(text => element('p', '', translate(text))));
        tooltip.hidden = false;
        if (usesPopover) tooltip.showPopover();
        const rect = anchor.getBoundingClientRect(), box = tooltip.getBoundingClientRect();
        const width = document.documentElement.clientWidth, height = window.innerHeight, gap = 12;
        let left = rect.right + gap;
        if (left + box.width > width - gap) left = rect.left - box.width - gap;
        let top = rect.top + (rect.height - box.height) / 2;
        if (left < gap) { left = (rect.left + rect.right - box.width) / 2; top = rect.bottom + gap;
          if (top + box.height > height - gap) top = rect.top - box.height - gap; }
        tooltip.style.left = `${Math.max(gap, Math.min(left, width - box.width - gap))}px`;
        tooltip.style.top = `${Math.max(gap, Math.min(top, height - box.height - gap))}px`;
        anchor.setAttribute('aria-describedby', tooltip.id); dismissTooltip = hideTooltip;
        window.addEventListener('scroll', hideTooltip, true);
        window.addEventListener('resize', hideTooltip);
        window.addEventListener('keydown', dismissOnEscape);
        window.addEventListener('hashchange', hideTooltip);
        window.addEventListener('popstate', hideTooltip);
      }
      for(const n of sorted){
        const b=nodeButtons.get(n.nodeId);
        b.addEventListener('click',()=>choose(n,true));
        b.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')showTooltip(n,b);});
        b.addEventListener('pointerleave',()=>{if(tooltipAnchor===b)hideTooltip();});
        b.addEventListener('focus',()=>showTooltip(n,b));
        b.addEventListener('blur',()=>{if(tooltipAnchor===b)hideTooltip();});
        b.addEventListener('keydown', e => {
          const i = sorted.indexOf(n);
          const next = e.key === 'Home' ? sorted[0] : e.key === 'End' ? sorted.at(-1) : e.key === 'ArrowRight' ? sorted[i + 1] : e.key === 'ArrowLeft' ? sorted[i - 1]
            : e.key === 'ArrowUp' ? [...sorted].reverse().find(x => x.row < n.row && x.col === n.col)
            : e.key === 'ArrowDown' ? sorted.find(x => x.row > n.row && x.col === n.col) : null;
          if (next) { e.preventDefault(); choose(next, true); }
        });
      }
      const zoomControls=element('div','ct-mag daev-zoom'),camera=boardCamera(1,1,true);
      const reset=()=>{hideTooltip();camera.fit();paintCamera();};
      const zoomLabel=button('100%','ct-z mono',reset);zoomLabel.title=w[20];
      function magnify(by) {
        hideTooltip();
        const next=Math.max(.65,Math.min(3,Math.round((camera.view.scale+by)*100)/100));
        camera.zoomAt(next/camera.view.scale,viewport.clientWidth/2,viewport.clientHeight/2);
        paintCamera();
      }
      const minus=iconButton('minus',w[22],()=>magnify(-.2),15);
      const plus=iconButton('plus',w[21],()=>magnify(.2),15);
      zoomControls.append(minus,zoomLabel,plus,element('span'),iconButton('fit',w[20],reset));
      if(!expanded)zoomControls.append(iconButton('expand',w[9],()=>showBoard(board,state.marked,chosen)));
      zoom.append(zoomControls);
      const hint=element('span','daev-sr',gestureWords[locale]);
      hint.id='daev-gesture-'+boardId+(expanded?'-expanded':'');stage.append(hint);
      viewport.setAttribute('aria-describedby',hint.id);
      function paintCamera(){
        const {x,y,scale}=camera.view;
        trans.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
        zoomLabel.textContent=Math.round(scale*100)+'%';
        minus.disabled=scale<=.6501;plus.disabled=scale>=2.999;
        viewport.style.touchAction=scale>1?'none':'pan-y';
        viewport.style.cursor=scale>1?'grab':'auto';
      }
      const resize=new ResizeObserver(()=>{
        if(!viewport.clientWidth||!viewport.clientHeight)return;
        hideTooltip();camera.resize(viewport.clientWidth,viewport.clientHeight);paintCamera();
      });
      viewport.addEventListener('wheel', event => {
        if (!expanded && !event.ctrlKey && !event.metaKey && !document.fullscreenElement) return;
        event.preventDefault(); hideTooltip();
        const rect = viewport.getBoundingClientRect();
        const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rect.height : 1);
        camera.zoomAt(Math.exp(-Math.max(-240, Math.min(240, pixels)) * .0025), event.clientX - rect.left, event.clientY - rect.top);
        paintCamera();
      }, {passive: false});
      const pointers = new Map(); let dragOrigin = null, suppressClick = false;
      viewport.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});
        dragOrigin = {x: event.clientX, y: event.clientY}; suppressClick = false;
        if (pointers.size > 1) { moving = true; suppressClick = true; hideTooltip(); }
      });
      viewport.addEventListener('pointermove', event => {
        const previous = pointers.get(event.pointerId); if (!previous) return;
        const next = {x: event.clientX, y: event.clientY};
        if (!moving && Math.hypot(next.x - dragOrigin.x, next.y - dragOrigin.y) < 5) return;
        moving = true; suppressClick = true; hideTooltip(); viewport.classList.add('is-dragging');
        if (!viewport.hasPointerCapture(event.pointerId)) viewport.setPointerCapture(event.pointerId);
        const other = [...pointers].find(([id]) => id !== event.pointerId)?.[1];
        if (other) {
          const rect = viewport.getBoundingClientRect();
          const before = Math.hypot(previous.x - other.x, previous.y - other.y);
          const after = Math.hypot(next.x - other.x, next.y - other.y);
          if (before > 4) camera.zoomAt(after / before, (previous.x + other.x) / 2 - rect.left, (previous.y + other.y) / 2 - rect.top);
          camera.move((next.x - previous.x) / 2, (next.y - previous.y) / 2);
        } else camera.move(next.x - previous.x, next.y - previous.y);
        pointers.set(event.pointerId, next); paintCamera();
      });
      function stopPointer(event) {
        pointers.delete(event.pointerId);
        if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
        if (!pointers.size) { moving = false; dragOrigin = null; viewport.classList.remove('is-dragging'); }
      }
      viewport.addEventListener('pointerup', stopPointer);
      viewport.addEventListener('pointercancel', stopPointer);
      viewport.addEventListener('lostpointercapture', stopPointer);
      viewport.addEventListener('pointerleave', event => { if (!moving) stopPointer(event); });
      viewport.addEventListener('dragstart', event => event.preventDefault());
      viewport.addEventListener('click', event => {
        if (suppressClick && event.detail !== 0) { event.preventDefault(); event.stopImmediatePropagation(); suppressClick = false; }
      }, true);
      viewport.addEventListener('keydown', event => {
        if (!['+', '=', '-', '0'].includes(event.key)) return;
        event.preventDefault(); hideTooltip();
        if (event.key === '0') camera.fit();
        else camera.zoomAt(event.key === '-' ? .8 : 1.25, viewport.clientWidth / 2, viewport.clientHeight / 2);
        paintCamera();
      });
      const selection=element('div','ct-picked daev-selection');
      selection.setAttribute('aria-live','polite');
      const aside=element('aside','daev-inspector '+(expanded?'ct-side':'ct-spot'));
      const noMatches=element('p','daev-empty',sw[2]);
      const side=expanded?effectsList(board,groups,state,chooseGroup,false):null;
      if(expanded)aside.append(selection,noMatches,side.effectBox);
      else {
        const heading=element('div','ct-spothead');
        heading.append(element('h3','',name));progress(heading,active,total);
        const quick=button(c[4],'ct-btn',()=>{
          const popup=dialog(name+' · '+c[4]);
          const wrap=element('div','ct-quick');
          wrap.append(effectsList(board,groups,state,chooseGroup,true).effectBox);
          popup.content.append(wrap);
        });
        quick.append(glyph('chevron'));
        aside.append(heading,selection,noMatches,quick);
      }
      function chooseGroup(row) {
        const id=row.nodes[(row.nodes.indexOf(chosen.nodeId)+1)%row.nodes.length];
        choose(sorted.find(n=>n.nodeId===id),false,row);
      }
      function choose(n,focus,group=null,reveal=true) {
        chosen=n;state.marked=group;
        for (const [id,b] of nodeButtons) {
          const picked=id===n.nodeId;
          b.setAttribute('aria-pressed',String(picked));b.tabIndex=picked?0:-1;
          b.classList.toggle('picked',picked);
        }
        const kind=kindOf(n),text=element('div'),status=element('small','',kind==='start'?w[3]:kind==='skill'?w[5]:w[6]);
        if(kind!=='start')status.append(element('em',n.open?'up':'',n.open?w[1]:w[2]));
        const title=element('h5','daev-sr',nodeName(n));
        text.append(title,status,element('strong','',n.effects.map(translate).join(' · ')||nodeName(n)));
        selection.replaceChildren(nodeIcon(n,boardId),text);
        if(reveal){
          const b=nodeButtons.get(n.nodeId);
          camera.reveal(grid.offsetLeft+b.offsetLeft,grid.offsetTop+b.offsetTop,b.offsetWidth,b.offsetHeight);
          paintCamera();
        }
        if(focus)nodeButtons.get(n.nodeId)?.focus({preventScroll:true});
        applyFilter(false);
      }
      function applyFilter(auto=true) {
        const matches=sorted.filter(n=>(!state.kind||kindOf(n)===state.kind)&&(!state.query||
          [nodeName(n),...n.effects.map(translate)].some(name=>name.toLocaleLowerCase(locale).includes(state.query))));
        const ids=new Set(matches.map(n=>n.nodeId));
        for(const [id,b] of nodeButtons) {
          const hit=!!state.marked?.nodes.includes(id);
          b.classList.toggle('hit',hit);
          b.classList.toggle('dim',!ids.has(id)||!!state.marked&&!hit);
        }
        resultCount.textContent=state.query||state.kind?sw[1]+' '+matches.length:'';
        if(auto&&matches.length&&!ids.has(chosen.nodeId))choose(matches[0],false);
        selection.hidden=!matches.length;
        noMatches.hidden=!!matches.length;
        side?.update();
      }
      if(expanded)target.replaceChildren(stage,aside);
      else {
        const columns=element('div','daev-columns');
        columns.append(stage,aside);
        target.replaceChildren(columns);target.style.removeProperty('min-height');
      }
      camera.resize(viewport.clientWidth,viewport.clientHeight);
      choose(chosen,false,state.marked,false);paintCamera();
      resize.observe(viewport);
      return ()=>{resize.disconnect();hideTooltip();};
    }
    async function select(b, {refresh = false, reveal = true} = {}) {
      if (refreshOnOpen) { refresh = true; refreshOnOpen = false; }
      if (!refresh && boardId === b.id && (data?.boardId === b.id || panel.hasAttribute('aria-busy'))) return;
      if (serial || refresh) clearPreset();
      dismissTooltip?.();
      boardId = b.id; selections.set(key, boardId);
      if (selections.size > 24) selections.delete(selections.keys().next().value);
      const version = ++serial;
      for (const [id, control] of boardButtons) { control.setAttribute('aria-selected', String(id === b.id)); control.setAttribute('aria-pressed', String(id === b.id)); control.tabIndex = id === b.id ? 0 : -1; }
      const tab = boardButtons.get(b.id);
      if (reveal && (tab.offsetLeft < rail.scrollLeft || tab.offsetLeft + tab.offsetWidth > rail.scrollLeft + rail.clientWidth)) rail.scrollLeft = tab.offsetLeft - (rail.clientWidth - tab.offsetWidth) / 2;
      panel.setAttribute('aria-labelledby', `daev-tab-${b.id}`);
      if (panel.querySelector('.daev-columns')) panel.style.minHeight = `${panel.getBoundingClientRect().height}px`;
      if (Number(b.open) !== 1) {
        disposeViewport?.(); data = null;
        panel.removeAttribute('aria-busy'); panel.replaceChildren(element('p', 'daev-empty', w[15])); return;
      }
      panel.setAttribute('aria-busy', 'true');
      if (panel.querySelector('.daev-columns')) {
        for (const child of panel.children) child.inert = true;
        if (!panel.querySelector('.daev-loading')) {
          const loading = element('p', 'daev-loading', w[11]); loading.setAttribute('role', 'status'); panel.append(loading);
        }
      } else panel.replaceChildren(element('p', 'daev-empty', w[11]));
      try {
        const requested = load(localized, b.id, refresh);
        const [payload, dictionary, images] = await Promise.all([requested, names(options.region, locale), icons(options.region)]);
        if (version !== serial || !current()) return;
        disposeViewport?.();
        data = payload; nodeNames = dictionary; iconData = images;
        disposeViewport = draw(data,panel);
        if (!prefetchStarted) {
          prefetchStarted = true;
          void prefetchBoards(localized, boards, b.id, current).then(preset.warm).catch(() => {});
        } else preset.warm();
      } catch {
        if (version !== serial || !current()) return;
        disposeViewport?.(); data = null;
        const error = element('div', 'daev-empty'); error.setAttribute('role', 'status');
        error.append(element('p', '', w[12]), button(w[13], 'daev-retry', () => select(b, {refresh: true, reveal: false}))); panel.replaceChildren(error);
      } finally { if (version === serial) panel.removeAttribute('aria-busy'); }
    }
    for (const b of boards) {
      const control = button('', 'daev-board-tab', () => select(b, {reveal: false}));
      control.id = `daev-tab-${b.id}`; control.setAttribute('role', 'tab'); control.setAttribute('aria-controls', panel.id);
      control.append(element('strong', '', boardName(b)), element('small', 'daev-sr', `${Number(b.openNodeCount) || 0} / ${Number(b.totalNodeCount) || 0}`));
      control.addEventListener('keydown', e => {
        const index = boards.indexOf(b);
        const next = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? boards[(index + 1) % boards.length]
          : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? boards[(index + boards.length - 1) % boards.length] : null;
        if (next) { e.preventDefault(); boardButtons.get(next.id).focus(); select(next); }
      });
      rail.append(control); boardButtons.set(b.id, control);
    }
    const initial = boards.find(b => b.id === boardId) || boards.find(b => Number(b.open) === 1) || boards[0];
    if ('IntersectionObserver' in globalThis) {
      const observer = new IntersectionObserver(entries => {
        if (!current() && serial > 0) { observer.disconnect(); return; }
        if (entries.some(e => e.isIntersecting)) { observer.disconnect(); if (!serial) void select(initial); }
      }, {rootMargin: '300px'});
      activeObserver = observer;
      observer.observe(section);
    } else queueMicrotask(() => select(initial));
    return section;
  }



  function boardCamera(boardWidth, boardHeight, responsive = false) {
    let width = 0, height = 0, fitScale = 1, edited = false;
    const view = {x: 0, y: 0, scale: 1};
    function clamp() {
      const axis = (offset, size, extent) => extent <= size ? (size - extent) / 2 : Math.max(size - extent - 12, Math.min(12, offset));
      view.x = axis(view.x, width, boardWidth * view.scale);
      view.y = axis(view.y, height, boardHeight * view.scale);
    }
    return {
      view,
      resize(w, h) {
        const cx = (width / 2 - view.x) / view.scale, cy = (height / 2 - view.y) / view.scale;
        if (responsive) { boardWidth = w; boardHeight = h; }
        width = w; height = h; fitScale = responsive ? 1 : Math.min((w - 16) / boardWidth, (h - 16) / boardHeight, 1.65);
        if (!edited) { view.scale = Math.max(.95, fitScale); view.x = (w - boardWidth * view.scale) / 2; view.y = (h - boardHeight * view.scale) / 2; }
        else { view.x = w / 2 - cx * view.scale; view.y = h / 2 - cy * view.scale; }
        clamp();
      },
      fit() { edited = true; view.scale = fitScale; view.x = (width - boardWidth * view.scale) / 2; view.y = (height - boardHeight * view.scale) / 2; clamp(); },
      zoomAt(factor, x, y) {
        edited = true;
        const scale = Math.max(Math.min(fitScale, .78) * .65, Math.min(3, view.scale * factor));
        view.x = x - (x - view.x) * scale / view.scale; view.y = y - (y - view.y) * scale / view.scale;
        view.scale = scale; clamp();
      },
      move(dx, dy) { edited = true; view.x += dx; view.y += dy; clamp(); },
      reveal(x, y, w, h) {
        if (!width || !height) return;
        if (view.x + x * view.scale < 12) view.x = 12 - x * view.scale;
        else if (view.x + (x + w) * view.scale > width - 12) view.x = width - 12 - (x + w) * view.scale;
        if (view.y + y * view.scale < 12) view.y = 12 - y * view.scale;
        else if (view.y + (y + h) * view.scale > height - 12) view.y = height - 12 - (y + h) * view.scale;
        clamp();
      },
    };
  }
  globalThis.NotMeterDaevanion = Object.freeze({create, validate, summarize, skillIcon, startIcon, assetIcon, boardCamera,
    title: (locale, region) => globalThis.NotMeterDaevanionCatalog?.[region === 'ww' ? 'ww' : 'kr']?.[locale]?.title || 'Daevanion',
    refresh: () => activeBoardView?.refresh?.(),
    close: () => { activeBoardView?.close?.(); dismissTooltip?.(); disposeViewport?.(); activeObserver?.disconnect(); activeObserver = null; activeBoardView = null; }});
})();
