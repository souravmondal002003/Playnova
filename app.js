/* ==========================================================================
   PLAYNOVA - Platform Core & State Management
   ========================================================================== */

(function () {
  'use strict';

  const GAMES = window.PLAYNOVA_GAMES || [];

  const ACHIEVEMENTS = [
    { id: 'first_play', icon: '🎮', name: 'First Launch', desc: 'Play your first mini game on PLAYNOVA.' },
    { id: 'explorer_5', icon: '🧭', name: 'Game Explorer', desc: 'Try 5 different mini games.' },
    { id: 'all_10', icon: '👑', name: 'Arcade Master', desc: 'Play all 10 mini games on PLAYNOVA.' },
    { id: 'daily_hero', icon: '📅', name: 'Daily Challenger', desc: 'Complete a Daily Challenge target.' },
    { id: 'high_scorer', icon: '🔥', name: 'Score Hunter', desc: 'Score 200+ points in any game.' },
    { id: 'lightning', icon: '⚡', name: 'Quick Reflex', desc: 'Achieve under 300ms in Reaction Test.' }
  ];

  // Safe LocalStorage Helpers
  function readStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota / sandbox restrictions
    }
  }

  // App State
  const state = {
    theme: readStore('playnova_theme', 'dark'),
    sound: readStore('playnova_sound', true),
    playerName: readStore('playnova_player_name', 'Player 1'),
    bestScores: readStore('playnova_best_scores', {}),
    leaderboard: readStore('playnova_leaderboard', []),
    recent: readStore('playnova_recent', []),
    playedSet: readStore('playnova_played_games', []),
    achievements: readStore('playnova_achievements', []),
    daily: readStore('playnova_daily', null),
    activeCategory: 'All',
    searchQuery: ''
  };

  // Web Audio Synthesizer
  let audioCtx = null;
  function playSound(type) {
    if (!state.sound) return;
    try {
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtx = new Ctx();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();

      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      const now = audioCtx.currentTime;
      if (type === 'jump' || type === 'flip') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(560, now + 0.09);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'score') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.11);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'win') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.setValueAtTime(554, now + 0.08);
        osc.frequency.setValueAtTime(659, now + 0.16);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (type === 'hit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.18);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
        osc.start(now);
        osc.stop(now + 0.19);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      }
    } catch {
      // Audio unavailable
    }
  }

  // Toast Notification
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // Theme & Sound Toggles
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const btn = document.getElementById('themeToggleBtn');
    if (btn) btn.textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  function applySoundUI() {
    const text = state.sound ? '🔊' : '🔇';
    const navBtn = document.getElementById('soundToggleNav');
    const modalBtn = document.getElementById('modalSoundBtn');
    if (navBtn) navBtn.textContent = text;
    if (modalBtn) modalBtn.textContent = state.sound ? '🔊 Sound On' : '🔇 Muted';
  }

  // Daily Challenge (Deterministic by Date)
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getDailyChallenge() {
    const key = getTodayKey();
    const seed = key.split('-').reduce((acc, n) => acc + Number(n), 0);
    const game = GAMES[seed % GAMES.length];
    if (!state.daily || state.daily.dateKey !== key) {
      state.daily = { dateKey: key, gameId: game.id, completed: false };
      writeStore('playnova_daily', state.daily);
    }
    return { game, completed: state.daily.completed };
  }

  function renderDailyCard() {
    const { game, completed } = getDailyChallenge();
    const titleEl = document.getElementById('dailyTitle');
    const descEl = document.getElementById('dailyDesc');
    const statusEl = document.getElementById('dailyStatus');
    const playBtn = document.getElementById('dailyPlayBtn');
    if (!game || !titleEl) return;

    const targetLabel = game.higherIsBetter
      ? `Score ${game.dailyTarget}+ ${game.scoreUnit}`
      : `Average under ${game.dailyTarget} ${game.scoreUnit}`;

    titleEl.textContent = `${game.emoji} ${game.title}`;
    descEl.textContent = `Today's Goal: ${targetLabel} in ${game.title}.`;
    statusEl.textContent = completed ? '✅ Completed Today' : '⏳ Ready to Play';
    statusEl.className = 'daily-status' + (completed ? ' completed' : '');
    playBtn.onclick = () => openGame(game.id);
  }

  // SVG Thumbnail Generator (Fast, zero external image dependencies)
  function createThumbSVG(game) {
    const [c1, c2] = game.gradient;
    return `
      <svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${game.title} thumbnail">
        <defs>
          <linearGradient id="g-${game.id}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${c1}" />
            <stop offset="100%" stop-color="${c2}" />
          </linearGradient>
        </defs>
        <rect width="320" height="200" fill="url(#g-${game.id})" />
        <circle cx="270" cy="40" r="55" fill="rgba(255,255,255,0.12)" />
        <circle cx="50" cy="170" r="45" fill="rgba(0,0,0,0.14)" />
        <text x="160" y="118" font-size="68" text-anchor="middle" dominant-baseline="middle">${game.emoji}</text>
      </svg>
    `;
  }

  function formatBest(game) {
    const best = state.bestScores[game.id];
    if (best === undefined || best === null) return 'Best: —';
    return `Best: ${best} ${game.scoreUnit}`;
  }

  function buildGameCard(game, tagType) {
    const card = document.createElement('article');
    card.className = 'game-card';

    let badgeHtml = '';
    if (tagType === 'trending' || game.tags.includes('trending')) {
      badgeHtml = '<span class="badge badge-hot">Trending</span>';
    } else if (tagType === 'new' || game.tags.includes('new')) {
      badgeHtml = '<span class="badge badge-new">New</span>';
    } else if (tagType === 'popular' || game.tags.includes('popular')) {
      badgeHtml = '<span class="badge badge-popular">Popular</span>';
    }

    card.innerHTML = `
      <div class="game-thumb">
        ${createThumbSVG(game)}
        <div class="game-badges">
          ${badgeHtml}
          <span class="badge">${game.category}</span>
        </div>
      </div>
      <div class="game-body">
        <h3 class="game-title">${game.title}</h3>
        <p class="game-desc">${game.description}</p>
        <div class="game-meta">
          <span>${game.controlsHint.split('/')[0].trim()}</span>
          <span class="best-score-chip">${formatBest(game)}</span>
        </div>
        <div class="game-actions">
          <button class="btn btn-primary btn-sm btn-play" data-play="${game.id}">▶ Play</button>
          <button class="icon-btn" data-share="${game.id}" title="Share game" aria-label="Share ${game.title}">🔗</button>
        </div>
      </div>
    `;

    card.querySelector('[data-play]').addEventListener('click', () => openGame(game.id));
    card.querySelector('[data-share]').addEventListener('click', () => shareGame(game));
    return card;
  }

  function renderGameSections() {
    const trendingGrid = document.getElementById('trendingGrid');
    const popularGrid = document.getElementById('popularGrid');
    const newGrid = document.getElementById('newGrid');
    const recentGrid = document.getElementById('recentGrid');
    const catalogGrid = document.getElementById('catalogGrid');

    if (trendingGrid) {
      trendingGrid.innerHTML = '';
      GAMES.filter(g => g.tags.includes('trending')).forEach(g => trendingGrid.appendChild(buildGameCard(g, 'trending')));
    }

    if (popularGrid) {
      popularGrid.innerHTML = '';
      GAMES.filter(g => g.tags.includes('popular')).forEach(g => popularGrid.appendChild(buildGameCard(g, 'popular')));
    }

    if (newGrid) {
      newGrid.innerHTML = '';
      GAMES.filter(g => g.tags.includes('new')).forEach(g => newGrid.appendChild(buildGameCard(g, 'new')));
    }

    if (recentGrid) {
      recentGrid.innerHTML = '';
      const recentGames = state.recent.map(id => GAMES.find(g => g.id === id)).filter(Boolean);
      if (recentGames.length === 0) {
        recentGrid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">No games played yet. Pick any game above or tap <strong>Play Now</strong> to start!</div>';
      } else {
        recentGames.forEach(g => recentGrid.appendChild(buildGameCard(g)));
      }
    }

    if (catalogGrid) {
      catalogGrid.innerHTML = '';
      const q = state.searchQuery.trim().toLowerCase();
      const filtered = GAMES.filter(g => {
        const matchCat = state.activeCategory === 'All' || g.category === state.activeCategory;
        const matchQuery = !q || g.title.toLowerCase().includes(q) || g.description.toLowerCase().includes(q) || g.category.toLowerCase().includes(q);
        return matchCat && matchQuery;
      });

      if (filtered.length === 0) {
        catalogGrid.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">No games match your filter. Try another category or search term.</div>';
      } else {
        filtered.forEach(g => catalogGrid.appendChild(buildGameCard(g)));
      }
    }
  }

  function renderLeaderboardAndAchievements() {
    const tbody = document.getElementById('leaderboardBody');
    if (tbody) {
      if (state.leaderboard.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:20px;">No local scores recorded yet. Finish a game to post your score!</td></tr>';
      } else {
        tbody.innerHTML = state.leaderboard.slice(0, 10).map((entry, idx) => `
          <tr>
            <td><strong>#${idx + 1}</strong></td>
            <td>${escapeHtml(entry.player)}</td>
            <td>${escapeHtml(entry.gameTitle)}</td>
            <td><strong>${entry.score} ${entry.unit}</strong></td>
          </tr>
        `).join('');
      }
    }

    const achGrid = document.getElementById('achievementsGrid');
    if (achGrid) {
      achGrid.innerHTML = ACHIEVEMENTS.map(a => {
        const unlocked = state.achievements.includes(a.id);
        return `
          <div class="achievement-card ${unlocked ? 'unlocked' : ''}">
            <div class="achievement-icon">${a.icon}</div>
            <div class="achievement-name">${a.name}</div>
            <div class="achievement-desc">${a.desc}</div>
          </div>
        `;
      }).join('');
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  // Share & Copy Link
  function getGameUrl(gameId) {
    const base = window.location.href.split('#')[0];
    return `${base}#game=${gameId}`;
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg);
    } catch {
      showToast('Copy link: ' + text);
    }
    document.body.removeChild(ta);
  }

  function shareGame(game, scoreText) {
    const url = getGameUrl(game.id);
    const text = scoreText
      ? `I scored ${scoreText} in ${game.title} on PLAYNOVA! Can you beat me?`
      : `Play ${game.title} free on PLAYNOVA — Play More. Laugh More. Challenge Yourself.`;

    if (navigator.share) {
      navigator.share({ title: `${game.title} | PLAYNOVA`, text, url }).catch(() => copyText(`${text} ${url}`, 'Game link copied!'));
    } else {
      copyText(`${text} ${url}`, 'Challenge link copied to clipboard!');
    }
  }

  // Game Arena Modal Controller
  let currentGame = null;
  let currentInstance = null;
  let isPaused = false;

  const modalBackdrop = document.getElementById('gameModalBackdrop');
  const stageEl = document.getElementById('gameStage');
  const overlayEl = document.getElementById('gameOverlay');
  const overlayTitle = document.getElementById('overlayTitle');
  const overlayDesc = document.getElementById('overlayDesc');
  const overlayActions = document.getElementById('overlayActions');
  const modalTitle = document.getElementById('modalGameTitle');
  const modalScore = document.getElementById('modalScorePill');
  const modalBest = document.getElementById('modalBestPill');
  const modalExtra = document.getElementById('modalExtraPill');
  const modalControlsHint = document.getElementById('modalControlsHint');
  const pauseBtn = document.getElementById('modalPauseBtn');

  function openGame(gameId) {
    const game = GAMES.find(g => g.id === gameId);
    if (!game) return;

    cleanupGame();
    currentGame = game;
    isPaused = false;
    pauseBtn.textContent = '⏸ Pause';

    // Update URL hash without scrolling
    try { history.replaceState(null, '', `#game=${game.id}`); } catch {}

    // Track recently played & achievements
    state.recent = [game.id, ...state.recent.filter(id => id !== game.id)].slice(0, 4);
    writeStore('playnova_recent', state.recent);

    if (!state.playedSet.includes(game.id)) {
      state.playedSet.push(game.id);
      writeStore('playnova_played_games', state.playedSet);
    }
    unlockAchievement('first_play');
    if (state.playedSet.length >= 5) unlockAchievement('explorer_5');
    if (state.playedSet.length >= 10) unlockAchievement('all_10');

    renderGameSections();
    renderLeaderboardAndAchievements();

    modalTitle.textContent = `${game.emoji} ${game.title}`;
    modalScore.textContent = `Score: 0 ${game.scoreUnit}`;
    const best = state.bestScores[game.id];
    modalBest.textContent = best !== undefined ? `Best: ${best} ${game.scoreUnit}` : 'Best: —';
    modalExtra.textContent = 'Ready';
    modalControlsHint.textContent = `Controls: ${game.controlsHint}`;

    modalBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Show Start Screen first
    showStartOverlay(game);
  }

  function showStartOverlay(game) {
    stageEl.innerHTML = '';
    overlayTitle.textContent = `${game.emoji} ${game.title}`;
    overlayDesc.textContent = game.instructions;
    overlayActions.innerHTML = '';

    const startBtn = document.createElement('button');
    startBtn.className = 'btn btn-primary';
    startBtn.textContent = '▶ Start Game';
    startBtn.addEventListener('click', startGameInstance);

    const copyBtn = document.createElement('button');
    copyBtn.className = 'btn btn-secondary';
    copyBtn.textContent = '🔗 Copy Link';
    copyBtn.addEventListener('click', () => copyText(getGameUrl(game.id), 'Game link copied!'));

    overlayActions.append(startBtn, copyBtn);
    overlayEl.classList.remove('hidden');
  }

  function startGameInstance() {
    if (!currentGame) return;
    cleanupInstanceOnly();
    isPaused = false;
    pauseBtn.textContent = '⏸ Pause';
    overlayEl.classList.add('hidden');
    playSound('click');

    const api = {
      setScore: (val) => {
        modalScore.textContent = `Score: ${val} ${currentGame.scoreUnit}`;
      },
      setHudExtra: (txt) => {
        modalExtra.textContent = txt;
      },
      playSound,
      isPaused: () => isPaused,
      gameOver: (finalScore, summaryText) => {
        handleGameOver(currentGame, finalScore, summaryText);
      }
    };

    currentInstance = currentGame.mount(stageEl, api);
  }

  function handleGameOver(game, finalScore, summaryText) {
    const prevBest = state.bestScores[game.id];
    const isNewBest = prevBest === undefined ||
      (game.higherIsBetter ? finalScore > prevBest : (finalScore > 0 && finalScore < prevBest));

    if (isNewBest && (game.higherIsBetter ? finalScore >= 0 : finalScore > 0)) {
      state.bestScores[game.id] = finalScore;
      writeStore('playnova_best_scores', state.bestScores);
      modalBest.textContent = `Best: ${finalScore} ${game.scoreUnit}`;
    }

    // Record to local leaderboard if score > 0
    if (finalScore > 0) {
      state.leaderboard.push({
        player: state.playerName || 'Player 1',
        gameId: game.id,
        gameTitle: game.title,
        score: finalScore,
        unit: game.scoreUnit,
        date: new Date().toLocaleDateString()
      });
      state.leaderboard.sort((a, b) => b.score - a.score);
      state.leaderboard = state.leaderboard.slice(0, 20);
      writeStore('playnova_leaderboard', state.leaderboard);
    }

    // Check Daily Challenge & Achievements
    const daily = getDailyChallenge();
    if (daily.game && daily.game.id === game.id && !daily.completed) {
      const hitTarget = game.higherIsBetter ? finalScore >= game.dailyTarget : (finalScore > 0 && finalScore <= game.dailyTarget);
      if (hitTarget) {
        state.daily.completed = true;
        writeStore('playnova_daily', state.daily);
        unlockAchievement('daily_hero');
        renderDailyCard();
        showToast('🎉 Daily Challenge Completed!');
      }
    }

    if (game.higherIsBetter && finalScore >= 200) unlockAchievement('high_scorer');
    if (game.id === 'reaction-test' && finalScore > 0 && finalScore < 300) unlockAchievement('lightning');

    renderGameSections();
    renderLeaderboardAndAchievements();

    // Show Game Over Overlay
    overlayTitle.textContent = isNewBest ? '🏆 New Personal Best!' : 'Game Over';
    overlayDesc.textContent = `${summaryText} (${finalScore} ${game.scoreUnit})`;
    overlayActions.innerHTML = '';

    const againBtn = document.createElement('button');
    againBtn.className = 'btn btn-primary';
    againBtn.textContent = '🔄 Play Again';
    againBtn.addEventListener('click', () => {
      overlayEl.classList.add('hidden');
      if (currentInstance && currentInstance.restart) currentInstance.restart();
      else startGameInstance();
    });

    const shareBtn = document.createElement('button');
    shareBtn.className = 'btn btn-secondary';
    shareBtn.textContent = '📣 Challenge Friend';
    shareBtn.addEventListener('click', () => shareGame(game, `${finalScore} ${game.scoreUnit}`));

    const closeBtn = document.createElement('button');
    closeBtn.className = 'btn btn-secondary';
    closeBtn.textContent = '🏠 All Games';
    closeBtn.addEventListener('click', closeGameModal);

    overlayActions.append(againBtn, shareBtn, closeBtn);
    overlayEl.classList.remove('hidden');
  }

  function unlockAchievement(id) {
    if (!state.achievements.includes(id)) {
      state.achievements.push(id);
      writeStore('playnova_achievements', state.achievements);
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      if (ach) showToast(`🏅 Achievement Unlocked: ${ach.name}`);
    }
  }

  function togglePause() {
    if (!currentInstance || !overlayEl.classList.contains('hidden') && !isPaused) return;
    isPaused = !isPaused;
    if (isPaused) {
      pauseBtn.textContent = '▶ Resume';
      if (currentInstance.pause) currentInstance.pause();
      overlayTitle.textContent = '⏸ Game Paused';
      overlayDesc.textContent = 'Take a breather! Resume whenever you are ready.';
      overlayActions.innerHTML = '';
      const resBtn = document.createElement('button');
      resBtn.className = 'btn btn-primary';
      resBtn.textContent = '▶ Resume';
      resBtn.addEventListener('click', togglePause);
      overlayActions.appendChild(resBtn);
      overlayEl.classList.remove('hidden');
    } else {
      pauseBtn.textContent = '⏸ Pause';
      overlayEl.classList.add('hidden');
      if (currentInstance.resume) currentInstance.resume();
    }
  }

  function cleanupInstanceOnly() {
    if (currentInstance && currentInstance.destroy) {
      currentInstance.destroy();
    }
    currentInstance = null;
    stageEl.innerHTML = '';
  }

  function cleanupGame() {
    cleanupInstanceOnly();
    currentGame = null;
    isPaused = false;
  }

  function closeGameModal() {
    cleanupGame();
    modalBackdrop.classList.remove('open');
    document.body.style.overflow = '';
    try { history.replaceState(null, '', window.location.pathname); } catch {}
  }

  // Info Modal (About, Contact, Privacy Policy, Terms)
  const INFO_PAGES = {
    about: {
      title: 'About PLAYNOVA',
      html: `
        <p><strong>PLAYNOVA</strong> is a fast, mobile-first browser gaming platform built with pure HTML5, CSS3, and Vanilla JavaScript. Our mission is simple: <em>Play More. Laugh More. Challenge Yourself.</em></p>
        <h4>Why PLAYNOVA?</h4>
        <ul>
          <li>Instant browser play with zero downloads or sign-ups.</li>
          <li>10 handcrafted mini games across Arcade, Puzzle, Reflex, Strategy, and Classic categories.</li>
          <li>Local progress, personal bests, daily challenges, and achievements saved directly in your browser.</li>
        </ul>
      `
    },
    contact: {
      title: 'Contact Us',
      html: `
        <p>Have feedback, a bug report, or a game suggestion? Send us a message below or email <strong>hello@playnova.example</strong>.</p>
        <form id="contactForm" style="display:flex;flex-direction:column;gap:10px;margin-top:12px;">
          <input type="text" id="contactName" placeholder="Your Name" required style="padding:10px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);" />
          <input type="email" id="contactEmail" placeholder="Your Email" required style="padding:10px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);" />
          <textarea id="contactMsg" rows="4" placeholder="Your message..." required style="padding:10px;border-radius:8px;border:1px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);"></textarea>
          <button type="submit" class="btn btn-primary">Send Message</button>
        </form>
      `
    },
    privacy: {
      title: 'Privacy Policy',
      html: `
        <p>Your privacy matters to us. PLAYNOVA operates client-side in your browser without requiring user accounts.</p>
        <h4>Local Storage</h4>
        <p>We use your browser's <code>localStorage</code> solely to save your theme preference, sound toggle, player nickname, high scores, recently played games, and achievements on your own device.</p>
        <h4>Future Advertising (Google AdSense)</h4>
        <p>PLAYNOVA is structured to support future Google AdSense integration. If AdSense is enabled in the future, third-party vendors (including Google) may use cookies to serve ads based on prior visits. You can manage ad personalization through Google Ad Settings.</p>
      `
    },
    terms: {
      title: 'Terms of Service',
      html: `
        <p>By accessing PLAYNOVA, you agree to use the platform for personal, non-commercial entertainment.</p>
        <h4>Fair Play & Content</h4>
        <ul>
          <li>All games are provided "as is" for entertainment purposes.</li>
          <li>Local scores and leaderboards are stored on your device and may be cleared if you clear your browser data.</li>
        </ul>
      `
    }
  };

  function openInfoModal(pageKey) {
    const data = INFO_PAGES[pageKey];
    if (!data) return;
    document.getElementById('infoModalTitle').textContent = data.title;
    const body = document.getElementById('infoModalBody');
    body.innerHTML = data.html;
    document.getElementById('infoModalBackdrop').classList.add('open');

    const form = document.getElementById('contactForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        showToast('Thanks! Your message has been noted locally.');
        document.getElementById('infoModalBackdrop').classList.remove('open');
      });
    }
  }

  // Initialize App on DOM Ready
  function initApp() {
    applyTheme();
    applySoundUI();
    renderDailyCard();
    renderGameSections();
    renderLeaderboardAndAchievements();

    // Player Name Input
    const nameInput = document.getElementById('playerNameInput');
    const saveNameBtn = document.getElementById('saveNameBtn');
    if (nameInput) nameInput.value = state.playerName;
    if (saveNameBtn) {
      saveNameBtn.addEventListener('click', () => {
        const val = (nameInput.value || '').trim().slice(0, 18) || 'Player 1';
        state.playerName = val;
        writeStore('playnova_player_name', val);
        showToast(`Player tag saved as "${val}"`);
      });
    }

    // Clear Local Scores
    const clearScoresBtn = document.getElementById('clearScoresBtn');
    if (clearScoresBtn) {
      clearScoresBtn.addEventListener('click', () => {
        state.leaderboard = [];
        writeStore('playnova_leaderboard', []);
        renderLeaderboardAndAchievements();
        showToast('Local leaderboard cleared.');
      });
    }

    // Category Pills
    document.querySelectorAll('.cat-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.cat-pill').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.activeCategory = btn.dataset.cat;
        renderGameSections();
      });
    });

    // Search Input
    const searchInput = document.getElementById('gameSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        renderGameSections();
      });
    }

    // Theme & Sound Toggles
    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      writeStore('playnova_theme', state.theme);
      applyTheme();
    });

    const toggleSound = () => {
      state.sound = !state.sound;
      writeStore('playnova_sound', state.sound);
      applySoundUI();
      if (state.sound) playSound('click');
    };
    document.getElementById('soundToggleNav')?.addEventListener('click', toggleSound);
    document.getElementById('modalSoundBtn')?.addEventListener('click', toggleSound);

    // Random Game & Hero Play Now
    const playRandom = () => {
      const g = GAMES[Math.floor(Math.random() * GAMES.length)];
      if (g) openGame(g.id);
    };
    document.getElementById('randomGameNavBtn')?.addEventListener('click', playRandom);
    document.getElementById('heroRandomBtn')?.addEventListener('click', playRandom);
    document.getElementById('heroPlayNowBtn')?.addEventListener('click', () => {
      document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
    });

    // Mobile Drawer
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    mobileBtn?.addEventListener('click', () => mobileDrawer.classList.toggle('open'));
    mobileDrawer?.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => mobileDrawer.classList.remove('open'));
    });

    // Game Modal Controls
    document.getElementById('modalCloseBtn')?.addEventListener('click', closeGameModal);
    document.getElementById('modalRestartBtn')?.addEventListener('click', () => {
      if (currentInstance && currentInstance.restart) {
        isPaused = false;
        pauseBtn.textContent = '⏸ Pause';
        overlayEl.classList.add('hidden');
        currentInstance.restart();
      } else {
        startGameInstance();
      }
    });
    pauseBtn?.addEventListener('click', togglePause);
    document.getElementById('modalShareBtn')?.addEventListener('click', () => {
      if (currentGame) shareGame(currentGame);
    });

    // Info Modal Triggers
    document.querySelectorAll('[data-info]').forEach(el => {
      el.addEventListener('click', () => openInfoModal(el.dataset.info));
    });
    document.getElementById('infoModalCloseBtn')?.addEventListener('click', () => {
      document.getElementById('infoModalBackdrop').classList.remove('open');
    });

    // Escape key closes modals
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (modalBackdrop.classList.contains('open')) closeGameModal();
        document.getElementById('infoModalBackdrop')?.classList.remove('open');
      }
    });

    // Deep link check (#game=...)
    const hash = window.location.hash;
    if (hash.startsWith('#game=')) {
      const targetId = hash.replace('#game=', '').trim();
      if (GAMES.some(g => g.id === targetId)) {
        openGame(targetId);
      }
    }
  }

  window.addEventListener('load', initApp);
})();
