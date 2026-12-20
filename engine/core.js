// ============================================================
// CORE ENGINE — Theme-Agnostic Multi-Agent Observation Sandbox
// Zero theme-specific strings or hardcoded places/characters.
// All world data, characters, GOAP rules, and mysteries come
// from a pluggable Seed Cartridge (see /seeds/*.seed.js).
// ============================================================

export const WORKDAY_START_MIN = 9 * 60;       // 09:00
export const WORKDAY_END_MIN = 17 * 60 + 45;   // 17:45
export const WORKDAY_SPAN_MIN = WORKDAY_END_MIN - WORKDAY_START_MIN; // 525 min
export const CONVERGENCE_MIN = 16 * 60 + 45;   // 16:45 (1 hour before clock-out)
export const LOCAL_SIGHT_PX = 350;

export class ObservationEngine {
  constructor(seed) {
    this.seed = seed;
    this.storageKey = `obs_sandbox_v4_${seed.id}`;
    this.listeners = new Set();
    const loaded = this.loadState();
    this.state = loaded.state;
    this.syncUnlockZones();
    if (loaded.fromStorage) {
      this.catchUpToNow(Date.now());
    }
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit() {
    for (const fn of this.listeners) fn(this.state);
  }

  getDateKey(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  createFreshState() {
    const seed = this.seed;
    const objects = seed.objects.map(o => ({
      ...o,
      tags: [...o.tags],
      pinned: 0,
      dried: false,
      fuel: o.initialFuel || 0,
    }));
    const agents = seed.agents.map(a => {
      const z = seed.zones[a.startZone] || Object.values(seed.zones)[0];
      const slot = a.startSlot || 0;
      const pt = z.slots[slot] || { x: z.cx, y: z.cy };
      return {
        ...a,
        knownRules: [...a.knownRules],
        knowledgeTags: [...(a.knowledgeTags || [])],
        personalItems: (a.personalItems || []).map(p => ({ ...p, tags: [...p.tags] })),
        hunger: 18 + Math.floor(Math.random() * 10),
        thirst: 18 + Math.floor(Math.random() * 10),
        status: null,
        statusTimer: 0,
        trance: false,
        zone: a.startZone,
        slot,
        x: pt.x,
        y: pt.y,
        tx: pt.x,
        ty: pt.y,
        plan: null,
        planStep: 0,
        stepProg: 0,
        stayTimer: 35 + Math.floor(Math.random() * 50),
        awaySinceMin: null,
        awayNotice: null, // notable condition when returning from off-screen
        memory: [],       // PRIVATE per-agent Memory_Array (never leaked globally!)
      };
    });

    const nowMs = Date.now();
    return {
      version: 4,
      seedId: seed.id,
      day: 1,
      minuteOfDay: WORKDAY_START_MIN + 5, // 09:05
      clockMode: 'test',                  // 'test' (1 real hour = 09:00..17:45) | 'realtime'
      lastWorkDateKey: this.getDateKey(nowMs),
      sleepingReason: null,               // null | 'after_work' | 'weekend'
      totalTicks: 0,
      weather: 'sunny',
      weatherTimer: 300,
      resonance: 2,                       // 0..3
      resonanceCharge: 0,
      astralMode: false,
      astralSeconds: 0,
      // Epistemic Causal Tracking (Strictly NO instant penalty!)
      sharedMemoryPool: [],               // memories exchanged at 16:45 convergences
      correlatedPairs: 0,                 // genuine multi-day (trance ~ hunch) correlations
      alibiSlips: 0,                      // direct impossible-knowledge slips at convergence
      alignment: 0,                       // >= 0 benevolent (cooperate), < 0 chaotic (rebel)
      awakeningStage: 0,                  // 0, 1 (paranoia), 2 (statistical), 3 (Act II)
      act2Route: null,                    // null | 'cooperate' | 'rebel'
      sandWord: null,                     // Act II cooperate symbol/word
      rebelPlayActing: false,
      anchorZonesToday: [seed.agents.find(a => a.id === seed.anchorId)?.startZone || 'camp'],
      edgeSignals: [],
      pendingMysteries: [],
      activeConvergence: null,            // persisted across workdays if player clocked out!
      convergenceDoneDay: 0,
      lastDistantCueMin: -999,
      objects,
      agents,
      sharedBlueprints: [],
      blackHistory: [],
      diary: [
        {
          id: 1,
          day: 1,
          time: '09:05',
          kind: 'note',
          text: seed.openingDiary,
        },
      ],
      nextId: 2,
      whisperIdx: 0,
      lastSavedAt: nowMs,
    };
  }

  saveState(nowMs = Date.now()) {
    try {
      this.state.lastSavedAt = nowMs;
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (e) { /* ignore quota */ }
  }

  loadState() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return { state: this.createFreshState(), fromStorage: false };
      const parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== 4 || parsed.seedId !== this.seed.id) {
        return { state: this.createFreshState(), fromStorage: false };
      }
      if (!parsed.lastWorkDateKey) parsed.lastWorkDateKey = this.getDateKey(parsed.lastSavedAt || Date.now());
      return { state: parsed, fromStorage: true };
    } catch (e) {
      return { state: this.createFreshState(), fromStorage: false };
    }
  }

