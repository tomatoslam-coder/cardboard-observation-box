// ============================================================
// MINIMALIST CRAFT UI CONTROLLER
// Zero numbers, zero spoiler hints, clean Seed Cartridge switcher.
// ============================================================

import { ObservationEngine } from './core.js';
import { CardboardRenderer } from './cardboardRenderer.js';

export function mountObservationApp(seeds) {
  let currentSeedIndex = 0;
  let engine = new ObservationEngine(seeds[currentSeedIndex]);
  const canvas = document.getElementById('dioramaCanvas');
  const renderer = new CardboardRenderer(canvas, engine);

  let activeTab = 'diary';
  let selectedPinObjId = null;
  let toastTimer = null;

  function showQuietToast(msg) {
    const el = document.getElementById('quietToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3800);
  }

  function getDiegeticMoodHint() {
    const st = engine.state;
    if (st.act2Route === 'cooperate') return '· 留有給天空嘅暗號';
    if (st.act2Route === 'rebel') return '· 眾人似有所防備';
    if (st.awakeningStage >= 2) return '· 有人暗中記下日期';
    if (st.awakeningStage >= 1) return '· 偶爾有人多望兩眼';
    return '';
  }

  function renderUI() {
    const seed = engine.seed;
    const st = engine.state;
    const anchor = engine.getAnchor();

    document.getElementById('appTitle').textContent = seed.title;
    document.getElementById('clockDisplay').textContent = engine.formatClockLabel();
    document.getElementById('weatherDisplay').textContent = st.sleepingReason ? '' : (seed.weatherLabels[st.weather] || '');
    document.getElementById('moodWhisperBadge').textContent = getDiegeticMoodHint();

    // Seed switcher label
    const seedBtn = document.getElementById('seedSwitchBtn');
    if (seedBtn) {
      seedBtn.textContent = `🌱 ${seed.name}`;
    }

    // Notebook tab titles from Seed
    document.querySelector('[data-tab="diary"]').childNodes[0].textContent = `${seed.notebookTabs.diary} `;
    document.querySelector('[data-tab="notes"]').textContent = seed.notebookTabs.notes;
    document.querySelector('[data-tab="sketches"]').textContent = seed.notebookTabs.sketches;

    // Resonance dots (no numeric %)
    document.getElementById('orbStrip').innerHTML = [0, 1, 2].map(i =>
      `<span style="color:${i < st.resonance ? 'var(--warning)' : 'var(--border)'}">${i < st.resonance ? '●' : '○'}</span>`
    ).join('');

    // Astral toggle
    const abtn = document.getElementById('astralBtn');
    abtn.classList.toggle('is-astral', st.astralMode);
    abtn.textContent = st.astralMode ? `👁️ 返回${anchor?.name || ''}視線` : '👁️ 靈魂出竅';
    document.getElementById('astralBanner').classList.toggle('hidden', !st.astralMode);

    // Clock mode & test helper (auto-hidden in realtime!)
    const cbtn = document.getElementById('clockModeBtn');
    cbtn.textContent = st.clockMode === 'realtime' ? '⏱ 實時（09:00–17:45）' : '⏱ 測試（1小時＝1工作日）';
    document.getElementById('toConvergenceBtn').classList.toggle('hidden', st.clockMode === 'realtime');

    document.getElementById('zoneTag').textContent = st.astralMode
      ? '全景（抽離視角）'
      : (seed.zones[anchor?.zone]?.name || '');

    // Bottom whisper / Pin slot
    const whisperEl = document.getElementById('whisperLine');
    const slotEl = document.getElementById('dioramaActionSlot');
    slotEl.innerHTML = '';

    if (st.sleepingReason) {
      whisperEl.textContent = st.sleepingReason === 'weekend'
        ? '週末放假中，大家安心休息，待下個工作日 09:00 再見。'
        : '過咗 17:45 收工鐘數，大家已經休息，明日 09:00 再繼續。';
    } else if (st.astralMode) {
      if (selectedPinObjId) {
        const o = engine.getObject(selectedPinObjId);
        whisperEl.textContent = `已選中【${o.name}】—— 貼上吸引注意標籤後，經過嘅人會不自覺望多佢兩眼。`;
        const btn = document.createElement('button');
        btn.className = 'craft-btn is-active';
        btn.disabled = st.resonance < 1;
        btn.textContent = '📌 貼上吸引注意標籤';
        btn.onclick = () => {
          const res = engine.applyAttentionPin(o.id);
          if (!res.ok) { showQuietToast(res.reason || '微光尚未回復'); return; }
          showQuietToast(res.baited ? '似乎中咗佢哋嘅試探……' : `已在【${res.objName}】貼上吸引注意標籤`);
          selectedPinObjId = null;
        };
        slotEl.appendChild(btn);
      } else {
        whisperEl.textContent = `（${anchor?.name || ''}正定格發呆……點擊任何物件可貼上「吸引注意標籤」。）`;
      }
    } else {
      whisperEl.textContent = `${anchor?.name || ''}：${seed.whispers[st.whisperIdx] || ''}`;
    }

    // 16:45 Convergence Panel (ZERO numbers, ZERO spoiler tags!)
    document.getElementById('campfireDot').classList.toggle('hidden', !st.activeConvergence);
    const cbox = document.getElementById('campfireBox');
    if (st.activeConvergence) {
      const ev = st.activeConvergence;
      const carryOver = ev.day < st.day ? '（昨日留低）' : '';
      cbox.classList.remove('hidden');
      cbox.innerHTML = `
        <div class="text-xs font-semibold text-[var(--muted-foreground)]">🔥 第 ${ev.day} 個工作日 · ${seed.convergenceLabel}${carryOver}</div>
        <div class="space-y-1.5 text-[13px] leading-relaxed">
          ${ev.testimonies.map(line => `<div>${line}</div>`).join('')}
        </div>
        <div class="space-y-2 pt-1">
          ${ev.choices.map(c => `<button data-cid="${c.id}" class="speech-choice">${c.text}</button>`).join('')}
        </div>
      `;
      cbox.querySelectorAll('.speech-choice').forEach(b => {
        b.onclick = () => engine.pickConvergenceChoice(b.dataset.cid);
      });
    } else {
      cbox.classList.add('hidden');
      cbox.innerHTML = '';
    }

    renderNotebookTabs();
  }

  function renderNotebookTabs() {
    const st = engine.state;
    const seed = engine.seed;
    document.querySelectorAll('.notebook-tab').forEach(t => {
      t.classList.toggle('active', t.dataset.tab === activeTab);
    });
    document.getElementById('panelDiary').classList.toggle('hidden', activeTab !== 'diary');
    document.getElementById('panelNotes').classList.toggle('hidden', activeTab !== 'notes');
    document.getElementById('panelSketches').classList.toggle('hidden', activeTab !== 'sketches');

    if (activeTab === 'diary') {
      document.getElementById('panelDiary').innerHTML = st.diary.map(d => `
        <div class="entry-line ${d.kind}">
          <div class="text-xs font-mono text-[var(--muted-foreground)]">第 ${d.day} 日 · ${d.time}</div>
          <div>${d.text}</div>
        </div>
      `).join('');
    } else if (activeTab === 'notes') {
      const visibleBH = st.blackHistory.filter(h => h.revealedToAnchor);
      document.getElementById('panelNotes').innerHTML = visibleBH.length === 0
        ? `<div class="py-8 text-center text-xs text-[var(--muted-foreground)] leading-relaxed">呢一頁暫時仲係空白。<br/>等大家試多幾次錯，再慢慢抄低留念。</div>`
        : visibleBH.map(h => `
          <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1 text-[13px] leading-relaxed">
            <div class="font-semibold">${h.title} <span class="text-xs font-normal text-[var(--muted-foreground)]">· 第 ${h.day} 日</span></div>
            <div class="text-[var(--muted-foreground)]">${h.note}</div>
            ${h.savedSomeone ? '<div class="text-xs text-[var(--primary)]">（後來呢件事竟然幫上咗大忙。）</div>' : ''}
          </div>
        `).join('');
    } else if (activeTab === 'sketches') {
      const learned = seed.rules.filter(r => st.sharedBlueprints.includes(r.id));
      document.getElementById('panelSketches').innerHTML = learned.length === 0
        ? `<div class="py-8 text-center text-xs text-[var(--muted-foreground)] leading-relaxed">大家仲摸索緊各種物件嘅用法。<br/>有新發現嗰陣會記低喺呢度。</div>`
        : learned.map(r => `
          <div class="p-3 rounded-lg border border-[var(--border)] bg-[var(--background)] space-y-1 text-[13px] leading-relaxed">
            <div class="font-semibold">${r.name}</div>
            <div class="text-[var(--muted-foreground)]">${r.note}</div>
          </div>
        `).join('');
    }
  }

  let unsub = engine.onChange(renderUI);

  function switchSeed() {
    engine.saveState();
    unsub();
    currentSeedIndex = (currentSeedIndex + 1) % seeds.length;
    engine = new ObservationEngine(seeds[currentSeedIndex]);
    renderer.setEngine(engine);
    selectedPinObjId = null;
    unsub = engine.onChange(renderUI);
    renderUI();
    showQuietToast(`已切換主題種子：${engine.seed.name}`);
  }

  // Event bindings
  canvas.addEventListener('click', (e) => {
    if (!engine.state.astralMode) return;
    const rect = canvas.getBoundingClientRect();
    const hit = renderer.hitTestObject(e.clientX - rect.left, e.clientY - rect.top);
    if (hit) {
      selectedPinObjId = hit.id;
      renderUI();
    }
  });

  document.getElementById('astralBtn').onclick = () => {
    const res = engine.toggleAstral();
    if (!res.ok) showQuietToast(res.reason || '微光尚未回復');
    selectedPinObjId = null;
  };

  document.getElementById('clockModeBtn').onclick = () => {
    const mode = engine.toggleClockMode();
    showQuietToast(mode === 'realtime' ? '已切換為實時返工時鐘（09:00–17:45）' : '已切換為測試節奏（1 小時＝1 個工作日）');
  };

  document.getElementById('toConvergenceBtn').onclick = () => {
    engine.fastForwardToConvergence();
  };

  document.getElementById('seedSwitchBtn').onclick = switchSeed;

  document.getElementById('resetBtn').onclick = () => {
    engine.reset();
    renderer.setEngine(engine);
    selectedPinObjId = null;
    showQuietToast('已重新翻開空白手記');
  };

  document.querySelectorAll('.notebook-tab').forEach(btn => {
    btn.onclick = () => { activeTab = btn.dataset.tab; renderNotebookTabs(); };
  });

  window.addEventListener('resize', () => renderer.resize());
  window.addEventListener('themechange', () => { renderer.invalidateTextures(); renderer.render(0); });
  window.addEventListener('pagehide', () => engine.saveState());
  window.addEventListener('focus', () => engine.catchUpToNow(Date.now()));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      engine.saveState();
    } else {
      engine.catchUpToNow(Date.now());
    }
  });
  renderer.resize();
  renderUI();

  // Animation + 1-Second Engine Loop
  let simAcc = 0;
  let saveAcc = 0;
  let lastTs = performance.now();

  function frame(now) {
    const dt = Math.min(0.1, (now - lastTs) / 1000);
    lastTs = now;

    simAcc += dt;
    if (simAcc >= 1.0) {
      simAcc -= 1.0;
      engine.tick();
    }
    saveAcc += dt;
    if (saveAcc >= 12) { saveAcc = 0; engine.saveState(); }

    renderer.render(dt);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return { getEngine: () => engine, getRenderer: () => renderer, switchSeed };
}
