// SECOND LIGHT — boot, campaign map, mode buttons and deterministic
// screenshot staging (?shot=play|map|zoom|complete&seed=N).

'use strict';

(function () {
  const $ = id => document.getElementById(id);
  let difficulty = SL.DIFFICULTIES[1];

  function dailySeed() {
    const now = new Date();
    return now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  }

  function buildCountsBand() {
    $('counts-band').innerHTML =
      '<span><b>36</b> scenes</span><span><b>6</b> chapters</span>' +
      '<span><b>' + SL.TOTAL_DIFFS + '</b> drifts to anchor</span>' +
      '<span><b>7</b> kinds of drift</span>' +
      '<span><b>' + SL.MOTIFS.length + '</b> hand-drawn motifs</span>' +
      '<span><b>~62</b> motifs per painting</span>';
  }

  function buildDifficultyRow() {
    const row = $('difficulty-row');
    row.innerHTML = '';
    SL.DIFFICULTIES.forEach(d => {
      const btn = document.createElement('button');
      btn.className = 'diff-btn' + (d.id === difficulty.id ? ' selected' : '');
      btn.innerHTML = '<b>' + d.name + '</b><small>' + d.note + '</small>';
      btn.addEventListener('click', () => {
        difficulty = d;
        SL.engine.setDifficulty(d);
        SL.audio.click();
        buildDifficultyRow();
      });
      row.appendChild(btn);
    });
  }

  function buildMap() {
    const progress = SL.engine.loadProgress();
    const map = $('chapter-map');
    map.innerHTML = '';
    SL.CHAPTERS.forEach((chapter, ci) => {
      const card = document.createElement('section');
      card.className = 'chapter-card';
      card.style.setProperty('--chapter-accent', chapter.accent);
      const chapterScenes = SL.SCENES.filter(s => s.chapter === ci);
      const chapterStars = chapterScenes.reduce((n, s) => n + (progress.stars[s.index] || 0), 0);
      card.innerHTML =
        '<h3>' + (ci + 1) + '. ' + chapter.name + '</h3>' +
        '<p class="keeper">' + chapter.keeper + ' · ★ ' + chapterStars + '/18</p>' +
        '<p class="blurb">' + chapter.blurb + '</p>';
      const grid = document.createElement('div');
      grid.className = 'scene-grid';
      chapterScenes.forEach(scene => {
        const locked = scene.index > progress.unlocked;
        const stars = progress.stars[scene.index] || 0;
        const btn = document.createElement('button');
        btn.className = 'scene-btn' + (locked ? ' locked' : '') + (stars ? ' done' : '');
        btn.disabled = locked;
        btn.title = scene.name + ' — ' + scene.diffs + ' drifts';
        btn.innerHTML = locked
          ? '<b>🔒</b><small>' + scene.diffs + ' drifts</small>'
          : '<b>' + (scene.slot + 1) + '</b><small>' + scene.diffs + ' drifts</small>' +
            '<span class="scene-stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</span>';
        btn.addEventListener('click', () => {
          SL.audio.unlock(); SL.audio.click();
          SL.engine.start(scene.index, { mode: 'campaign', difficulty });
        });
        grid.appendChild(btn);
      });
      card.appendChild(grid);
      map.appendChild(card);
    });
    $('anchored-total').textContent = progress.anchored
      ? 'You have anchored ' + progress.anchored + ' drifts so far, keeper.'
      : 'No drifts anchored yet — the first painting is waiting.';
  }

  function bindModeButtons() {
    $('daily-button').addEventListener('click', () => {
      SL.audio.unlock(); SL.audio.click();
      const seed = dailySeed();
      SL.engine.start(seed % 36, { mode: 'daily', extraSeed: seed, difficulty });
    });
    $('endless-button').addEventListener('click', () => {
      SL.audio.unlock(); SL.audio.click();
      SL.engine.state.endlessRound = 1;
      SL.engine.start(Math.floor(Math.random() * 36), {
        mode: 'endless', extraSeed: Math.floor(Math.random() * 100000), difficulty,
      });
    });
    $('continue-button').addEventListener('click', () => {
      SL.audio.unlock(); SL.audio.click();
      const progress = SL.engine.loadProgress();
      SL.engine.start(Math.min(35, progress.unlocked), { mode: 'campaign', difficulty });
    });
  }

  // Screenshot staging: freeze the clock and compose a truthful mid-game
  // moment through the same code paths a player uses.
  function stageShot(shot, seed) {
    const stage = SL.engine.stage;
    if (shot === 'map') {
      try {
        localStorage.setItem('second-light-progress', JSON.stringify({
          unlocked: 17, anchored: 142,
          stars: { 0: 3, 1: 3, 2: 2, 3: 3, 4: 2, 5: 3, 6: 3, 7: 2, 8: 3, 9: 2, 10: 3, 11: 2, 12: 3, 13: 2, 14: 3, 15: 2, 16: 2 },
        }));
      } catch (e) { /* storage unavailable: map still renders */ }
      buildMap();
      requestAnimationFrame(() => window.scrollTo(0, $('chapter-map').offsetTop - 300));
      return;
    }
    if (shot === 'play') {
      // Night Market finale: 10 drifts, 4 anchored, combo hot, fog creeping.
      SL.engine.start(11, { mode: 'campaign', difficulty, extraSeed: seed });
      stage.freeze();
      stage.findFirst(4);
      stage.setFog(1);
      stage.setClock(167, 63);
    } else if (shot === 'zoom') {
      // Alpine Observatory with the Zoom Lens open and an Echo Pulse ringing.
      SL.engine.start(17, { mode: 'campaign', difficulty, extraSeed: seed });
      stage.freeze();
      stage.findFirst(2);
      stage.hintOnOpen();
      const spots = stage.openSpots();
      const target = spots[1] || spots[0];
      stage.lensAt('remembered', Math.max(120, Math.min(480, target.x + 60)), Math.max(140, Math.min(320, target.y - 30)));
      stage.setClock(121, 89);
    } else if (shot === 'complete') {
      SL.engine.start(23, { mode: 'campaign', difficulty, extraSeed: seed });
      stage.freeze();
      stage.setClock(72, 138);
      stage.findAllBut(0);
    }
  }

  function boot() {
    SL.engine.init(buildMap);
    buildCountsBand();
    buildDifficultyRow();
    buildMap();
    bindModeButtons();
    const params = new URLSearchParams(location.search);
    const shot = params.get('shot');
    if (shot) stageShot(shot, Number(params.get('seed') || 1));
    // Headless play-test surface: real state, no test-only game logic.
    window.__SECOND_LIGHT__ = { engine: SL.engine, SL };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