  reset() {
    localStorage.removeItem(this.storageKey);
    this.state = this.createFreshState();
    this.syncUnlockZones();
    this.emit();
  }

  // ---- Accessors ----
  getAnchor() { return this.state.agents.find(a => a.id === this.seed.anchorId); }
  getAgent(id) { return this.state.agents.find(a => a.id === id); }
  getObject(id) { return this.state.objects.find(o => o.id === id); }
  getRule(id) { return this.seed.rules.find(r => r.id === id); }
  hasBH(key) { return this.state.blackHistory.some(h => h.key === key); }

  isZoneReachable(zoneId) {
    const z = this.seed.zones[zoneId];
    if (!z) return false;
    if (!z.requiresObjectId) return true;
    const req = this.getObject(z.requiresObjectId);
    return !!(req && req.qty > 0);
  }

  syncUnlockZones() {
    for (const z of Object.values(this.seed.zones)) {
      z._open = this.isZoneReachable(z.id);
    }
  }

  isNearAnchor(x, y) {
    const a = this.getAnchor();
    if (!a) return false;
    return Math.hypot(x - a.x, y - a.y) <= LOCAL_SIGHT_PX;
  }

  formatShortTime(min) {
    const m = Math.floor(min) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  }

  formatClockLabel() {
    if (this.state.sleepingReason === 'weekend') return '週末休假中 · zZ';
    if (this.state.sleepingReason === 'after_work') return '已收工休息 · zZ';
    const m = Math.floor(this.state.minuteOfDay) % 1440;
    const h = Math.floor(m / 60);
    const period = h < 12 ? '上午' : h < 16 ? '下午' : '臨收工';
    return `第 ${this.state.day} 個工作日 · ${period} ${this.formatShortTime(m)}`;
  }

  writeDiary(kind, text) {
    this.state.diary.unshift({
      id: this.state.nextId++,
      day: this.state.day,
      time: this.formatShortTime(this.state.minuteOfDay),
      kind,
      text,
    });
    if (this.state.diary.length > 65) this.state.diary.length = 65;
  }

  emitEdgeCue(x, y, text) {
    if (this.isNearAnchor(x, y)) return;
    if (this.state.minuteOfDay - this.state.lastDistantCueMin < 45 && this.state.lastDistantCueMin > 0) return;
    this.state.lastDistantCueMin = this.state.minuteOfDay;
    this.state.edgeSignals.push({ x, y, text, life: 0, maxLife: 180 });
    if (this.state.edgeSignals.length > 4) this.state.edgeSignals.shift();
  }

  assignZoneSlot(agent, zoneId) {
    const z = this.seed.zones[zoneId] || this.seed.zones[this.seed.convergenceZoneId];
    const used = new Set(
      this.state.agents.filter(a => a.id !== agent.id && a.zone === zoneId).map(a => a.slot)
    );
    let chosen = 0;
    for (let i = 0; i < z.slots.length; i++) {
      if (!used.has(i)) { chosen = i; break; }
    }
    agent.zone = zoneId;
    agent.slot = chosen;
    agent.tx = z.slots[chosen].x;
    agent.ty = z.slots[chosen].y;
  }

  // ---- PRIVATE Epistemic Memory Recording (NO global leak!) ----
  recordPrivateMemory(agentId, entry) {
    const ag = this.getAgent(agentId);
    if (!ag) return;
    ag.memory.unshift({
      day: this.state.day,
      min: Math.floor(this.state.minuteOfDay),
      ...entry,
    });
    if (ag.memory.length > 24) ag.memory.length = 24;
  }

  // ---- GOAP Backward Chaining (Tag-based Emergence) ----
  findSourcesForTag(tag, requester) {
    const out = [];
    for (const obj of this.state.objects) {
      if (obj.qty <= 0) continue;
      if (obj.dried) continue;
      if (!this.isZoneReachable(obj.zone)) continue;
      if (obj.tags.includes(tag)) {
        out.push({ type: 'world', id: obj.id, name: obj.name, zone: obj.zone, pinned: obj.pinned > 0 });
      }
    }
    for (const peer of this.state.agents) {
      for (const item of peer.personalItems) {
        if (item.tags.includes(tag)) {
          out.push({ type: 'peer', ownerId: peer.id, id: item.id, name: item.name, zone: peer.zone, pinned: false });
        }
      }
    }
    return out;
  }

  getAgentRules(agent) {
    const ids = new Set([...agent.knownRules, ...this.state.sharedBlueprints]);
    for (const r of this.seed.rules) {
      if (r.requiresBH && this.hasBH(r.requiresBH) && agent.observant) {
        ids.add(r.id);
      }
      if (r.pinHintObjectId) {
        const pinnedObj = this.getObject(r.pinHintObjectId);
        if (pinnedObj && pinnedObj.pinned > 0) ids.add(r.id);
      }
    }
    return [...ids].map(id => this.getRule(id)).filter(Boolean);
  }

