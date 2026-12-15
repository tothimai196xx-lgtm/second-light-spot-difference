// SECOND LIGHT — the Anchor-the-Drift engine. Two paintings, one memory:
// click either panel to anchor a drift, chain finds into a combo streak,
// keep the Fog down, spend Echo Pulses wisely, hold Z for the Zoom Lens.

'use strict';

SL.engine = (function () {
  const W = SL.PANEL_W, H = SL.PANEL_H;
  const $ = id => document.getElementById(id);
  let els = null;
  let raf = 0;
  let lastTs = 0;

  const state = {
    screen: 'menu',          // menu | play | complete
    mode: 'campaign',        // campaign | daily | endless
    difficulty: SL.DIFFICULTIES[1],
    built: null,
    sceneIndex: 0,
    extraSeed: 0,
    score: 0, streak: 0, bestStreak: 0, mistakes: 0,
    fog: 0, hintsLeft: 0, timeLeft: 0, elapsed: 0,
    paused: false, over: false, won: false,
    journal: [],             // anchored fragments, in find order
    foundOrder: [],          // diff ids in find order (marker numbers)
    hint: null,              // {diff, until}
    flashes: [],             // wrong-click X marks {side,x,y,until}
    bursts: [],              // find sparkles {side,x,y,started}
    reticle: { side: 'present', x: W / 2, y: H / 2, visible: false },
    lens: { active: false, side: 'present', x: W / 2, y: H / 2 },
    mouse: { side: null, x: 0, y: 0, downAt: 0 },
    frozen: false,           // screenshot mode: clock and pulses hold still
    endlessRound: 0,
    onExitToMenu: null,
  };

  const baseCanvas = { present: null, remembered: null };

  function makeBase(side) {
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    SL.paintPanel(c.getContext('2d'), state.built, side);
    baseCanvas[side] = c;
  }

  function remaining() {
    return state.built ? state.built.diffs.filter(d => !d.found).length : 0;
  }
  function multiplier() {
    return 1 + Math.min(4, Math.floor(state.streak / 2));
  }

  // ---- persistence ---------------------------------------------------------
  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem('second-light-progress')) ||
        { unlocked: 0, stars: {}, anchored: 0 };
    } catch (e) { return { unlocked: 0, stars: {}, anchored: 0 }; }
  }
  function saveProgress(p) {
    try { localStorage.setItem('second-light-progress', JSON.stringify(p)); } catch (e) { /* private mode */ }
  }

  // ---- scene lifecycle ------------------------------------------------------
  function start(sceneIndex, options) {
    const opts = options || {};
    state.mode = opts.mode || 'campaign';
    state.difficulty = opts.difficulty || state.difficulty;
    state.sceneIndex = sceneIndex;
    state.extraSeed = opts.extraSeed || 0;
    state.built = SL.buildScene(sceneIndex, state.extraSeed);
    state.score = 0; state.streak = 0; state.bestStreak = 0; state.mistakes = 0;
    state.fog = 0; state.hintsLeft = state.difficulty.hints;
    state.timeLeft = state.difficulty.seconds; state.elapsed = 0;
    state.paused = false; state.over = false; state.won = false;
    state.journal = []; state.foundOrder = [];
    state.hint = null; state.flashes = []; state.bursts = [];
    state.reticle = { side: 'present', x: W / 2, y: H / 2, visible: false };
    state.lens.active = false;
    state.screen = 'play';
    makeBase('present'); makeBase('remembered');
    els.menuScreen.classList.add('hidden');
    els.playScreen.classList.remove('hidden');
    els.completeOverlay.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');
    const ch = state.built.chapter, sc = state.built.scene;
    els.sceneTitle.textContent =
      (state.mode === 'daily' ? 'Daily Drift · ' : state.mode === 'endless' ? 'Endless Drift ' + state.endlessRound + ' · ' : '') +
      ch.name + ' — ' + sc.name;
    els.sceneSub.textContent = ch.keeper + ' · ' + state.built.objectCount +
      ' motifs painted · ' + sc.diffs + ' drifts to anchor';
    renderHud();
    renderJournal('The journal is blank. Anchor a drift and a memory will surface.');
    if (!raf) { lastTs = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function restart() {
    if (state.screen === 'play' || state.screen === 'complete') {
      start(state.sceneIndex, { mode: state.mode, extraSeed: state.extraSeed, difficulty: state.difficulty });
    }
  }

  function finish(won) {
    state.over = true; state.won = won; state.screen = 'complete';
    let stars = 0;
    if (won) {
      const timeBonus = Math.round(state.timeLeft) * 5;
      state.score += timeBonus;
      stars = (state.mistakes <= 1 && state.timeLeft > state.difficulty.seconds * 0.22) ? 3
        : state.mistakes <= 4 ? 2 : 1;
      SL.audio.win();
      const progress = loadProgress();
      if (state.mode === 'campaign') {
        progress.unlocked = Math.max(progress.unlocked, Math.min(35, state.sceneIndex + 1));
        progress.stars[state.sceneIndex] = Math.max(progress.stars[state.sceneIndex] || 0, stars);
      }
      progress.anchored = (progress.anchored || 0) + state.foundOrder.length;
      saveProgress(progress);
    } else {
      SL.audio.lose();
    }
    els.completeTitle.textContent = won ? 'Memory Anchored' : 'The Fog Wins — For Now';
    els.completeStars.textContent = won ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '☆☆☆';
    els.completeStats.innerHTML =
      '<div><b>' + state.score.toLocaleString() + '</b><span>score</span></div>' +
      '<div><b>' + state.foundOrder.length + ' / ' + state.built.diffs.length + '</b><span>drifts anchored</span></div>' +
      '<div><b>' + formatTime(state.elapsed) + '</b><span>time</span></div>' +
      '<div><b>' + state.mistakes + '</b><span>fog clicks</span></div>' +
      '<div><b>x' + (1 + Math.min(4, Math.floor(state.bestStreak / 2))) + '</b><span>best combo</span></div>';
    els.completeJournal.innerHTML = state.journal.length
      ? state.journal.map(line => '<li>“' + line + '”</li>').join('')
      : '<li>No fragments surfaced this time.</li>';
    els.nextButton.textContent = state.mode === 'endless' ? 'Next Endless Drift →'
      : state.sceneIndex >= 35 ? 'Back to the Map' : 'Next Scene →';
    els.completeOverlay.classList.remove('hidden');
    renderHud();
  }

  function nextScene() {
    SL.audio.click();
    if (state.mode === 'endless') {
      state.endlessRound += 1;
      const idx = Math.floor(Math.random() * 36);
      start(idx, { mode: 'endless', extraSeed: Math.floor(Math.random() * 100000), difficulty: state.difficulty });
    } else if (state.mode === 'campaign' && state.sceneIndex < 35) {
      start(state.sceneIndex + 1, { mode: 'campaign', difficulty: state.difficulty });
    } else {
      exitToMenu();
    }
  }

  function exitToMenu() {
    state.screen = 'menu';
    els.playScreen.classList.add('hidden');
    els.completeOverlay.classList.add('hidden');
    els.pauseOverlay.classList.add('hidden');
    els.menuScreen.classList.remove('hidden');
    if (state.onExitToMenu) state.onExitToMenu();
  }

  // ---- core verb: anchor a drift -------------------------------------------
  function attempt(side, x, y) {
    if (state.screen !== 'play' || state.paused || state.over) return;
    let best = null, bestDist = Infinity;
    for (const diff of state.built.diffs) {
      if (diff.found) continue;
      for (const spot of diff.spots) {
        const d = Math.hypot(spot.x - x, spot.y - y);
        if (d <= spot.r && d < bestDist) { best = diff; bestDist = d; }
      }
    }
    if (best) { anchorDiff(best, side); return; }
    // Clicking an already-anchored ring is free; anywhere else feeds the Fog.
    const onFound = state.built.diffs.some(d => d.found &&
      d.spots.some(sp => Math.hypot(sp.x - x, sp.y - y) <= sp.r));
    if (onFound) return;
    state.mistakes += 1;
    state.streak = 0;
    state.fog = Math.min(5, state.fog + 1);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.flashes.push({ side, x, y, until: performance.now() + 650 });
    SL.audio.wrong();
    renderJournal('Fog rises… that detail was remembered true. −5 seconds.');
    renderHud();
    if (state.timeLeft <= 0) finish(false);
  }

  function anchorDiff(diff, side) {
    diff.found = true;
    state.foundOrder.push(diff.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 * multiplier();
    state.score += gained;
    state.fog = Math.max(0, state.fog - 1);
    state.journal.push(diff.fragment);
    const spot = diff.spots[0];
    state.bursts.push({ side, x: spot.x, y: spot.y, started: performance.now() });
    if (state.hint && state.hint.diff.id === diff.id) state.hint = null;
    SL.audio.found(state.streak);
    const typeLabel = SL.DIFF_TYPES.find(t => t.id === diff.type);
    renderJournal('Anchored — ' + typeLabel.label + ' (+' + gained + '): “' + diff.fragment + '”');
    renderHud();
    if (remaining() === 0) finish(true);
  }

  function useHint() {
    if (state.screen !== 'play' || state.paused || state.over) return;
    if (state.hintsLeft <= 0) { renderJournal('No Echo Pulses left — trust your eyes.'); return; }
    const open = state.built.diffs.filter(d => !d.found);
    if (!open.length) return;
    state.hintsLeft -= 1;
    state.score = Math.max(0, state.score - 50);
    const diff = open[Math.floor(Math.random() * open.length)];
    state.hint = { diff, until: performance.now() + 2400 };
    SL.audio.hint();
    const spot = diff.spots[0];
    const quadrant = (spot.y < H / 2 ? 'upper' : 'lower') + '-' + (spot.x < W / 2 ? 'left' : 'right');
    renderJournal('Echo Pulse ripples through the ' + quadrant + ' quadrant… (−50)');
    renderHud();
  }

  function togglePause(force) {
    if (state.screen !== 'play' || state.over) return;
    state.paused = force !== undefined ? force : !state.paused;
    els.pauseOverlay.classList.toggle('hidden', !state.paused);
    SL.audio.click();
  }

  // ---- HUD + journal ---------------------------------------------------------
  function formatTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
  }
  function renderHud() {
    if (!state.built) return;
    els.remainingCount.textContent = remaining();
    els.remainingLabel.textContent = remaining() === 1 ? 'drift remains' : 'drifts remain';
    els.scoreValue.textContent = state.score.toLocaleString();
    els.comboValue.textContent = state.streak >= 2
      ? 'COMBO x' + multiplier() + ' · streak ' + state.streak
      : 'Anchor drifts to build a combo';
    els.comboValue.classList.toggle('hot', state.streak >= 4);
    els.timerValue.textContent = formatTime(state.timeLeft);
    els.timerValue.classList.toggle('danger', state.timeLeft <= 30 && !state.over);
    els.hintButton.textContent = '◉ Echo Pulse (' + state.hintsLeft + ')';
    els.fogMeter.textContent = 'Fog ' + '●'.repeat(state.fog) + '○'.repeat(5 - state.fog);
    els.progressDots.innerHTML = state.built.diffs.map(d =>
      '<span class="dot' + (d.found ? ' found' : '') + '"></span>').join('');
  }
  function renderJournal(text) { els.journalText.textContent = text; }

  // ---- painting a frame -------------------------------------------------------
  function drawPanel(side, now) {
    const ctx = els.canvases[side].getContext('2d');
    ctx.drawImage(baseCanvas[side], 0, 0);

    if (state.hint && (state.frozen || now < state.hint.until)) {
      const spot = state.hint.diff.spots[0];
      const qx = spot.x < W / 2 ? 0 : W / 2, qy = spot.y < H / 2 ? 0 : H / 2;
      ctx.fillStyle = 'rgba(255,217,138,0.13)';
      ctx.fillRect(qx, qy, W / 2, H / 2);
      ctx.strokeStyle = 'rgba(255,217,138,0.65)'; ctx.lineWidth = 2;
      ctx.strokeRect(qx + 3, qy + 3, W / 2 - 6, H / 2 - 6);
      const phase = state.frozen ? 0.45 : ((now / 700) % 1);
      for (let i = 0; i < 3; i++) {
        const p = (phase + i / 3) % 1;
        ctx.beginPath();
        ctx.arc(spot.x, spot.y, 14 + p * 74, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,217,138,' + (0.85 * (1 - p)).toFixed(3) + ')';
        ctx.lineWidth = 3.4 - p * 2;
        ctx.stroke();
      }
    }

    // Anchored rings, numbered in find order, mirrored on both paintings.
    state.foundOrder.forEach((diffId, order) => {
      const diff = state.built.diffs.find(d => d.id === diffId);
      for (const spot of diff.spots) {
        const r = Math.max(24, spot.r - 6);
        ctx.beginPath(); ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(20,16,40,0.55)'; ctx.lineWidth = 6; ctx.stroke();
        ctx.beginPath(); ctx.arc(spot.x, spot.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 3.4; ctx.stroke();
        ctx.beginPath(); ctx.arc(spot.x + r * 0.72, spot.y - r * 0.72, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#e4572e'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#fff7e6'; ctx.stroke();
        ctx.fillStyle = '#fff7e6';
        ctx.font = 'bold 12px Georgia, serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(order + 1), spot.x + r * 0.72, spot.y - r * 0.72 + 0.5);
      }
    });

    // Find sparkles.
    state.bursts = state.bursts.filter(b => state.frozen || now - b.started < 700);
    for (const b of state.bursts) {
      if (b.side !== side) continue;
      const p = state.frozen ? 0.4 : (now - b.started) / 700;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + p * 1.4;
        const d = 12 + p * 44;
        ctx.fillStyle = 'rgba(255,217,138,' + (1 - p).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d, 3.2 - p * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Wrong-click X.
    state.flashes = state.flashes.filter(f => now < f.until);
    for (const f of state.flashes) {
      if (f.side !== side) continue;
      ctx.strokeStyle = '#ff5d5d'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(f.x - 13, f.y - 13); ctx.lineTo(f.x + 13, f.y + 13);
      ctx.moveTo(f.x + 13, f.y - 13); ctx.lineTo(f.x - 13, f.y + 13);
      ctx.stroke();
    }

    // Fog creeping in from the edges.
    if (state.fog > 0) {
      const depth = 40 + state.fog * 34;
      const edges = [
        [0, 0, depth, 0], [0, H, depth, H], [0, 0, 0, depth], [0, H, 0, H - depth],
      ];
      ctx.save();
      const grads = [
        ctx.createLinearGradient(0, 0, depth, 0),
        ctx.createLinearGradient(W, 0, W - depth, 0),
        ctx.createLinearGradient(0, 0, 0, depth),
        ctx.createLinearGradient(0, H, 0, H - depth),
      ];
      grads.forEach((grad, i) => {
        grad.addColorStop(0, 'rgba(226,232,245,' + (0.34 + state.fog * 0.09) + ')');
        grad.addColorStop(1, 'rgba(226,232,245,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);
        void edges[i];
      });
      ctx.restore();
    }

    // Keyboard reticle.
    if (state.reticle.visible && state.reticle.side === side && !state.paused) {
      const { x, y } = state.reticle;
      ctx.strokeStyle = '#fff7e6'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#e4572e';
      ctx.beginPath();
      ctx.moveTo(x - 25, y); ctx.lineTo(x - 8, y); ctx.moveTo(x + 8, y); ctx.lineTo(x + 25, y);
      ctx.moveTo(x, y - 25); ctx.lineTo(x, y - 8); ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 25);
      ctx.stroke();
      ctx.fillStyle = '#e4572e';
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }

    // Zoom Lens: a magnified disc of the painting under the pointer.
    if (state.lens.active && state.lens.side === side && !state.paused) {
      const { x, y } = state.lens;
      const R = 96, zoom = 2.1, src = R / zoom;
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(baseCanvas[side], x - src, y - src, src * 2, src * 2, x - R, y - R, R * 2, R * 2);
      ctx.restore();
      ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, R + 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(20,16,40,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffd98a';
      ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('ZOOM LENS ×2.1', x, y + R + 22 > H - 4 ? y - R - 12 : y + R + 22);
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - lastTs) / 1000);
    lastTs = now;
    if (state.screen === 'play' && !state.paused && !state.over && !state.frozen) {
      const before = Math.ceil(state.timeLeft);
      state.timeLeft -= dt;
      state.elapsed += dt;
      if (Math.ceil(state.timeLeft) !== before) {
        renderHud();
        if (state.timeLeft <= 10 && state.timeLeft > 0) SL.audio.tick();
      }
      if (state.timeLeft <= 0) { state.timeLeft = 0; finish(false); }
    }
    if (state.built && state.screen !== 'menu') {
      drawPanel('present', now);
      drawPanel('remembered', now);
    }
  }

  // ---- input ------------------------------------------------------------------
  function panelPoint(canvas, event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (W / rect.width),
      y: (event.clientY - rect.top) * (H / rect.height),
    };
  }

  function bindInput() {
    for (const side of ['present', 'remembered']) {
      const canvas = els.canvases[side];
      canvas.addEventListener('pointermove', event => {
        const p = panelPoint(canvas, event);
        state.mouse.side = side; state.mouse.x = p.x; state.mouse.y = p.y;
        if (state.lens.active) { state.lens.side = side; state.lens.x = p.x; state.lens.y = p.y; }
        if (event.buttons === 1 && performance.now() - state.mouse.downAt > 260) {
          state.lens.active = true; state.lens.side = side; state.lens.x = p.x; state.lens.y = p.y;
          state.mouse.heldLens = true;
        }
      });
      canvas.addEventListener('pointerdown', event => {
        SL.audio.unlock();
        const p = panelPoint(canvas, event);
        state.mouse.downAt = performance.now();
        state.mouse.heldLens = false;
        state.reticle.side = side; state.reticle.x = p.x; state.reticle.y = p.y;
      });
      canvas.addEventListener('pointerup', event => {
        const p = panelPoint(canvas, event);
        const held = performance.now() - state.mouse.downAt;
        if (state.mouse.heldLens || held > 260) {
          state.lens.active = false; state.mouse.heldLens = false;
          return; // a held press was the Lens, not an anchor attempt
        }
        attempt(side, p.x, p.y);
      });
      canvas.addEventListener('pointerleave', () => {
        if (state.mouse.side === side) state.mouse.side = null;
      });
    }

    window.addEventListener('keydown', event => {
      const key = event.key.toLowerCase();
      if (state.screen !== 'play') return;
      const step = event.shiftKey ? 34 : 16;
      const move = (dx, dy) => {
        state.reticle.visible = true;
        state.reticle.x = Math.max(8, Math.min(W - 8, state.reticle.x + dx));
        state.reticle.y = Math.max(8, Math.min(H - 8, state.reticle.y + dy));
        if (state.lens.active) {
          state.lens.side = state.reticle.side;
          state.lens.x = state.reticle.x; state.lens.y = state.reticle.y;
        }
        event.preventDefault();
      };
      if (key === 'arrowleft' || key === 'a') move(-step, 0);
      else if (key === 'arrowright' || key === 'd') move(step, 0);
      else if (key === 'arrowup' || key === 'w') move(0, -step);
      else if (key === 'arrowdown' || key === 's') move(0, step);
      else if (key === 'tab') {
        state.reticle.side = state.reticle.side === 'present' ? 'remembered' : 'present';
        state.reticle.visible = true;
        event.preventDefault();
      } else if (key === 'enter' || key === ' ') {
        state.reticle.visible = true;
        attempt(state.reticle.side, state.reticle.x, state.reticle.y);
        event.preventDefault();
      } else if (key === 'h') useHint();
      else if (key === 'z') {
        if (!state.lens.active) {
          const src = state.mouse.side ? state.mouse : state.reticle;
          state.lens = { active: true, side: src.side, x: src.x, y: src.y };
        }
      } else if (key === 'p' || key === 'escape') togglePause();
      else if (key === 'r') restart();
    });
    window.addEventListener('keyup', event => {
      if (event.key.toLowerCase() === 'z' && !state.mouse.heldLens) state.lens.active = false;
    });

    els.hintButton.addEventListener('click', useHint);
    els.pauseButton.addEventListener('click', () => togglePause());
    els.restartButton.addEventListener('click', restart);
    els.menuButton.addEventListener('click', exitToMenu);
    els.resumeButton.addEventListener('click', () => togglePause(false));
    els.pauseRestartButton.addEventListener('click', restart);
    els.pauseMenuButton.addEventListener('click', exitToMenu);
    els.nextButton.addEventListener('click', nextScene);
    els.replayButton.addEventListener('click', restart);
    els.completeMenuButton.addEventListener('click', exitToMenu);
    els.muteButton.addEventListener('click', () => {
      els.muteButton.textContent = SL.audio.toggleMute() ? '🔇 Sound off' : '🔊 Sound on';
    });
  }

  function init(onExitToMenu) {
    els = {
      menuScreen: $('menu-screen'), playScreen: $('play-screen'),
      completeOverlay: $('complete-overlay'), pauseOverlay: $('pause-overlay'),
      canvases: { present: $('panel-present'), remembered: $('panel-remembered') },
      sceneTitle: $('scene-title'), sceneSub: $('scene-sub'),
      remainingCount: $('remaining-count'), remainingLabel: $('remaining-label'),
      scoreValue: $('score-value'), comboValue: $('combo-value'),
      timerValue: $('timer-value'), hintButton: $('hint-button'),
      fogMeter: $('fog-meter'), progressDots: $('progress-dots'),
      journalText: $('journal-text'),
      pauseButton: $('pause-button'), restartButton: $('restart-button'),
      menuButton: $('menu-button'), muteButton: $('mute-button'),
      resumeButton: $('resume-button'), pauseRestartButton: $('pause-restart-button'),
      pauseMenuButton: $('pause-menu-button'),
      completeTitle: $('complete-title'), completeStars: $('complete-stars'),
      completeStats: $('complete-stats'), completeJournal: $('complete-journal'),
      nextButton: $('next-button'), replayButton: $('replay-button'),
      completeMenuButton: $('complete-menu-button'),
    };
    state.onExitToMenu = onExitToMenu;
    bindInput();
  }

  return {
    init, start, restart, exitToMenu, useHint, togglePause,
    state, remaining, loadProgress,
    setDifficulty(d) { state.difficulty = d; },
    // Deterministic staging hooks for screenshots and headless play-tests.
    stage: {
      freeze() { state.frozen = true; },
      findFirst(n) {
        const open = state.built.diffs.filter(d => !d.found).slice(0, n);
        open.forEach(d => anchorDiff(d, 'present'));
      },
      findAllBut(n) {
        const open = state.built.diffs.filter(d => !d.found);
        open.slice(0, Math.max(0, open.length - n)).forEach(d => anchorDiff(d, 'remembered'));
      },
      setClock(secondsLeft, elapsed) {
        state.timeLeft = secondsLeft; state.elapsed = elapsed; renderHud();
      },
      setFog(level) { state.fog = level; renderHud(); },
      hintOnOpen() {
        const open = state.built.diffs.filter(d => !d.found);
        if (open.length) state.hint = { diff: open[0], until: performance.now() + 60000 };
      },
      lensAt(side, x, y) { state.lens = { active: true, side, x, y }; },
      complete() { if (!state.over) finish(true); },
      openSpots() {
        return state.built.diffs.filter(d => !d.found)
          .map(d => ({ id: d.id, type: d.type, x: d.spots[0].x, y: d.spots[0].y, r: d.spots[0].r }));
      },
    },
  };
})();
