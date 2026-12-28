(() => {
  'use strict';

  const jobs = [
    ['검성', '劍星', 'Gladiator', 'Gladiador', 'Gladiateur', 'グラディエーター', 'Гладиатор'],
    ['수호성', '守護星', 'Templar', 'Templer', 'Templario', 'Templier', 'テンプラー', 'Templário', 'Страж'],
    ['궁성', '弓星', 'Ranger', 'Waldläufer', 'Arquero', 'Rôdeur', 'レンジャー', 'Arqueiro', 'Стрелок'],
    ['살성', '殺星', 'Assassin', 'Assassine', 'Asesino', 'アサシン', 'Assassino', 'Убийца'],
    ['정령성', '精靈星', 'Spiritmaster', 'Elementalist', 'Beschwörer', 'Espiritualista', 'Spiritualiste', 'スピリットマスター', 'Заклинатель'],
    ['마도성', '魔道星', 'Sorcerer', 'Magier', 'Hechicero', 'Sorcier', 'ソーサラー', 'Mago', 'Волшебник'],
    ['치유성', '治癒星', 'Cleric', 'Kleriker', 'Clérigo', 'Clerc', 'クレリック', 'Целитель'],
    ['호법성', '護法星', 'Chanter', 'Kantor', 'Cantor', 'Aède', 'チャンター', 'Encantador', 'Чародей'],
    ['권성', '拳星', 'Brawler', 'Fighter', 'Faustkämpfer', 'Luchador', 'Pugiliste', 'ファイター', 'Lutador', 'Кулачник', 'FIGHTER', 'BRAWLER'],
  ];
  const flag = 128;
  let catalog;

  function check(condition) {
    if (!condition) throw new Error('Incompatible Daevanion preset');
  }

  function loadCatalog() {
    catalog ??= fetch('./assets/daevanion/preset.json?v=20261228-preset', {
      cache: 'force-cache', credentials: 'omit', signal: AbortSignal.timeout(10000),
    }).then(response => {
      check(response.ok);
      return response.json();
    }).catch(error => {
      catalog = null;
      throw error;
    });
    return catalog;
  }

  function route(summary, nodes, layout, grades) {
    const total = layout.replaceAll('.', '').length - 1;
    check(summary && (summary.totalNodeCount === 0 || summary.totalNodeCount === total));
    const steps = [];
    let cost = 0;
    if (!nodes && summary.openNodeCount === 0) return { steps, cost };
    check((summary.open === undefined || summary.open === 1 || summary.open === true) && nodes?.length === total + 1);
    const seen = new Set(), open = new Set();
    for (const node of nodes) {
      const index = node.nodeId - summary.id * 10000 - 1;
      const grade = grades[layout[index]];
      check(Number.isInteger(node.nodeId) && grade && !seen.has(index) && Math.floor(index / 15) + 1 === node.row && index % 15 + 1 === node.col);
      const start = grade === 'Start';
      check(start === (node.type === 'Start') && typeof node.open === 'boolean' && (start || node.grade === grade));
      seen.add(index);
      if (start || node.open) open.add(index);
    }
    check(open.size - 1 === summary.openNodeCount);
    function visit(index) {
      if (!open.delete(index)) return;
      if (layout[index] !== '0') {
        steps.push(index + 1);
        cost += Number(layout[index]);
      }
      visit(index - 15);
      if (index % 15 !== 0) visit(index - 1);
      if (index % 15 !== 14) visit(index + 1);
      visit(index + 15);
    }
    visit(layout.indexOf('0'));
    check(!open.size);
    return { steps, cost };
  }

  function buildScopes(boards, pooled, selectedId) {
    const scopes = [];
    for (const { id, currency, priority, steps, cost } of boards) {
      if (!steps.length && (pooled[currency] || id !== selectedId)) continue;
      scopes.push({ key: id, id, single: !!pooled[currency], priority, cost, routes: [steps] });
    }
    for (const [currency, priority] of Object.entries(pooled)) {
      const group = boards.filter(board => board.currency === Number(currency));
      const cost = group.reduce((sum, board) => sum + board.cost, 0);
      if (!cost && !group.some(board => board.id === selectedId)) continue;
      scopes.push({ key: -Number(currency), id: group[0].id | flag, single: false, priority, cost, routes: group.map(board => board.steps) });
    }
    scopes.sort((a, b) => Number(b.single) - Number(a.single) || a.key - b.key);
    const bytes = [scopes.length];
    for (const scope of scopes) {
      const settings = scope.cost ? (scope.cost << 2) | 2 : 0;
      bytes.push(scope.id, settings & 255, settings >> 8, ...scope.priority);
      if (scope.cost) for (const steps of scope.routes) bytes.push(steps.length, ...steps);
    }
    return bytes;
  }

  function brotliPayload(prefix, selected, scopes) {
    const uncompressedBlock = ((scopes.length - 1) << 3) | (1 << 19);
    const endOfStream = 3;
    const bytes = Uint8Array.from([...prefix, uncompressedBlock, uncompressedBlock >>> 8, uncompressedBlock >>> 16, ...scopes, endOfStream]);
    bytes[4] = selected;
    return bytes;
  }

  async function encode(options, selectedBoardId, results) {
    const { region, globalRegion, profile, boards } = options;
    const job = Math.floor(selectedBoardId / 10);
    check(['kr', 'tw', 'ww'].includes(region) && jobs[job - 1]?.includes(String(options.canonicalJob || profile.className).trim().normalize()));
    check(profile.characterId && Number(profile.serverId) > 0 && (region !== 'ww' || globalRegion));
    const { layouts, grades, kr, ww } = await loadCatalog();
    const model = (region === 'ww' ? ww : kr)[job];
    check(model.boards.length === boards.length && model.boards.some(board => board.id === selectedBoardId));
    const payloads = new Map();
    for (const result of results) {
      check(result.region === (region === 'ww' ? 'ww-' + globalRegion : region) && result.characterId === profile.characterId &&
        result.serverId === Number(profile.serverId) && !payloads.has(result.boardId) && Array.isArray(result.nodes) &&
        model.boards.some(board => board.id === result.boardId));
      payloads.set(result.boardId, result.nodes);
    }
    const plans = model.boards.map(board => ({
      ...board,
      ...route(boards.find(summary => summary.id === board.id), payloads.get(board.id), layouts[board.layout], grades),
    }));
    const active = plans.find(board => board.id === selectedBoardId && board.cost) || plans.find(board => board.cost);
    check(active);
    const scopes = buildScopes(plans, model.pooled, selectedBoardId);
    const compressed = brotliPayload(model.prefix, active.id | (model.pooled[active.currency] ? flag : 0), scopes);
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', compressed), 0, 8);
    const code = 'NMDV1:' + btoa(String.fromCharCode(...digest, ...compressed)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
    check(code.length <= 8192);
    return code;
  }

  globalThis.NotMeterDaevanionPreset = Object.freeze({ encode });
})();