  backwardChain(agent, goalTag, depth = 0, visited = new Set()) {
    if (depth > 3 || visited.has(goalTag)) return null;
    const nextV = new Set(visited); nextV.add(goalTag);

    const direct = this.findSourcesForTag(goalTag, agent);
    if (direct.length > 0 && (depth > 0 || (this.seed.directConsumeTags || []).includes(goalTag))) {
      direct.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
      const s = direct[0];
      return {
        cost: s.pinned ? 0.5 : 1,
        usedPin: s.pinned,
        pinnedItemName: s.pinned ? s.name : null,
        steps: [{ kind: depth === 0 ? 'consume' : 'fetch', tag: goalTag, src: s, zone: s.zone }],
      };
    }

    const rules = this.getAgentRules(agent).filter(r => r.produces.includes(goalTag));
    let best = null;
    for (const r of rules) {
      if (r.dryOnly && this.state.weather === 'rain') continue;
      if (r.requiresBH && !this.hasBH(r.requiresBH)) continue;
      if (r.uniqueOut && this.getObject(r.out)?.qty > 0) continue;

      let steps = [];
      let cost = 3;
      let ok = true;
      let usedPin = false;
      let pinnedItemName = null;
      for (const inp of r.inputs) {
        const sub = this.backwardChain(agent, inp, depth + 1, nextV);
        if (!sub) { ok = false; break; }
        steps = steps.concat(sub.steps);
        cost += sub.cost;
        if (sub.usedPin) { usedPin = true; pinnedItemName = sub.pinnedItemName; }
      }
      if (!ok) continue;

      const craftZone = (this.state.act2Route === 'rebel' && agent.id !== this.seed.anchorId && this.seed.rebelHideZoneId)
        ? this.seed.rebelHideZoneId
        : (r.craftZone || this.seed.convergenceZoneId);

      steps.push({ kind: 'craft', ruleId: r.id, zone: craftZone, usedPin, pinnedItemName });
      if (!best || cost < best.cost) best = { cost, usedPin, pinnedItemName, steps };
    }
    return best;
  }

  chooseGoal(agent) {
    if (agent.id === this.seed.anchorId && this.state.astralMode) return null;
    const g = this.seed.goalSelector ? this.seed.goalSelector(agent, this) : null;
    return g;
  }

  executeCraft(agent, step) {
    const r = this.getRule(step.ruleId);
    if (!r) return;
    const inSight = this.isNearAnchor(agent.x, agent.y);

    // If this action benefited from a player Attention Pin, record ONLY as a private "lucky hunch"!
    // ZERO instant suspicion! The agent just feels lucky!
    if (step.usedPin) {
      this.recordPrivateMemory(agent.id, {
        type: 'strange_hunch',
        actor: agent.name,
        item: step.pinnedItemName || r.name,
      });
    }

    if (r.out) {
      const o = this.getObject(r.out);
      if (o) {
        const existed = o.qty > 0;
        o.qty += r.qty;
        if (r.uniqueOut) o.qty = 1;
        if (o.isFire) { o.qty = 1; o.fuel = 100; }
        this.syncUnlockZones();
        if (r.uniqueOut && !existed) {
          if (inSight && r.milestoneSightLine) {
            this.writeDiary('campfire', r.milestoneSightLine.replace('{name}', agent.name));
          } else if (!inSight && r.milestoneEdgeCue) {
            this.emitEdgeCue(o.x, o.y, r.milestoneEdgeCue);
          }
          if (this.state.act2Route === 'cooperate') this.refreshCooperateWord();
          return;
        }
      }
    }

    // Clear medical/special statuses if rule handles them
    if (r.curesStatus) {
      const patient = this.state.agents.find(a => a.status === r.curesStatus);
      if (patient) {
        patient.status = null; patient.statusTimer = 0;
        if (r.requiresBH) {
          const bh = this.state.blackHistory.find(h => h.key === r.requiresBH);
          if (bh) { bh.savedSomeone = true; bh.revealedToAnchor = true; }
        }
        if (inSight && r.sightLine) {
          this.writeDiary('campfire', r.sightLine.replace('{name}', agent.name).replace('{target}', patient.name));
        }
        return;
      }
    }

    if (r.shareOnDemo && !this.state.sharedBlueprints.includes(r.id)) {
      this.state.sharedBlueprints.push(r.id);
    }

    // Only write a sparse diary note if Anchor ACTUALLY witnessed it!
    if (inSight && r.sightLine && Math.random() < 0.65) {
      this.writeDiary('note', r.sightLine.replace('{name}', agent.name));
    } else if (!inSight && r.edgeCue) {
      this.emitEdgeCue(agent.x, agent.y, r.edgeCue);
    }
  }

