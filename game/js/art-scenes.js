// SECOND LIGHT — scene construction. A seeded generator lays ~62 motifs over
// five perspective rows on a layered painted backdrop, then applies the
// scene's drifts to a copy to make the REMEMBERED painting. The same seed
// always rebuilds the same pair, which is what makes Daily and the
// screenshot modes deterministic.

'use strict';

(function () {
  const W = 600, H = 470;
  SL.PANEL_W = W; SL.PANEL_H = H;

  // mulberry32: tiny deterministic PRNG, good enough for layout jitter.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  SL.rng = rng;
  function shuffled(list, rand) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  SL.shuffled = shuffled;

  // ---- backdrop painting -------------------------------------------------
  function skyGradient(ctx, chapter) {
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, chapter.sky[0]);
    grad.addColorStop(0.45, chapter.sky[1]);
    grad.addColorStop(0.72, chapter.sky[2]);
    grad.addColorStop(1, chapter.ground[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  }
  function groundBand(ctx, chapter, rand, horizon) {
    const grad = ctx.createLinearGradient(0, horizon, 0, H);
    grad.addColorStop(0, chapter.ground[0]);
    grad.addColorStop(1, chapter.ground[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, horizon, W, H - horizon);
    // Winding path of light down the middle ground.
    ctx.beginPath();
    ctx.moveTo(W * 0.44, horizon);
    ctx.bezierCurveTo(W * 0.40, horizon + 90, W * 0.58, horizon + 170, W * 0.52, H);
    ctx.lineTo(W * 0.78, H);
    ctx.bezierCurveTo(W * 0.72, horizon + 160, W * 0.56, horizon + 80, W * 0.60, horizon);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255,246,220,0.20)';
    ctx.fill();
    // Seeded texture: speckles and short strokes so no ground reads flat.
    for (let i = 0; i < 340; i++) {
      const x = rand() * W, y = horizon + rand() * (H - horizon);
      const depth = (y - horizon) / (H - horizon);
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(10,10,30,0.12)';
      ctx.beginPath();
      ctx.ellipse(x, y, 2 + depth * 7 * rand(), 1 + depth * 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 90; i++) {
      const x = rand() * W, y = horizon + 14 + rand() * (H - horizon - 20);
      ctx.strokeStyle = 'rgba(255,255,255,0.13)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 6 - rand() * 6); ctx.stroke();
    }
  }
  function hillLayer(ctx, colour, baseY, amp, rand) {
    ctx.beginPath(); ctx.moveTo(0, baseY);
    let x = 0;
    while (x < W) {
      const step = 60 + rand() * 90;
      ctx.quadraticCurveTo(x + step / 2, baseY - amp * (0.4 + rand()), x + step, baseY - rand() * amp * 0.4);
      x += step;
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle = colour; ctx.fill();
  }
  function distantSilhouettes(ctx, chapter, rand, baseY) {
    ctx.fillStyle = chapter.mid;
    for (let x = 8; x < W - 20; x += 34 + rand() * 44) {
      const kind = rand();
      if (kind < 0.45) {           // little house
        const w = 30 + rand() * 22, h = 20 + rand() * 16;
        ctx.fillRect(x, baseY - h, w, h);
        ctx.beginPath(); ctx.moveTo(x - 4, baseY - h); ctx.lineTo(x + w + 4, baseY - h);
        ctx.lineTo(x + w / 2, baseY - h - 15 - rand() * 8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,233,168,0.85)';
        ctx.fillRect(x + w * 0.3, baseY - h * 0.62, 5, 6);
        ctx.fillStyle = chapter.mid;
      } else if (kind < 0.8) {     // pine spike
        const h = 34 + rand() * 30;
        ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x + 11, baseY - h);
        ctx.lineTo(x + 22, baseY); ctx.closePath(); ctx.fill();
      } else {                     // dome / tent bump
        ctx.beginPath(); ctx.arc(x + 16, baseY, 16 + rand() * 8, Math.PI, 0); ctx.fill();
      }
    }
  }
  function celestial(ctx, chapter, rand, night) {
    if (night) {
      for (let i = 0; i < 130; i++) {
        const x = rand() * W, y = rand() * 190, r = rand() * 1.7 + 0.4;
        ctx.fillStyle = `rgba(255,248,220,${0.35 + rand() * 0.65})`;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f7ead0';
      ctx.beginPath(); ctx.arc(492, 66, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = chapter.sky[0];
      ctx.beginPath(); ctx.arc(478, 56, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,0.16)';
      ctx.beginPath(); ctx.arc(492, 66, 48, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,236,170,0.35)';
      ctx.beginPath(); ctx.arc(96, 74, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffedb5';
      ctx.beginPath(); ctx.arc(96, 74, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff8e2';
      ctx.beginPath(); ctx.arc(88, 66, 22, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 7; i++) { // clouds
        const x = rand() * W, y = 30 + rand() * 90;
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        for (let p = 0; p < 4; p++) {
          ctx.beginPath();
          ctx.ellipse(x + p * 22 - 30, y + (p % 2) * 5, 26 - p * 3, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.strokeStyle = 'rgba(30,30,60,0.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { // birds
        const x = 160 + rand() * 380, y = 40 + rand() * 80, s = 5 + rand() * 5;
        ctx.beginPath();
        ctx.moveTo(x - s, y); ctx.quadraticCurveTo(x - s / 2, y - s * 0.8, x, y);
        ctx.quadraticCurveTo(x + s / 2, y - s * 0.8, x + s, y);
        ctx.stroke();
      }
    }
  }
  function chapterExtras(ctx, chapter, rand, horizon) {
    ctx.save();
    if (chapter.id === 'glasshouse') {
      // Glass panes: pale mullion grid over the whole sky.
      ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 3;
      for (let x = 0; x <= W; x += 75) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 30, horizon); ctx.stroke(); }
      for (let y = 34; y < horizon; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y - 12); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath(); ctx.moveTo(120, 0); ctx.lineTo(260, 0); ctx.lineTo(150, horizon); ctx.lineTo(40, horizon); ctx.closePath(); ctx.fill();
    } else if (chapter.id === 'night-market') {
      // Strings of festival bulbs sagging across the market.
      for (let row = 0; row < 3; row++) {
        const y0 = 42 + row * 44;
        ctx.strokeStyle = 'rgba(20,16,50,0.7)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-10, y0);
        ctx.quadraticCurveTo(W / 2, y0 + 52, W + 10, y0 - 8); ctx.stroke();
        const cols = ['#ffd98a', '#f28bab', '#63d6cd', '#ff9a66'];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14;
          const x = -10 + t * (W + 20);
          const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 52) + t * t * (y0 - 8);
          ctx.fillStyle = cols[(i + row) % 4];
          ctx.beginPath(); ctx.arc(x, y + 7, 4.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,230,170,0.22)';
          ctx.beginPath(); ctx.arc(x, y + 7, 10, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (chapter.id === 'alpine') {
      // Snow peaks with lit ridges.
      for (let i = 0; i < 5; i++) {
        const x = i * 138 - 30, peak = 60 + rand() * 60;
        ctx.fillStyle = chapter.far;
        ctx.beginPath(); ctx.moveTo(x, horizon); ctx.lineTo(x + 80, horizon - peak - 60);
        ctx.lineTo(x + 165, horizon); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(x + 58, horizon - peak - 26); ctx.lineTo(x + 80, horizon - peak - 60);
        ctx.lineTo(x + 103, horizon - peak - 24); ctx.lineTo(x + 88, horizon - peak - 34);
        ctx.lineTo(x + 76, horizon - peak - 22); ctx.closePath(); ctx.fill();
      }
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath(); ctx.arc(rand() * W, rand() * horizon, 1.4 + rand() * 1.6, 0, Math.PI * 2); ctx.fill();
      }
    } else if (chapter.id === 'clocktower') {
      // Giant gear silhouettes turning behind the shelves.
      const gear = (cx, cy, r, teeth, colour) => {
        ctx.fillStyle = colour;
        for (let i = 0; i < teeth; i++) {
          const a = (i / teeth) * Math.PI * 2;
          ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
          ctx.fillRect(r - 4, -7, 16, 14); ctx.restore();
        }
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = chapter.sky[1];
        ctx.beginPath(); ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2); ctx.fill();
      };
      gear(96, 92, 62, 10, 'rgba(70,50,28,0.55)');
      gear(512, 70, 46, 9, 'rgba(70,50,28,0.45)');
      gear(452, 150, 30, 8, 'rgba(70,50,28,0.4)');
      // Shelf lines with book spines along the horizon.
      for (let x = 6; x < W - 10; x += 13) {
        const h = 26 + rand() * 30;
        ctx.fillStyle = ['#8a4a3a', '#3a5a8a', '#7a6a2a', '#5a3a6e', '#2e6b5e'][Math.floor(rand() * 5)];
        ctx.fillRect(x, horizon - h, 10, h);
        ctx.fillStyle = 'rgba(255,240,200,0.5)';
        ctx.fillRect(x + 2, horizon - h + 4, 6, 2.4);
      }
    } else if (chapter.id === 'caravan') {
      // Layered dunes with wind-combed ridges.
      for (let layer = 0; layer < 3; layer++) {
        ctx.fillStyle = [chapter.far, chapter.mid, chapter.ground[0]][layer];
        const base = horizon - 46 + layer * 30;
        ctx.beginPath(); ctx.moveTo(0, base + 30);
        ctx.bezierCurveTo(W * 0.3, base - 34, W * 0.55, base + 26, W, base - 18);
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,240,210,0.4)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, base + 30);
        ctx.bezierCurveTo(W * 0.3, base - 34, W * 0.55, base + 26, W, base - 18); ctx.stroke();
      }
    } else if (chapter.id === 'coral') {
      // Light rays and rising bubbles under the tide.
      for (let i = 0; i < 6; i++) {
        const x = 40 + i * 105 + rand() * 30;
        ctx.fillStyle = 'rgba(190,255,240,0.13)';
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 44, 0);
        ctx.lineTo(x + 96, horizon + 60); ctx.lineTo(x + 30, horizon + 60);
        ctx.closePath(); ctx.fill();
      }
      for (let i = 0; i < 80; i++) {
        const x = rand() * W, y = rand() * (horizon + 90), r = 1.6 + rand() * 4.4;
        ctx.strokeStyle = 'rgba(230,255,250,0.55)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(10,60,80,0.5)'; // fish silhouettes
      for (let i = 0; i < 9; i++) {
        const x = rand() * W, y = 50 + rand() * 110, s = 7 + rand() * 8;
        ctx.beginPath(); ctx.ellipse(x, y, s, s * 0.42, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s - 7, y - 5);
        ctx.lineTo(x - s - 7, y + 5); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  SL.paintBackdrop = function (ctx, chapter, seed) {
    const rand = rng(seed * 31 + 7);
    const horizon = 196;
    skyGradient(ctx, chapter);
    const night = chapter.id === 'night-market' || chapter.id === 'alpine' || chapter.id === 'coral';
    if (chapter.id !== 'coral' && chapter.id !== 'clocktower') celestial(ctx, chapter, rand, night);
    chapterExtras(ctx, chapter, rand, horizon);
    hillLayer(ctx, chapter.far, horizon + 6, 46, rand);
    distantSilhouettes(ctx, chapter, rand, horizon + 16);
    hillLayer(ctx, chapter.mid, horizon + 34, 26, rand);
    groundBand(ctx, chapter, rand, horizon + 26);
    // Foreground frame tufts so the painting has a near edge.
    ctx.fillStyle = 'rgba(12,14,34,0.30)';
    for (let x = -6; x < W; x += 26 + rand() * 30) {
      const h = 14 + rand() * 22;
      ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + 7, H - h);
      ctx.lineTo(x + 15, H); ctx.closePath(); ctx.fill();
    }
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(10,8,30,0.26)');
    ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  };

  // ---- layout + drifts ----------------------------------------------------
  const ROWS = [
    { y: 252, s: 0.46, count: 15 },
    { y: 300, s: 0.62, count: 15 },
    { y: 352, s: 0.82, count: 13 },
    { y: 408, s: 1.04, count: 11 },
    { y: 458, s: 1.26, count: 8 },
  ];

  function layoutObjects(chapter, rand) {
    const objects = [];
    let id = 0;
    ROWS.forEach((row, ri) => {
      for (let i = 0; i < row.count; i++) {
        const slotW = W / row.count;
        const x = slotW * (i + 0.5) + (rand() - 0.5) * slotW * 0.72;
        objects.push({
          id: id++,
          motif: chapter.motifs[Math.floor(rand() * chapter.motifs.length)],
          x: Math.max(30, Math.min(W - 30, x)),
          y: row.y + (rand() - 0.5) * 16,
          s: row.s * (0.88 + rand() * 0.28),
          row: ri,
          colorIdx: Math.floor(rand() * SL.OBJECT_COLORS.length),
          flip: rand() > 0.5,
          v: Math.floor(rand() * 4),
        });
      }
    });
    return objects;
  }

  function centreOf(o) { return { x: o.x, y: o.y - 30 * o.s }; }
  function spotOf(o, pad) {
    const c = centreOf(o);
    return { x: c.x, y: c.y, r: Math.max(30, SL.motifRadius(o) + (pad || 8)) };
  }

  // Build one scene pair. extraSeed lets Daily / Endless reshuffle a known
  // scene into a fresh painting while the campaign stays canonical.
  SL.buildScene = function (sceneIndex, extraSeed) {
    const scene = SL.SCENES[sceneIndex];
    const chapter = SL.CHAPTERS[scene.chapter];
    const seed = scene.seed + (extraSeed || 0) * 2654435761 % 1000000007;
    const rand = rng(seed);
    const present = layoutObjects(chapter, rand);
    const remembered = present.map(o => ({ ...o }));

    const typeOrder = shuffled(
      Array.from({ length: scene.diffs }, (_, i) =>
        SL.DIFF_TYPES[(i + sceneIndex) % SL.DIFF_TYPES.length].id),
      rand);
    const fragments = shuffled(chapter.fragments, rand);
    const candidates = shuffled(present.filter(o => o.row >= 1 && o.x > 56 && o.x < W - 56), rand);
    const used = new Set();
    const diffs = [];

    function nextCandidate(minGap) {
      let fallback = null;
      for (const cand of candidates) {
        if (used.has(cand.id)) continue;
        const c = centreOf(cand);
        const clash = diffs.some(d => d.spots.some(sp =>
          Math.hypot(sp.x - c.x, sp.y - c.y) < (minGap || 62)));
        if (!clash) return cand;
        if (!fallback) fallback = cand;
      }
      return fallback; // crowded scene: spacing yields, the count never does
    }

    typeOrder.forEach((type, di) => {
      const base = { id: di, type, fragment: fragments[di % fragments.length], found: false };
      if (type === 'appeared') {
        // Invent an object where the present painting has breathing room.
        let placed = null, roomiest = null, roomiestGap = -1;
        for (let tries = 0; tries < 240 && !placed; tries++) {
          const row = ROWS[1 + Math.floor(rand() * 4)];
          const cand = {
            id: 1000 + di,
            motif: chapter.motifs[Math.floor(rand() * chapter.motifs.length)],
            x: 52 + rand() * (W - 104), y: row.y + (rand() - 0.5) * 12,
            s: row.s * 1.12, row: 2, colorIdx: Math.floor(rand() * SL.OBJECT_COLORS.length),
            flip: rand() > 0.5, v: Math.floor(rand() * 4),
          };
          const c = centreOf(cand);
          const nearest = Math.min(...present.map(o => Math.hypot(o.x - c.x, centreOf(o).y - c.y)));
          const clearOfDiffs = diffs.every(d => d.spots.every(sp =>
            Math.hypot(sp.x - c.x, sp.y - c.y) > 62));
          if (nearest > roomiestGap && clearOfDiffs) { roomiest = cand; roomiestGap = nearest; }
          if (nearest > 46 && clearOfDiffs) placed = cand;
        }
        placed = placed || roomiest;
        if (placed) {
          remembered.push(placed);
          diffs.push({ ...base, spots: [spotOf(placed)], objectIds: [placed.id] });
          return;
        }
        type = 'recolored'; // no breathing room anywhere: drift another way
        base.type = 'recolored';
      }
      const target = nextCandidate();
      if (!target) return;
      used.add(target.id);
      const twin = remembered.find(o => o.id === target.id);
      if (type === 'vanished') {
        remembered.splice(remembered.indexOf(twin), 1);
        diffs.push({ ...base, spots: [spotOf(target)], objectIds: [target.id] });
      } else if (type === 'recolored') {
        twin.colorIdx = (twin.colorIdx + 3) % SL.OBJECT_COLORS.length;
        diffs.push({ ...base, spots: [spotOf(target)], objectIds: [target.id] });
      } else if (type === 'mirrored') {
        twin.flip = !twin.flip;
        diffs.push({ ...base, spots: [spotOf(target)], objectIds: [target.id] });
      } else if (type === 'resized') {
        twin.s = target.s * (rand() > 0.5 ? 1.52 : 0.6);
        diffs.push({ ...base, spots: [spotOf(target, 14)], objectIds: [target.id] });
      } else if (type === 'moved') {
        const dir = target.x > W / 2 ? -1 : 1;
        twin.x = target.x + dir * (42 + rand() * 20);
        twin.y = target.y + (rand() - 0.5) * 14;
        diffs.push({ ...base, spots: [spotOf(target, 10), spotOf(twin, 10)], objectIds: [target.id] });
      } else if (type === 'swapped') {
        const partner = present
          .filter(o => o.id !== target.id && !used.has(o.id) && o.row === target.row &&
            Math.abs(o.x - target.x) > 70 && Math.abs(o.x - target.x) < 230)
          .sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        if (!partner) { // fall back to a recolour so the count never drops
          twin.colorIdx = (twin.colorIdx + 4) % SL.OBJECT_COLORS.length;
          diffs.push({ ...base, type: 'recolored', spots: [spotOf(target)], objectIds: [target.id] });
          return;
        }
        used.add(partner.id);
        const twinPartner = remembered.find(o => o.id === partner.id);
        [twin.x, twinPartner.x] = [partner.x, target.x];
        [twin.y, twinPartner.y] = [partner.y, target.y];
        diffs.push({ ...base, spots: [spotOf(target), spotOf(partner)], objectIds: [target.id, partner.id] });
      }
    });

    const byDepth = (a, b) => a.y - b.y;
    return {
      scene, chapter, seed,
      present: present.slice().sort(byDepth),
      remembered: remembered.slice().sort(byDepth),
      diffs,
      objectCount: present.length,
    };
  };

  // Paint one whole panel (backdrop + objects) onto a context.
  SL.paintPanel = function (ctx, built, side) {
    SL.paintBackdrop(ctx, built.chapter, built.seed);
    const objects = side === 'present' ? built.present : built.remembered;
    for (const o of objects) {
      SL.drawMotif(ctx, { ...o, c: SL.OBJECT_COLORS[o.colorIdx] });
    }
  };
})();
