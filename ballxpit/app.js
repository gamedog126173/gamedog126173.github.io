(() => {
  const items = window.ORIGINAL_CATALOG || [];
  const systemDetails = window.ORIGINAL_SYSTEMS || [];
  const categories = [
    { key: 'characters', label: '角色', detail: '角色特性、初始裝備與角色 Prefab' },
    { key: 'levels', label: '關卡', detail: '場地、波次、Boss、回合時間與經驗倍率' },
    { key: 'heroes', label: '英雄球／技能', detail: '球體、命中狀態、範圍與特殊效果' },
    { key: 'passives', label: '被動道具', detail: '戰鬥數值、召喚、格盤與資源效果' },
    { key: 'pieces', label: '敵人／格盤物件', detail: '一般敵人、Boss、友方及其他格盤物件' },
    { key: 'pickups', label: '拾取物', detail: '經驗、資源、炸彈、融合物、藍圖與蛋' },
    { key: 'buildings', label: '基地建築', detail: '建造、工人、經濟與永久升級' },
    { key: 'pets', label: '寵物', detail: '寵物種類、孵化及專屬升級' },
    { key: 'resources', label: '資源', detail: '金幣、麥、木與石' }
  ];
  const otherSystems = [
    ['戰局流程', '選角、選關、進關、波次、勝負、結算與返基地', 'battle'],
    ['升級／融合', '經驗升級、重抽、放逐、融合、進化與配方', 'upgrade'],
    ['狀態／數值', '25 種敵人狀態、5 種玩家狀態、9 種球體範圍效果', 'stats'],
    ['介面／存檔', 'HUD、圖鑑、教學、設定、解鎖、存檔與讀檔'],
    ['視聽／輸入', '音效事件、特效、材質、滑鼠、控制器與觸控'],
    ['成就／平台', '63 個成就列舉槽位與排行榜等周邊功能', 'platform']
  ];
  const counts = Object.fromEntries(categories.map(c => [c.key, items.filter(x => x.category === c.key).length]));
  const byId = id => document.getElementById(id);
  const categoryLabel = key => categories.find(c => c.key === key)?.label || key;
  const resourceNames = ['金幣', '麥', '木', '石'];
  const statNames = ['耐力', '力量', '領導', '速度', '敏捷', '智力'];
  const costText = values => values?.length === 4 ? values.map((v, i) => `${resourceNames[i]} ${v}`).join(' · ') : '原版資產未列數值';
  const numericSummary = item => {
    if (item.levels?.length) return `第 1 級 ${Object.entries(item.formattedLevels?.[0] || item.levels[0]).slice(0, 2).map(([k, v]) => `${item.propertyLabels?.[k] || k} ${v}`).join(' · ')}`;
    if (item.stats?.length === 6) return `六項能力 ${item.stats.join(' / ')}`;
    if (item.category === 'levels') return `每回合 ${item.turnSeconds} 秒 · XP ×${item.xpMultiplier}`;
    if (item.category === 'buildings') return `建造：${costText(item.buildCost)}`;
    if (item.category === 'pieces') return `血量倍率 ×${item.healthScale} · 速度倍率 ×${item.speedMultiplier}`;
    return '';
  };
  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const append = (parent, ...children) => { for (const c of children) parent.append(c); return parent; };
  let active = 'all', query = '';
  const metrics = [['23', '角色'], ['8', '關卡'], ['90', '英雄球'], ['72', '被動道具']];
  for (const [value, label] of metrics) {
    const box = node('div', 'metric'); append(box, node('strong', '', value), node('span', '', label)); byId('heroMetrics').append(box);
  }
  byId('heroPortrait').src = items.find(x => x.category === 'characters' && x.type === 0)?.image || '';

  function choose(key) {
    active = key;
    for (const b of byId('filters').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.category === key));
    render();
    byId('collectionTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  for (const c of categories) {
    const card = node('button', 'system-card'); card.type = 'button';
    append(card, node('span', 'serial', String(counts[c.key])), node('strong', '', c.label), node('p', '', c.detail));
    card.addEventListener('click', () => choose(c.key)); byId('systemsGrid').append(card);
  }
  for (const [name, detail, id] of otherSystems) {
    const card = node(id ? 'a' : 'article', 'system-card');
    if (id) card.href = `systems.html#${id}`;
    append(card, node('span', 'serial', '◆'), node('strong', '', name), node('p', '', detail)); byId('systemsGrid').append(card);
  }
  for (const system of systemDetails) {
    const article = node('article', 'system-detail'); article.id = `system-${system.id}`;
    append(article, node('h3', '', system.title), node('p', 'system-lead', system.lead));
    const flow = node('ol', 'system-flow');
    for (const step of system.flow) flow.append(node('li', '', step));
    article.append(flow);
    for (const group of system.groups) {
      const block = node('div', 'system-detail-group');
      block.append(node('h4', '', group.heading));
      const list = node('ul');
      for (const point of group.points) list.append(node('li', '', point));
      block.append(list); article.append(block);
    }
    const sources = node('details', 'system-sources');
    sources.append(node('summary', '', `原版依據（${system.sources.length} 個檔案）`));
    const sourceList = node('ul');
    for (const source of system.sources) {
      const li = node('li'), link = node('a', '', source);
      link.href = `../../../../BALLxPITOriginal/ExportedProject/${source}`;
      li.append(link); sourceList.append(li);
    }
    sources.append(sourceList); article.append(sources);
    article.append(node('p', 'system-limit', `驗收界線：${system.limit}`));
    byId('systemDetails').append(article);
  }
  for (const c of [{ key: 'all', label: '全部' }, ...categories]) {
    const button = node('button', 'filter', c.label + (c.key === 'all' ? '' : ` ${counts[c.key]}`));
    button.type = 'button'; button.dataset.category = c.key; button.setAttribute('aria-pressed', String(c.key === 'all'));
    button.addEventListener('click', () => choose(c.key)); byId('filters').append(button);
  }
  byId('searchInput').addEventListener('input', e => { query = e.target.value.trim().toLocaleLowerCase(); render(); });

  function showDetail(item) {
    const body = byId('detailBody'); body.replaceChildren();
    const art = node('div', 'detail-art');
    if (item.image) { const img = node('img'); img.src = item.image; img.alt = item.name; art.append(img); }
    else art.textContent = '無可確認的獨立圖像';
    const info = node('div', 'detail-text');
    append(info, node('div', 'card-meta', `${categoryLabel(item.category)} · TYPE ${item.type}`), node('h2', '', item.nameZh || item.name));
    if (item.nameZh && item.nameZh !== item.name) append(info, node('p', 'original-name', item.name));
    let description = null;
    if (item.descriptionsByLevel?.length) {
      const tabs = node('div', 'level-tabs');
      description = node('p', 'localized-description');
      item.descriptionsByLevel.forEach((text, index) => {
        const button = node('button', 'level-tab', `第 ${index + 1} 級`);
        button.type = 'button'; button.setAttribute('aria-pressed', String(index === 0));
        button.addEventListener('click', () => {
          description.textContent = text;
          tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        });
        tabs.append(button);
      });
      info.append(tabs); description.textContent = item.descriptionsByLevel[0]; info.append(description);
    } else if (item.descriptionZh || item.description) {
      description = node('p', 'localized-description', item.descriptionZh || item.description);
      info.append(description);
    }
    const dl = node('dl');
    const rows = [['原始資產', item.source]];
    if (item.slug) rows.push(['Slug', item.slug]);
    if (item.turnSeconds !== undefined) rows.push(['每回合', `${item.turnSeconds} 秒`]);
    if (item.xpMultiplier !== undefined) rows.push(['經驗倍率', `${item.xpMultiplier}×`]);
    if (item.healthScale !== undefined) rows.push(['血量倍率', String(item.healthScale)]);
    if (item.speedMultiplier !== undefined) rows.push(['速度倍率', String(item.speedMultiplier)]);
    for (const [key, value] of rows) append(dl, node('dt', '', key), node('dd', '', value));
    info.append(dl);
    if (item.numericSource) append(dl, node('dt', '', '數值來源'), node('dd', '', item.numericSource));
    append(body, append(node('div', 'detail-grid'), art, info));
    if (item.levels?.length) {
      const section = node('section', 'numeric-section');
      append(section, node('h3', '', `逐級數值 · ${item.levels.length} 級`),
        node('p', 'numeric-note', '屬性名稱已翻成中文；數值依原版 UpgradeInfo 顯示規則換算，原始儲存值保留在 catalog.json。'));
      const wrap = node('div', 'table-wrap'), table = node('table', 'value-table'), head = node('thead'), hr = node('tr');
      hr.append(node('th', '', '原版屬性'));
      item.levels.forEach((_, i) => hr.append(node('th', '', `Lv ${i + 1}`)));
      head.append(hr); table.append(head);
      const tbody = node('tbody');
      const keys = [...new Set(item.levels.flatMap(level => Object.keys(level)))];
      for (const key of keys) {
        const tr = node('tr'); tr.append(node('th', '', item.propertyLabels?.[key] || key));
        for (const level of item.formattedLevels || item.levels) tr.append(node('td', '', level[key] === undefined ? '—' : String(level[key])));
        tbody.append(tr);
      }
      table.append(tbody); wrap.append(table); section.append(wrap); body.append(section);
    }
    if (item.stats?.length === 6) {
      const section = node('section', 'numeric-section'); append(section, node('h3', '', '角色六項能力'));
      const grid = node('div', 'number-grid');
      item.stats.forEach((value, i) => append(grid, append(node('div', 'number-box'), node('span', '', statNames[i]), node('strong', '', String(value)))));
      section.append(grid); body.append(section);
    }
    if (item.category === 'levels') {
      const section = node('section', 'numeric-section'); append(section, node('h3', '', '關卡時序'));
      const grid = node('div', 'number-grid');
      for (const [label, value] of [['每回合秒數', item.turnSeconds], ['經驗倍率', `×${item.xpMultiplier}`],
        ['Boss 回合', item.bossTurns?.join('、') || '—'], ['融合物回合', item.fuserTurns?.join('、') || '—']])
        append(grid, append(node('div', 'number-box'), node('span', '', label), node('strong', '', String(value))));
      section.append(grid); body.append(section);
    }
    if (item.category === 'buildings') {
      const section = node('section', 'numeric-section'); append(section, node('h3', '', '基地建築數值'));
      const grid = node('div', 'number-grid');
      for (const [label, value] of [['建造成本', costText(item.buildCost)], ['基礎升級成本', costText(item.upgradeCost)],
        ['佔地', item.tileSize ? `${item.tileSize.x} × ${item.tileSize.y}` : '—'], ['格數', item.numTiles]])
        append(grid, append(node('div', 'number-box'), node('span', '', label), node('strong', '', String(value))));
      section.append(grid); body.append(section);
    }
    if (item.category === 'pieces') {
      const section = node('section', 'numeric-section'); append(section, node('h3', '', '格盤物件倍率'));
      const grid = node('div', 'number-grid');
      for (const [label, value] of [['血量倍率', `×${item.healthScale}`], ['速度倍率', `×${item.speedMultiplier}`],
        ['格盤尺寸', `${item.gridWidth} × ${item.gridHeight}`]])
        append(grid, append(node('div', 'number-box'), node('span', '', label), node('strong', '', String(value))));
      section.append(grid); body.append(section);
    }
    byId('detail').showModal();
  }
  byId('closeDetail').addEventListener('click', () => byId('detail').close());
  byId('detail').addEventListener('click', e => { if (e.target === byId('detail')) byId('detail').close(); });

  function render() {
    const visible = items.filter(item => (active === 'all' || item.category === active) &&
      (!query || [item.name, item.nameZh, item.asset, item.description, item.descriptionZh, item.slug, item.category].join(' ').toLocaleLowerCase().includes(query)));
    byId('resultCount').textContent = `顯示 ${visible.length} / ${items.length} 筆資料`;
    byId('empty').hidden = visible.length !== 0;
    const frag = document.createDocumentFragment();
    for (const item of visible) {
      const card = node('button', 'card'); card.type = 'button';
      const image = node('div', 'card-image' + (item.image ? '' : ' no-image'));
      if (item.image) { const img = node('img'); img.src = item.image; img.alt = ''; img.loading = 'lazy'; image.append(img); }
      else image.textContent = '原版未找到獨立圖像';
      const copy = node('div', 'card-copy');
      append(copy, node('div', 'card-meta', `${categoryLabel(item.category)} · ${item.type}`),
        node('h3', '', item.nameZh || item.name), node('p', 'numeric-preview', numericSummary(item) || item.asset),
        node('p', 'asset-name', item.nameZh ? item.name : item.asset));
      append(card, image, copy); card.addEventListener('click', () => showDetail(item)); frag.append(card);
    }
    byId('gallery').replaceChildren(frag);
  }
  render();
})();