  recordBlackHistory(key, title, who, note, objId, revealTag, inSight) {
    if (this.hasBH(key)) return;
    this.state.blackHistory.unshift({
      key, day: this.state.day, title, who, note, savedSomeone: false,
      revealedToAnchor: inSight,
    });
    if (objId && revealTag) {
      const o = this.getObject(objId);
      if (o) {
        if (!o.tags.includes(revealTag)) o.tags.push(revealTag);
        o.tags = o.tags.filter(t => t !== '#未知食物' && t !== '#未鑑定');
      }
    }
    if (inSight) {
      this.writeDiary('note', `親眼見到${who}出咗件窘事：${note}`);
    }
  }

  // ---- DAILY 16:45 CONVERGENCE + EPISTEMIC MEMORY CORRELATION ----
  queueMystery(key) {
    if (this.state.pendingMysteries.some(m => m.key === key) || this.state.pendingMysteries.length >= 2) return;
    const tpl = this.seed.mysteries.find(m => m.key === key);
    if (!tpl) return;
    const visited = this.state.anchorZonesToday || [];
    const choices = tpl.choices.map(c => ({
      ...c,
      needsAlibi: c.alibiZone ? !visited.includes(c.alibiZone) : false,
    }));
    this.state.pendingMysteries.push({
      key: tpl.key,
      day: this.state.day,
      testimonies: [...tpl.testimonies],
      choices,
    });
  }

  startDailyConvergence() {
    if (this.state.convergenceDoneDay === this.state.day) return;
    this.state.convergenceDoneDay = this.state.day;

    // 1. Everyone gathers at the Convergence Zone (camp / tavern / canteen)
    for (const a of this.state.agents) {
      a.plan = null;
      this.assignZoneSlot(a, this.seed.convergenceZoneId);
    }

    // 2. Reveal hidden Black History anecdotes through evening chatter
    for (const bh of this.state.blackHistory) {
      if (!bh.revealedToAnchor) {
        bh.revealedToAnchor = true;
        this.writeDiary('campfire', `${this.seed.convergenceLabel}傾開先知，${bh.who}今日原來遇過件窘事：${bh.note}`);
      }
    }

    // 3. EPISTEMIC CORRELATION ENGINE:
    //    Only NOW do private memories from separate agents meet!
    //    Check if witnessed 'anchor_trance' timestamps correlate across MULTIPLE days with 'strange_hunch' timestamps!
    this.evaluateEpistemicCorrelations();

    // 4. Queue at least one rich mystery with boasting/rumor bias for player to collapse
    if (this.state.pendingMysteries.length === 0 && !this.state.activeConvergence) {
      const mList = this.seed.mysteries;
      if (mList.length > 0) {
        const pick = mList[(this.state.day - 1) % mList.length];
        this.queueMystery(pick.key);
      }
    }

    if (!this.state.activeConvergence && this.state.pendingMysteries.length > 0) {
      this.state.activeConvergence = this.state.pendingMysteries.shift();
      this.writeDiary('campfire', this.seed.convergenceOpeningLine);
    }
    this.emit();
  }

  // Genuine, fair, multi-day causal correlation! Never fires on the 1st isolated time!
  evaluateEpistemicCorrelations() {
    // Pool today's private memories from all agents into the shared conversation log
    for (const ag of this.state.agents) {
      for (const m of ag.memory) {
        if (m.day === this.state.day && !m._shared) {
          m._shared = true;
          this.state.sharedMemoryPool.push({ ...m, holder: ag.name });
        }
      }
    }
    if (this.state.sharedMemoryPool.length > 120) {
      this.state.sharedMemoryPool = this.state.sharedMemoryPool.slice(-120);
    }

    // Count distinct days/events where a witnessed trance preceded a strange_hunch within 90 in-world mins
    const trances = this.state.sharedMemoryPool.filter(m => m.type === 'anchor_trance');
    const hunches = this.state.sharedMemoryPool.filter(m => m.type === 'strange_hunch');

    let matched = 0;
    const usedHunch = new Set();
    for (const tr of trances) {
      const idx = hunches.findIndex((h, i) =>
        !usedHunch.has(i) && h.day === tr.day && h.min >= tr.min && (h.min - tr.min) <= 90
      );
      if (idx >= 0) {
        usedHunch.add(idx);
        matched += 1;
      }
    }
    // Also count excessive repeated unexplainable hunches (starting only from the 4th+ time!)
    const extraHunchPatterns = Math.max(0, hunches.length - 3);
    this.state.correlatedPairs = matched + extraHunchPatterns;

    this.checkAwakeningTransitions();
  }

