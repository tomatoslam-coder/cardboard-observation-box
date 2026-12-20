// ============================================================
// CARDBOARD COLLAGE RENDERER — Reusable Handmade Paper Diorama
// Reads terrain shapes, palette, standees, and props directly
// from the active Theme Seed (zero hardcoded island assumptions).
// ============================================================

export class CardboardRenderer {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.animTime = 0;
    this.cachedPattern = null;
    this.cachedPatternKey = null;

    const anchor = engine.getAnchor();
    this.cam = {
      x: anchor ? anchor.x : engine.seed.world.width / 2,
      y: anchor ? anchor.y : engine.seed.world.height / 2,
      zoom: 1.0,
      targetX: anchor ? anchor.x : engine.seed.world.width / 2,
      targetY: anchor ? anchor.y : engine.seed.world.height / 2,
      targetZoom: 1.0,
    };
  }

  setEngine(engine) {
    this.engine = engine;
    this.cachedPattern = null;
    const anchor = engine.getAnchor();
    if (anchor) {
      this.cam.x = this.cam.targetX = anchor.x;
      this.cam.y = this.cam.targetY = anchor.y;
    }
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = Math.max(320, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(240, Math.floor(rect.height * dpr));
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  invalidateTextures() {
    this.cachedPattern = null;
  }

  isColorDark(str) {
    const d = document.createElement('div');
    d.style.color = str;
    document.body.appendChild(d);
    const rgb = getComputedStyle(d).color;
    document.body.removeChild(d);
    const m = rgb.match(/\d+/g);
    return m ? (0.299 * +m[0] + 0.587 * +m[1] + 0.114 * +m[2]) / 255 < 0.45 : false;
  }

  getPalette() {
    const bg = getComputedStyle(document.documentElement).getPropertyValue('--background').trim() || '#f4efe4';
    const dark = this.isColorDark(bg);
    const p = this.engine.seed.palette[dark ? 'dark' : 'light'];
    return { dark, ...p };
  }

  getKraftPattern(pal) {
    const key = `${this.engine.seed.id}_${pal.dark ? 'd' : 'l'}`;
    if (this.cachedPattern && this.cachedPatternKey === key) return this.cachedPattern;
    const off = document.createElement('canvas');
    off.width = 96; off.height = 96;
    const octx = off.getContext('2d');
    octx.fillStyle = pal.kraftBase;
    octx.fillRect(0, 0, 96, 96);

    for (let y = 0; y < 96; y += 8) {
      octx.fillStyle = pal.dark ? 'rgba(0,0,0,0.08)' : 'rgba(95,62,28,0.065)';
      octx.fillRect(0, y, 96, 3);
      octx.fillStyle = pal.dark ? 'rgba(255,255,255,0.04)' : 'rgba(255,250,240,0.08)';
      octx.fillRect(0, y + 3, 96, 2);
    }
    for (let i = 0; i < 140; i++) {
      const sx = (i * 37) % 96;
      const sy = (i * 61) % 96;
      octx.fillStyle = (i % 3 === 0)
        ? (pal.dark ? 'rgba(255,245,225,0.07)' : 'rgba(255,250,240,0.18)')
        : (pal.dark ? 'rgba(10,7,4,0.16)' : 'rgba(78,52,26,0.12)');
      octx.fillRect(sx, sy, (i % 4) + 1, 1.3);
    }
    this.cachedPattern = this.ctx.createPattern(off, 'repeat');
    this.cachedPatternKey = key;
    return this.cachedPattern;
  }

  screenToWorld(sx, sy) {
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    return {
      x: (sx - W / 2) / this.cam.zoom + this.cam.x,
      y: (sy - H / 2) / this.cam.zoom + this.cam.y,
    };
  }

  hitTestObject(sx, sy) {
    const pt = this.screenToWorld(sx, sy);
    let nearest = null;
    let bestD = 78;
    for (const obj of this.engine.state.objects) {
      if (obj.qty <= 0 || obj.nonPinnable) continue;
      const d = Math.hypot(obj.x - pt.x, obj.y - pt.y);
      if (d < bestD) { bestD = d; nearest = obj; }
    }
    return nearest;
  }

  drawCutoutPoly(pts, fill, pal, elevated = true) {
    const ctx = this.ctx;
    ctx.save();
    if (elevated) {
      ctx.shadowColor = pal.shadow;
      ctx.shadowBlur = 12;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 7;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = pal.paperTrim;
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();
  }

  drawTape(x, y, rot, pal) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = pal.dark ? 'rgba(218, 198, 156, 0.28)' : 'rgba(244, 224, 174, 0.72)';
    ctx.fillRect(-26, -9, 52, 18);
    ctx.restore();
  }

  drawProp(prop, pal) {
    const ctx = this.ctx;
    const sway = Math.sin(this.animTime * 1.1 + prop.x * 0.01) * 2.2;
    ctx.save();
    if (prop.kind === 'tree') {
      ctx.shadowColor = pal.shadow; ctx.shadowBlur = 10; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 6;
      ctx.fillStyle = pal.kraftRim;
      ctx.fillRect(prop.x - 6, prop.y - 6, 12, 34);
      ctx.beginPath();
      ctx.moveTo(prop.x - 32 + sway, prop.y - 2);
      ctx.lineTo(prop.x + sway, prop.y - 52);
      ctx.lineTo(prop.x + 32 + sway, prop.y - 2);
      ctx.closePath();
      ctx.fillStyle = pal.treeLow; ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = pal.paperTrim; ctx.lineWidth = 2.2; ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(prop.x - 24 + sway * 1.2, prop.y - 24);
      ctx.lineTo(prop.x + sway * 1.2, prop.y - 68);
      ctx.lineTo(prop.x + 24 + sway * 1.2, prop.y - 24);
      ctx.closePath();
      ctx.fillStyle = pal.treeHigh; ctx.fill(); ctx.stroke();
    } else if (prop.kind === 'pillar' || prop.kind === 'arch') {
      ctx.shadowColor = pal.shadow; ctx.shadowBlur = 9; ctx.shadowOffsetY = 5;
      ctx.fillStyle = pal.kraftRim;
      ctx.fillRect(prop.x - 16, prop.y - 42, 32, 48);
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = pal.paperTrim; ctx.lineWidth = 2.2;
      ctx.strokeRect(prop.x - 16, prop.y - 42, 32, 48);
    } else if (prop.kind === 'counter') {
      ctx.shadowColor = pal.shadow; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6;
      ctx.fillStyle = pal.kraftRim;
      ctx.beginPath();
      ctx.roundRect(prop.x - 95, prop.y - 22, 190, 40, 8);
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = pal.paperTrim; ctx.lineWidth = 2.2; ctx.stroke();
    }
    ctx.restore();
  }

  drawObject(obj, pal) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(obj.x, obj.y);

    if (obj.drawShape === 'bridge') {
      ctx.strokeStyle = pal.kraftRim; ctx.lineWidth = 14;
      ctx.beginPath(); ctx.moveTo(-78, 0); ctx.quadraticCurveTo(0, 18, 78, 0); ctx.stroke();
      ctx.strokeStyle = pal.paperTrim; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore(); return;
    }
    if (obj.drawShape === 'shelter') {
      ctx.shadowColor = pal.shadow; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6;
      ctx.fillStyle = pal.kraftRim;
      ctx.beginPath(); ctx.moveTo(-48, 22); ctx.lineTo(0, -34); ctx.lineTo(48, 22); ctx.closePath();
      ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.strokeStyle = pal.paperTrim; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.restore(); return;
    }
    if (obj.isFire) {
      ctx.fillStyle = pal.dark ? '#5a564f' : '#9c9385';
      ctx.beginPath(); ctx.ellipse(0, 8, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
      if (obj.qty > 0) {
        const flick = Math.sin(this.animTime * 8) * 4;
        ctx.fillStyle = '#e07a32';
        ctx.beginPath(); ctx.moveTo(-14, 8); ctx.quadraticCurveTo(0, -28 + flick, 14, 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f5ca5c';
        ctx.beginPath(); ctx.moveTo(-7, 8); ctx.quadraticCurveTo(0, -14 - flick * 0.5, 7, 8); ctx.closePath(); ctx.fill();
      }
      ctx.restore(); return;
    }

    ctx.shadowColor = pal.shadow; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    ctx.fillStyle = pal.standeeRim;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = obj.pinned > 0 ? '#d96b38' : pal.kraftRim;
    ctx.lineWidth = obj.pinned > 0 ? 3 : 1.5;
    ctx.stroke();

    ctx.font = '18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(obj.glyph || '●', 0, 1);

    if (obj.pinned > 0) {
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('📌', 14, -14);
    }
    if (this.engine.state.astralMode && !obj.nonPinnable) {
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = pal.ink;
      ctx.fillText(obj.name, 0, 29);
    }
    ctx.restore();
  }

  drawStandee(ag, pal, isWalking) {
    const ctx = this.ctx;
    const isSleeping = !!this.engine.state.sleepingReason;
    const wobble = (isWalking && !ag.trance && !isSleeping) ? Math.sin(this.animTime * 9 + ag.name.charCodeAt(0)) * 0.07 : 0;
    const bob = (isWalking && !ag.trance && !isSleeping) ? Math.abs(Math.sin(this.animTime * 9)) * 3 : 0;

    ctx.save();
    ctx.translate(ag.x, ag.y - bob);
    ctx.rotate(wobble);

    ctx.fillStyle = pal.shadow;
    ctx.beginPath(); ctx.ellipse(0, 16, 18, 6.5, 0, 0, Math.PI * 2); ctx.fill();

    // White Cutout Paper Standee Margin
    ctx.fillStyle = pal.standeeRim;
    ctx.shadowColor = pal.shadow; ctx.shadowBlur = 7; ctx.shadowOffsetX = 2; ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.arc(0, -24, 15.5, 0, Math.PI * 2);
    ctx.roundRect(-15, -12, 30, 28, 9);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Shirt / Outfit
    ctx.fillStyle = ag.shirt;
    ctx.beginPath(); ctx.roundRect(-11.5, -10, 23, 23, 6); ctx.fill();

    if (ag.prop === 'sash') {
      ctx.strokeStyle = '#e5cf7b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-9, -9); ctx.lineTo(9, 10); ctx.stroke();
    } else if (ag.prop === 'book' || ag.prop === 'ledger') {
      ctx.fillStyle = '#f5ecd9';
      ctx.fillRect(5, 0, 8, 10);
      ctx.strokeStyle = '#5c4b3a'; ctx.lineWidth = 1; ctx.strokeRect(5, 0, 8, 10);
    } else if (ag.prop === 'shield') {
      ctx.fillStyle = '#9aa3ad';
      ctx.beginPath(); ctx.arc(-11, 2, 6, 0, Math.PI * 2); ctx.fill();
    }

    // Head
    ctx.fillStyle = pal.dark ? '#e5d5bc' : '#fff3df';
    ctx.beginPath(); ctx.arc(0, -24, 11.5, 0, Math.PI * 2); ctx.fill();

    // Hair / Hat
    ctx.fillStyle = ag.hair;
    if (ag.style === 'bob') {
      ctx.beginPath(); ctx.arc(0, -26, 12, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
      ctx.fillRect(-12, -26, 4, 11); ctx.fillRect(8, -26, 4, 11);
    } else if (ag.style === 'ponytail') {
      ctx.beginPath(); ctx.arc(0, -27, 11.5, Math.PI, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(12, -25, 5, 0, Math.PI * 2); ctx.fill();
    } else if (ag.style === 'spiky') {
      ctx.beginPath(); ctx.moveTo(-11, -27); ctx.lineTo(-7, -38); ctx.lineTo(-1, -32); ctx.lineTo(4, -39); ctx.lineTo(11, -27); ctx.closePath(); ctx.fill();
    } else if (ag.style === 'hat') {
      ctx.fillStyle = '#c49b5a';
      ctx.fillRect(-14, -33, 28, 5);
      ctx.beginPath(); ctx.arc(0, -33, 10, Math.PI, Math.PI * 2); ctx.fill();
    } else if (ag.style === 'wizard') {
      ctx.fillStyle = '#5a5078';
      ctx.beginPath(); ctx.moveTo(-14, -31); ctx.lineTo(0, -48); ctx.lineTo(14, -31); ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(0, -27, 11.5, Math.PI, Math.PI * 2); ctx.fill();
    }

    if (ag.style === 'headband') {
      ctx.fillStyle = '#c84b3e';
      ctx.fillRect(-11, -30, 22, 3.5);
    }

    // Eyes
    if (isSleeping) {
      ctx.strokeStyle = '#2d261f'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-6, -23); ctx.lineTo(-2, -23); ctx.moveTo(2, -23); ctx.lineTo(6, -23); ctx.stroke();
    } else if (ag.trance) {
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#2d261f'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(-4, -23, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(4, -23, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = '#2d261f';
      ctx.beginPath(); ctx.arc(-4, -23, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(4, -23, 1.6, 0, Math.PI * 2); ctx.fill();
    }

    if (ag.style === 'glasses') {
      ctx.strokeStyle = '#262423'; ctx.lineWidth = 1.3;
      ctx.strokeRect(-8, -26, 6.5, 5); ctx.strokeRect(1.5, -26, 6.5, 5);
    }

    // Quiet diegetic reaction
    if (isSleeping) {
      ctx.font = '13px sans-serif'; ctx.fillStyle = pal.inkSoft; ctx.textAlign = 'center';
      ctx.fillText('zZ', 16, -36 - (Math.sin(this.animTime * 2) * 2));
    } else if (ag.id !== this.engine.seed.anchorId && this.engine.state.astralMode && this.engine.state.astralSeconds >= 6 && this.engine.isNearAnchor(ag.x, ag.y)) {
      ctx.font = 'bold 14px sans-serif'; ctx.fillStyle = pal.ink; ctx.textAlign = 'center';
      ctx.fillText('…？', 16, -38);
    } else if (this.engine.state.act2Route === 'rebel' && this.engine.state.rebelPlayActing && ag.id === this.engine.seed.rebelActorId) {
      ctx.font = '13px sans-serif'; ctx.fillStyle = pal.ink; ctx.textAlign = 'center';
      ctx.fillText('（扮攰）', 0, -44);
    }

    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'center';
    ctx.fillText(ag.name, 0, 32);
    ctx.restore();
  }

  render(dt) {
    this.animTime += dt;
    const W = this.canvas.clientWidth;
    const H = this.canvas.clientHeight;
    if (!W || !H) return;

    const ctx = this.ctx;
    const seed = this.engine.seed;
    const st = this.engine.state;
    const pal = this.getPalette();
    const anchor = this.engine.getAnchor();

    // Smooth camera: zoomed in on Anchor normally, zoomed out over whole board in Astral Mode
    if (st.astralMode) {
      this.cam.targetX = seed.world.width * 0.5;
      this.cam.targetY = seed.world.height * 0.5;
      this.cam.targetZoom = Math.min(W / (seed.world.width * 1.04), H / (seed.world.height * 1.06));
    } else if (anchor) {
      this.cam.targetX = anchor.x;
      this.cam.targetY = anchor.y;
      this.cam.targetZoom = Math.max(0.88, Math.min(1.12, W / 780));
    }
    this.cam.x += (this.cam.targetX - this.cam.x) * 0.08;
    this.cam.y += (this.cam.targetY - this.cam.y) * 0.08;
    this.cam.zoom += (this.cam.targetZoom - this.cam.zoom) * 0.09;

    // 1. Backdrop
    ctx.fillStyle = pal.backdrop;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(this.cam.zoom, this.cam.zoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    // Optional layered paper waves
    if (seed.world.hasWaves) {
      for (let row = 0; row < 10; row++) {
        const wy = 90 + row * 155;
        const shift = Math.sin(this.animTime * 0.9 + row) * 28;
        ctx.beginPath();
        ctx.moveTo(-200, wy);
        for (let x = -200; x <= seed.world.width + 200; x += 90) {
          ctx.lineTo(x + shift, wy + Math.sin(x * 0.02 + row) * 14);
        }
        ctx.lineTo(seed.world.width + 200, wy + 160);
        ctx.lineTo(-200, wy + 160);
        ctx.closePath();
        ctx.fillStyle = row % 2 === 0 ? pal.waveA : pal.waveB;
        ctx.fill();
        ctx.strokeStyle = pal.paperTrim; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }

    // 2. Main Corrugated Cardboard Board Base + 3D Rim
    const basePts = seed.world.basePolygon;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(basePts[0][0], basePts[0][1] + 18);
    for (let i = 1; i < basePts.length; i++) ctx.lineTo(basePts[i][0], basePts[i][1] + 18);
    ctx.closePath();
    ctx.fillStyle = pal.kraftRim;
    ctx.shadowColor = pal.shadow; ctx.shadowBlur = 22; ctx.shadowOffsetY = 12;
    ctx.fill();
    ctx.restore();
    this.drawCutoutPoly(basePts, this.getKraftPattern(pal), pal, false);

    // 3. Layered Cut-Paper Terrain Patches
    for (const patch of seed.world.patches) {
      this.drawCutoutPoly(patch.pts, pal[patch.colorKey] || pal.kraftLight, pal, true);
    }
    for (const tp of (seed.world.tapes || [])) {
      this.drawTape(tp.x, tp.y, tp.rot, pal);
    }

    // 4. Cut-Paper Rivers / Paths
    for (const path of (seed.world.paths || [])) {
      const obj = path.dryObjectId ? this.engine.getObject(path.dryObjectId) : null;
      const dried = !!(obj && obj.dried);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(path.start[0], path.start[1]);
      if (path.ctrl2) ctx.bezierCurveTo(path.ctrl1[0], path.ctrl1[1], path.ctrl2[0], path.ctrl2[1], path.end[0], path.end[1]);
      else ctx.quadraticCurveTo(path.ctrl1[0], path.ctrl1[1], path.end[0], path.end[1]);
      ctx.strokeStyle = pal.paperTrim; ctx.lineWidth = (dried ? path.width * 0.55 : path.width) + 8; ctx.lineCap = 'round'; ctx.stroke();
      ctx.strokeStyle = dried ? pal.pathDry : pal[path.colorKey]; ctx.lineWidth = dried ? path.width * 0.55 : path.width; ctx.stroke();
      ctx.restore();
    }

    // 5. Cutout Props (Trees / Counters / Pillars)
    for (const prop of (seed.world.props || [])) {
      this.drawProp(prop, pal);
    }

    // Act II Cooperate Message carved/laid in world!
    if (st.act2Route === 'cooperate' && st.sandWord && seed.world.cooperateSignPos) {
      const sp = seed.world.cooperateSignPos;
      ctx.save();
      ctx.font = 'bold 34px monospace'; ctx.textAlign = 'center';
      ctx.fillStyle = '#faf6ed'; ctx.strokeStyle = pal.ink; ctx.lineWidth = 4;
      ctx.strokeText(st.sandWord, sp.x, sp.y);
      ctx.fillText(st.sandWord, sp.x, sp.y);
      ctx.restore();
    }

    // Embossed Zone Stamps
    ctx.font = '600 18px sans-serif'; ctx.fillStyle = pal.inkSoft; ctx.textAlign = 'center';
    for (const z of Object.values(seed.zones)) {
      ctx.fillText(z.name, z.cx, z.cy - 115);
    }

    // 6. Objects
    for (const obj of st.objects) {
      if (obj.qty <= 0 && !obj.isFire) continue;
      if (obj.dried) continue;
      this.drawObject(obj, pal);
    }

    // 7. Cardboard Standee Agents
    const sorted = [...st.agents].sort((a, b) => a.y - b.y);
    for (const ag of sorted) {
      const dx = ag.tx - ag.x, dy = ag.ty - ag.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1.5) {
        const step = Math.min(dist, 2.2);
        ag.x += (dx / dist) * step;
        ag.y += (dy / dist) * step;
      }
      // Strict local observability: hide agents outside Anchor's local sight in normal mode!
      if (!st.astralMode && ag.id !== seed.anchorId && !this.engine.isNearAnchor(ag.x, ag.y)) continue;
      this.drawStandee(ag, pal, dist > 2);
    }

    // Warm Dusk / Campfire Glow after 16:30
    const isDusk = st.minuteOfDay >= 16 * 60 + 30 || !!st.sleepingReason;
    const fire = st.objects.find(o => o.isFire);
    if (fire && fire.qty > 0 && isDusk) {
      const r = 210 + Math.sin(this.animTime * 5) * 14;
      const g = ctx.createRadialGradient(fire.x, fire.y, 12, fire.x, fire.y, r);
      g.addColorStop(0, 'rgba(248, 176, 82, 0.40)');
      g.addColorStop(1, 'rgba(248, 176, 82, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(fire.x, fire.y, r, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();

    // 8. Screen-space Atmosphere (Dusk/Sleep tint, Rain, Edge Cues, Astral Frame)
    if (st.sleepingReason) {
      ctx.fillStyle = pal.dark ? 'rgba(8, 11, 20, 0.42)' : 'rgba(28, 36, 56, 0.30)';
      ctx.fillRect(0, 0, W, H);
    } else if (st.minuteOfDay >= 16 * 60 + 30) {
      ctx.fillStyle = pal.dark ? 'rgba(14, 16, 26, 0.22)' : 'rgba(218, 146, 84, 0.14)';
      ctx.fillRect(0, 0, W, H);
    }

    if (st.weather === 'rain' && !st.sleepingReason) {
      ctx.strokeStyle = pal.dark ? 'rgba(190, 215, 235, 0.34)' : 'rgba(55, 88, 116, 0.34)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 40; i++) {
        const rx = ((i * 53 + this.animTime * 80) % (W + 40)) - 20;
        const ry = ((i * 79 + this.animTime * 240) % (H + 20)) - 10;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13); ctx.stroke();
      }
    }

    // Subtle off-screen directional cues in normal mode
    if (!st.astralMode && anchor && !st.sleepingReason) {
      for (const sig of st.edgeSignals) {
        const ang = Math.atan2(sig.y - anchor.y, sig.x - anchor.x);
        const ex = W / 2 + Math.cos(ang) * (W * 0.43);
        const ey = H / 2 + Math.sin(ang) * (H * 0.41);
        const p = sig.life / sig.maxLife;
        const alpha = Math.sin(p * Math.PI) * 0.85;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.strokeStyle = pal.ink; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(ex, ey, 8 + p * 18, 0, Math.PI * 2); ctx.stroke();
        ctx.font = '12px sans-serif'; ctx.fillStyle = pal.ink; ctx.textAlign = 'center';
        ctx.fillText(sig.text, ex, ey - 10);
        ctx.restore();
      }
    } else if (st.astralMode) {
      ctx.strokeStyle = 'rgba(195, 72, 66, 0.65)'; ctx.lineWidth = 3;
      const m = 12, l = 22;
      ctx.beginPath();
      ctx.moveTo(m, m + l); ctx.lineTo(m, m); ctx.lineTo(m + l, m);
      ctx.moveTo(W - m - l, m); ctx.lineTo(W - m, m); ctx.lineTo(W - m, m + l);
      ctx.moveTo(m, H - m - l); ctx.lineTo(m, H - m); ctx.lineTo(m + l, H - m);
      ctx.moveTo(W - m - l, H - m); ctx.lineTo(W - m, H - m); ctx.lineTo(W - m, H - m - l);
      ctx.stroke();
    }
  }
}