  checkAwakeningTransitions() {
    // Combined evidence score: requires MULTIPLE correlated patterns OR repeated alibi slips!
    // 1 isolated trance or 1 pin = 0 evidence!
    const evidence = this.state.correlatedPairs + this.state.alibiSlips * 2.5;
    const beats = this.seed.awakeningBeats;

    if (evidence >= 3 && this.state.awakeningStage < 1) {
      this.state.awakeningStage = 1;
      this.writeDiary('eerie', beats.stage1);
    }
    if (evidence >= 5 && this.state.awakeningStage < 2) {
      this.state.awakeningStage = 2;
      this.writeDiary('eerie', beats.stage2);
    }
    if (evidence >= 7.5 && this.state.awakeningStage < 3) {
      this.state.awakeningStage = 3;
      if (this.state.alignment >= 0) {
        this.state.act2Route = 'cooperate';
        this.refreshCooperateWord();
        this.writeDiary('campfire', beats.cooperate);
      } else {
        this.state.act2Route = 'rebel';
        this.state.rebelPlayActing = true;
        this.writeDiary('eerie', beats.rebel);
      }
    }
  }

  refreshCooperateWord() {
    if (this.state.act2Route !== 'cooperate' || !this.seed.cooperateWords) return;
    this.state.sandWord = this.seed.cooperateWords(this);
  }

  pickConvergenceChoice(choiceId) {
    const ev = this.state.activeConvergence;
    if (!ev) return;
    const c = ev.choices.find(x => x.id === choiceId) || ev.choices[ev.choices.length - 1];

    this.state.alignment += (c.align || 0);
    this.writeDiary('campfire', `我開口話：${c.text}`);

    // Direct Alibi Slip! (Only if you literally said something Anchor had no way of knowing!)
    if (c.needsAlibi) {
      this.state.alibiSlips += 1;
      const zName = this.seed.zones[c.alibiZone]?.name || '嗰邊';
      this.writeDiary('eerie', this.seed.alibiSlipLine.replace('{zone}', zName));
      this.checkAwakeningTransitions();
    }

    // Apply seed-specific narrative outcome cleanly
    if (c.unlockRuleId && !this.state.sharedBlueprints.includes(c.unlockRuleId)) {
      this.state.sharedBlueprints.push(c.unlockRuleId);
    }
    if (c.revealBH) {
      const bhSpec = c.revealBH;
      this.recordBlackHistory(bhSpec.key, bhSpec.title, bhSpec.who, bhSpec.note, bhSpec.objId, bhSpec.tag, false);
      const bh = this.state.blackHistory.find(h => h.key === bhSpec.key);
      if (bh) bh.revealedToAnchor = true;
    }
    if (c.addObjectId) {
      const o = this.getObject(c.addObjectId);
      if (o) o.qty += 1;
    }
    if (c.replyLine) {
      this.writeDiary(c.replyKind || 'campfire', c.replyLine);
    }

    this.state.activeConvergence = this.state.pendingMysteries.shift() || null;
    this.saveState();
    this.emit();
  }

  // ---- Player Restraint Actions ----
  toggleAstral() {
    if (this.state.astralMode) {
      this.state.astralMode = false;
      this.state.astralSeconds = 0;
      const a = this.getAnchor();
      if (a) a.trance = false;
      this.emit();
      return { ok: true, mode: 'local' };
    }
    if (this.state.resonance < 1) return { ok: false, reason: '微光尚未回復' };
    this.state.resonance -= 1;
    this.state.astralMode = true;
    this.state.astralSeconds = 0;
    const a = this.getAnchor();
    if (a) a.trance = true;
    this.emit();
    return { ok: true, mode: 'astral' };
  }

  applyAttentionPin(objId) {
    const obj = this.getObject(objId);
    if (!obj) return { ok: false };
    if (this.state.resonance < 1) return { ok: false, reason: '微光尚未回復' };
    this.state.resonance -= 1;

    // Rebel play-acting bait check (Act II only)
    if (this.state.act2Route === 'rebel' && this.state.rebelPlayActing) {
      this.state.rebelPlayActing = false;
      this.writeDiary('eerie', this.seed.rebelBaitLine);
      this.emit();
      return { ok: true, baited: true };
    }

    obj.pinned = 320;
    this.state.alignment += 1;
    // IMPORTANT: ZERO instant suspicion added here! Suspicion only forms later if witnesses correlate memories!
    this.saveState();
    this.emit();
    return { ok: true, objName: obj.name };
  }

  toggleClockMode() {
    this.state.clockMode = this.state.clockMode === 'test' ? 'realtime' : 'test';
    this.state.sleepingReason = null;
    const nowMs = Date.now();
    this.state.lastSavedAt = nowMs;
    this.state.lastWorkDateKey = this.getDateKey(nowMs);
    if (this.state.clockMode === 'realtime') {
      this.syncRealTimeClock(nowMs);
    }
    this.saveState();
    this.emit();
    return this.state.clockMode;
  }

  syncRealTimeClock(nowMs = Date.now()) {
    const now = new Date(nowMs);
    const dow = now.getDay();
    if (dow === 0 || dow === 6) {
      this.state.sleepingReason = 'weekend';
      for (const a of this.state.agents) {
        if (a.zone !== this.seed.convergenceZoneId) this.assignZoneSlot(a, this.seed.convergenceZoneId);
      }
      return false;
    }
    const curMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
    if (curMin < WORKDAY_START_MIN || curMin >= WORKDAY_END_MIN) {
      this.state.sleepingReason = 'after_work';
      for (const a of this.state.agents) {
        if (a.zone !== this.seed.convergenceZoneId) this.assignZoneSlot(a, this.seed.convergenceZoneId);
      }
      return false;
    }
    this.state.sleepingReason = null;
    const todayKey = this.getDateKey(nowMs);
    if (this.state.lastWorkDateKey && todayKey !== this.state.lastWorkDateKey) {
      this.state.lastWorkDateKey = todayKey;
      this.onNewWorkday();
    } else if (!this.state.lastWorkDateKey) {
      this.state.lastWorkDateKey = todayKey;
    }
    this.state.minuteOfDay = curMin;
    return true;
  }

  // Collect all valid Mon-Fri [09:00, 17:45] intervals between startMs and endMs
  collectRealTimeWorkdaySegments(startMs, endMs) {
    const MAX_SPAN_MS = 7 * 24 * 3600 * 1000; // cap catch-up to latest 7 calendar days
    const clampedStart = Math.max(startMs, endMs - MAX_SPAN_MS);
    if (endMs <= clampedStart + 15000) return [];

    const segments = [];
    const cursor = new Date(clampedStart);
    cursor.setHours(0, 0, 0, 0);

    const endDay = new Date(endMs);
    endDay.setHours(0, 0, 0, 0);

    while (cursor.getTime() <= endDay.getTime()) {
      const dow = cursor.getDay();
      if (dow !== 0 && dow !== 6) {
        const dayStartMs = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate(), 9, 0, 0, 0).getTime();
        const dayEndMs = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate(), 17, 45, 0, 0).getTime();
        const segStart = Math.max(clampedStart, dayStartMs);
        const segEnd = Math.min(endMs, dayEndMs);
        if (segEnd > segStart + 10000) {
          const sDate = new Date(segStart);
          const eDate = new Date(segEnd);
          segments.push({
            dateKey: this.getDateKey(segStart),
            startMin: sDate.getHours() * 60 + sDate.getMinutes() + sDate.getSeconds() / 60,
            endMin: eDate.getHours() * 60 + eDate.getMinutes() + eDate.getSeconds() / 60,
          });
        }
      }
      cursor.setDate(cursor.getDate() + 1);
    }
    return segments;
  }

  // Silent Catch-Up on startup or returning from background tab / sleep!
  // Zero background CPU/battery usage while closed; feels 100% alive upon return.
  catchUpToNow(nowMs = Date.now()) {
    const lastMs = this.state.lastSavedAt || nowMs;
    const elapsedSec = Math.max(0, (nowMs - lastMs) / 1000);
    if (elapsedSec < 4) return 0;

    // Exit Astral Mode cleanly if player closed app while out-of-body
    if (this.state.astralMode) {
      this.state.astralMode = false;
      this.state.astralSeconds = 0;
      const a = this.getAnchor();
      if (a) a.trance = false;
    }

    let simulatedMinutes = 0;

    if (this.state.clockMode === 'realtime') {
      const segments = this.collectRealTimeWorkdaySegments(lastMs, nowMs);
      for (const seg of segments) {
        if (this.state.lastWorkDateKey && seg.dateKey !== this.state.lastWorkDateKey) {
          this.state.lastWorkDateKey = seg.dateKey;
          this.state.minuteOfDay = WORKDAY_START_MIN;
          this.onNewWorkday();
        } else {
          this.state.lastWorkDateKey = seg.dateKey;
        }

        let cur = seg.startMin;
        const stepMin = 4; // simulate every ~4 real workday minutes
        while (cur < seg.endMin) {
          const next = Math.min(seg.endMin, cur + stepMin);
          simulatedMinutes += (next - cur);
          cur = next;
          this.state.minuteOfDay = cur;
          this.stepLogic(true);
          if (cur >= CONVERGENCE_MIN && this.state.convergenceDoneDay !== this.state.day) {
            this.startDailyConvergence();
          }
        }
      }
      // Finalize exact current real-time clock or after-work/weekend sleep
      this.syncRealTimeClock(nowMs);
    } else {
      // Test Mode: 1 real hour = 1 full workday (525 min). Cap at 5 workdays.
      const cappedSec = Math.min(elapsedSec, 5 * 3600);
      const totalWorkMin = cappedSec * (WORKDAY_SPAN_MIN / 3600);
      let remaining = totalWorkMin;
      const stepMin = 3;
      while (remaining > 0.1) {
        const dtMin = Math.min(remaining, stepMin);
        remaining -= dtMin;
        simulatedMinutes += dtMin;
        this.state.minuteOfDay += dtMin;
        if (this.state.minuteOfDay >= WORKDAY_END_MIN) {
          this.state.minuteOfDay = WORKDAY_START_MIN;
          this.onNewWorkday();
        }
        this.stepLogic(true);
        if (this.state.minuteOfDay >= CONVERGENCE_MIN && this.state.convergenceDoneDay !== this.state.day) {
          this.startDailyConvergence();
        }
      }
    }

    // Snap standees cleanly to their latest positions so they don't zip across screen on wake
    for (const ag of this.state.agents) {
      ag.x = ag.tx;
      ag.y = ag.ty;
    }
    this.saveState(nowMs);
    this.emit();
    return simulatedMinutes;
  }

  fastForwardToConvergence() {
    if (this.state.clockMode === 'realtime') return;
    let guard = 0;
    while (guard < 4500) {
      this.state.minuteOfDay += 4;
      if (this.state.minuteOfDay >= WORKDAY_END_MIN) {
        this.state.minuteOfDay = WORKDAY_START_MIN;
        this.onNewWorkday();
      }
      if (guard % 22 === 0) this.stepLogic(true);
      if (this.state.minuteOfDay >= CONVERGENCE_MIN && this.state.convergenceDoneDay !== this.state.day) {
        this.startDailyConvergence();
        break;
      }
      guard += 1;
    }
    this.saveState();
    this.emit();
  }

  onNewWorkday() {
    this.state.day += 1;
    this.state.lastDistantCueMin = -999;
    this.state.anchorZonesToday = [this.getAnchor()?.zone || this.seed.convergenceZoneId];
    if (this.seed.onNewWorkday) this.seed.onNewWorkday(this);
    if (this.state.act2Route === 'cooperate') this.refreshCooperateWord();
    this.writeDiary('note', this.seed.morningLine.replace('{day}', String(this.state.day)));
  }

  // ---- 1-Second Simulation Tick (with background-tab wall-clock catch-up!) ----
  tick(nowMs = Date.now()) {
    // If tab was throttled in background for >= 8 seconds, silently catch up first!
    if (this.state.lastSavedAt && (nowMs - this.state.lastSavedAt) >= 8000 && !this.state.astralMode) {
      this.catchUpToNow(nowMs);
      return;
    }

    if (this.state.clockMode === 'realtime') {
      const active = this.syncRealTimeClock(nowMs);
      this.state.lastSavedAt = nowMs;
      if (!active) {
        this.emit();
        return;
      }
    } else {
      this.state.sleepingReason = null;
      this.state.minuteOfDay += WORKDAY_SPAN_MIN / 3600;
      if (this.state.minuteOfDay >= WORKDAY_END_MIN) {
        this.state.minuteOfDay = WORKDAY_START_MIN;
        this.onNewWorkday();
      }
      this.state.lastSavedAt = nowMs;
    }

    this.stepLogic(false);
    this.emit();
  }

  stepLogic(isFastForward) {
    this.state.totalTicks += 1;

    // Fade edge signals
    for (const sig of this.state.edgeSignals) sig.life += 1;
    this.state.edgeSignals = this.state.edgeSignals.filter(s => s.life < s.maxLife);

    if (this.state.totalTicks % 26 === 0 && !this.state.astralMode) {
      this.state.whisperIdx = (this.state.whisperIdx + 1) % this.seed.whispers.length;
    }

    // Anchor Astral Trance Check:
    // ONLY recorded if someone is actually nearby AND player lingers >= 6 seconds!
    // If Anchor is ALONE -> 100% invisible, ZERO trace!
    const anchor = this.getAnchor();
    if (anchor) {
      anchor.trance = this.state.astralMode;
      if (!this.state.anchorZonesToday.includes(anchor.zone)) {
        this.state.anchorZonesToday.push(anchor.zone);
      }
      if (this.state.astralMode) {
        this.state.astralSeconds += 1;
        const nearby = this.state.agents.filter(a => a.id !== anchor.id && Math.hypot(a.x - anchor.x, a.y - anchor.y) < LOCAL_SIGHT_PX);
        if (nearby.length > 0 && this.state.astralSeconds >= 6 && (this.state.astralSeconds - 6) % 14 === 0) {
          // Record ONLY into the nearby witness's private memory! (No global alarm!)
          const witness = nearby[Math.floor(Math.random() * nearby.length)];
          this.recordPrivateMemory(witness.id, {
            type: 'anchor_trance',
            actor: anchor.name,
          });
        }
      }
    }

    // Slow natural resonance refill when NOT astral
    if (!this.state.astralMode && this.state.resonance < 3) {
      this.state.resonanceCharge += 1.3;
      if (this.state.resonanceCharge >= 100) {
        this.state.resonanceCharge = 0;
        this.state.resonance += 1;
      }
    }

    for (const obj of this.state.objects) {
      if (obj.pinned > 0) obj.pinned -= 1;
      if (obj.isFire && obj.qty > 0) {
        obj.fuel -= this.state.weather === 'rain' ? 0.5 : 0.12;
        if (obj.fuel <= 0) {
          obj.qty = 0; obj.fuel = 0;
          if (obj.byproductId) {
            const by = this.getObject(obj.byproductId);
            if (by) by.qty += 1;
          }
        }
      }
    }

    // Natural weather cycle (never player-controlled)
    this.state.weatherTimer -= 1;
    if (this.state.weatherTimer <= 0) {
      const r = Math.random();
      if (r < 0.52) { this.state.weather = 'sunny'; this.state.weatherTimer = 340; }
      else if (r < 0.78) { this.state.weather = 'cloudy'; this.state.weatherTimer = 260; }
      else if (r < 0.92) {
        this.state.weather = 'rain'; this.state.weatherTimer = 180;
        if (this.seed.onWeatherChange) this.seed.onWeatherChange('rain', this);
      } else {
        this.state.weather = 'drought'; this.state.weatherTimer = 220;
        if (this.seed.onWeatherChange) this.seed.onWeatherChange('drought', this);
      }
    }

    // 16:45 Daily Convergence!
    if (this.state.minuteOfDay >= CONVERGENCE_MIN && this.state.convergenceDoneDay !== this.state.day) {
      this.startDailyConvergence();
    }

    const isEvening = this.state.minuteOfDay >= CONVERGENCE_MIN;

    // Calm Agent Updates (NO walking-spam in diary!)
    for (const ag of this.state.agents) {
      ag.hunger = Math.min(100, ag.hunger + 0.08);
      ag.thirst = Math.min(100, ag.thirst + (this.state.weather === 'drought' ? 0.14 : 0.09));
      if (ag.status) {
        ag.statusTimer -= 1;
        if (ag.statusTimer <= 0) ag.status = null;
      }

      if (ag.id === this.seed.anchorId && this.state.astralMode) continue;

      if (isEvening) {
        if (ag.zone !== this.seed.convergenceZoneId) this.assignZoneSlot(ag, this.seed.convergenceZoneId);
        continue;
      }

      // Active GOAP plan
      if (ag.plan && ag.plan.steps.length > 0) {
        const st = ag.plan.steps[ag.planStep];
        if (!st) { ag.plan = null; continue; }
        if (ag.zone !== st.zone) this.assignZoneSlot(ag, st.zone);
        ag.stepProg += 6;
        if (ag.stepProg >= 100) {
          ag.stepProg = 0;
          if (st.kind === 'craft') this.executeCraft(ag, st);
          else if (st.kind === 'consume') {
            const o = this.getObject(st.src.id);
            if (o && o.qty > 0) {
              if (!o.infinite) o.qty -= 1;
              if (st.tag === '#可飲用') ag.thirst = Math.max(0, ag.thirst - 55);
              if (st.tag === '#可食用') ag.hunger = Math.max(0, ag.hunger - 55);
            }
          }
          ag.planStep += 1;
          if (ag.planStep >= ag.plan.steps.length) { ag.plan = null; ag.planStep = 0; }
        }
        continue;
      }

      ag.stayTimer -= 1;
      if (ag.stayTimer > 0) continue;
      ag.stayTimer = 35 + Math.floor(Math.random() * 45);

      const goal = this.chooseGoal(ag);
      if (goal) {
        const plan = this.backwardChain(ag, goal.tag, 0, new Set());
        if (plan) {
          ag.plan = { goalTag: goal.tag, steps: plan.steps };
          ag.planStep = 0; ag.stepProg = 0;
          continue;
        } else if (this.seed.onDeadlockTrial && !isFastForward) {
          this.seed.onDeadlockTrial(ag, goal.tag, this);
        }
      }

      // Calm purposeful roaming (ZERO routine walk-spam in diary!)
      const prefs = ag.roamZones || [this.seed.convergenceZoneId];
      const nextZ = prefs[Math.floor(Math.random() * prefs.length)];
      if (nextZ !== ag.zone && this.isZoneReachable(nextZ)) {
        const anchorZone = anchor?.zone;
        const wasAwayLong = ag.awaySinceMin !== null && (this.state.minuteOfDay - ag.awaySinceMin) >= 75;

        if (ag.id !== this.seed.anchorId && nextZ !== anchorZone && ag.awaySinceMin === null) {
          ag.awaySinceMin = this.state.minuteOfDay;
        }

        this.assignZoneSlot(ag, nextZ);

        // Only write a sparse diary note if someone returns after a LONG absence with a notable visual cue!
        if (ag.id !== this.seed.anchorId && nextZ === anchorZone && wasAwayLong && ag.awayNotice) {
          this.writeDiary('note', ag.awayNotice);
          ag.awayNotice = null;
          ag.awaySinceMin = null;
        } else if (ag.id !== this.seed.anchorId && nextZ === anchorZone) {
          ag.awaySinceMin = null;
        }

        // Trigger off-screen mystery hooks naturally
        if (this.seed.onZoneEnter) this.seed.onZoneEnter(ag, nextZ, this);
      }
    }
  }
}
