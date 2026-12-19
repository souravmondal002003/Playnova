/* ==========================================================================
   PLAYNOVA - All 10 Playable Mini Games
   Pure HTML5, Canvas API & Vanilla JavaScript
   ========================================================================== */

(function () {
  'use strict';

  const GAMES = [
    {
      id: 'flappy-challenge',
      title: 'Flappy Challenge',
      category: 'Arcade',
      tags: ['trending', 'popular'],
      description: 'Tap or press Space to fly through glowing neon pipes without crashing.',
      instructions: 'Tap the screen, click, or press Space / Up Arrow to flap. Pass through each pipe gap to score 1 point.',
      controlsHint: 'Tap / Click / Space to Flap',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 8,
      gradient: ['#4f46e5', '#06b6d4'],
      emoji: '🐦',
      mount: mountFlappy
    },
    {
      id: '2048-puzzle',
      title: '2048 Puzzle',
      category: 'Puzzle',
      tags: ['popular'],
      description: 'Slide and merge matching number tiles to reach the legendary 2048 tile.',
      instructions: 'Use Arrow Keys, WASD, swipe, or the on-screen D-pad to slide all tiles. Matching numbers merge!',
      controlsHint: 'Arrow Keys / WASD / Swipe / D-Pad',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 500,
      gradient: ['#f59e0b', '#ef4444'],
      emoji: '🔢',
      mount: mount2048
    },
    {
      id: 'memory-match',
      title: 'Memory Match',
      category: 'Puzzle',
      tags: ['new'],
      description: 'Flip cards and match all 8 pairs in as few moves and seconds as possible.',
      instructions: 'Tap two cards to flip them. Match all 8 pairs quickly with fewer moves for a higher score.',
      controlsHint: 'Tap / Click cards to flip',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 750,
      gradient: ['#8b5cf6', '#ec4899'],
      emoji: '🃏',
      mount: mountMemory
    },
    {
      id: 'color-rush',
      title: 'Color Rush',
      category: 'Reflex',
      tags: ['trending', 'new'],
      description: 'Beat the Stroop effect! Tap the INK COLOR of the word, not what the word says.',
      instructions: 'Look at the colored word and tap the button matching its INK COLOR before the 30s timer runs out.',
      controlsHint: 'Tap matching color button (or keys 1–4)',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 120,
      gradient: ['#ec4899', '#f43f5e'],
      emoji: '🎨',
      mount: mountColorRush
    },
    {
      id: 'reaction-test',
      title: 'Reaction Test',
      category: 'Reflex',
      tags: ['trending'],
      description: 'Measure your lightning-fast reflexes in milliseconds across 5 rounds.',
      instructions: 'Wait for the red pad to turn GREEN, then tap as fast as you can! Average across 5 rounds wins.',
      controlsHint: 'Tap / Click / Space when GREEN',
      scoreUnit: 'ms',
      higherIsBetter: false,
      dailyTarget: 350,
      gradient: ['#10b981', '#06b6d4'],
      emoji: '⚡',
      mount: mountReaction
    },
    {
      id: 'tic-tac-toe',
      title: 'Tic Tac Toe',
      category: 'Strategy',
      tags: ['popular'],
      description: 'Outsmart the AI in a classic 3x3 strategy battle. Build a winning streak!',
      instructions: 'Tap any empty square to place X. Win (+100) or Draw (+25) to continue your streak. A loss ends the run!',
      controlsHint: 'Tap / Click any empty cell',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 125,
      gradient: ['#3b82f6', '#6366f1'],
      emoji: '❌',
      mount: mountTicTacToe
    },
    {
      id: 'snake-game',
      title: 'Snake Game',
      category: 'Arcade',
      tags: ['popular', 'trending'],
      description: 'Guide the neon snake to eat energy orbs and grow longer without hitting walls.',
      instructions: 'Use Arrow Keys, WASD, swipe, or the D-pad to steer. Eat orbs (+10 pts) and avoid walls or your tail.',
      controlsHint: 'Arrow Keys / WASD / Swipe / D-Pad',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 80,
      gradient: ['#22c55e', '#10b981'],
      emoji: '🐍',
      mount: mountSnake
    },
    {
      id: 'whack-a-mole',
      title: 'Whack-a-Mole',
      category: 'Arcade',
      tags: ['new'],
      description: 'Whack popping moles and golden stars in 30 seconds—watch out for bombs!',
      instructions: 'Tap moles (+10) and stars (+25) before they vanish! Avoid tapping bombs (-15).',
      controlsHint: 'Tap / Click popping targets',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 100,
      gradient: ['#eab308', '#f97316'],
      emoji: '🔨',
      mount: mountWhackAMole
    },
    {
      id: 'number-guess',
      title: 'Number Guess',
      category: 'Classic',
      tags: ['new'],
      description: 'Crack the secret number between 1 and 100 within 7 smart guesses.',
      instructions: 'Enter a number from 1 to 100 and use Higher/Lower hints to find the secret number in 7 tries.',
      controlsHint: 'Type number + Enter / Guess button',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 200,
      gradient: ['#06b6d4', '#3b82f6'],
      emoji: '🎯',
      mount: mountNumberGuess
    },
    {
      id: 'rock-paper-scissors',
      title: 'Rock Paper Scissors',
      category: 'Classic',
      tags: ['popular'],
      description: 'Face the AI in a fast 5-round Rock Paper Scissors showdown.',
      instructions: 'Pick Rock, Paper, or Scissors each round. Win (+100) or Tie (+25) across 5 rounds to set a high score.',
      controlsHint: 'Tap Rock, Paper, or Scissors',
      scoreUnit: 'pts',
      higherIsBetter: true,
      dailyTarget: 225,
      gradient: ['#a855f7', '#6366f1'],
      emoji: '✊',
      mount: mountRPS
    }
  ];

  /* ========================================================================
     1. FLAPPY CHALLENGE (Canvas API)
     ======================================================================== */
  function mountFlappy(stage, api) {
    const canvas = document.createElement('canvas');
    canvas.width = 360;
    canvas.height = 460;
    canvas.className = 'game-canvas';
    stage.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let bird, pipes, score, frameCount, rafId, active = true;

    function resetState() {
      bird = { x: 86, y: 210, vy: 0, r: 14 };
      pipes = [];
      score = 0;
      frameCount = 0;
      api.setScore(0);
      api.setHudExtra('Flap!');
    }

    function flap() {
      if (!active || api.isPaused()) return;
      bird.vy = -6.6;
      api.playSound('jump');
    }

    function spawnPipe() {
      const gap = 128;
      const minTop = 54;
      const maxTop = canvas.height - gap - 64;
      const top = Math.floor(Math.random() * (maxTop - minTop + 1)) + minTop;
      pipes.push({ x: canvas.width + 10, w: 54, top, gap, passed: false });
    }

    function update() {
      if (!active || api.isPaused()) return;
      frameCount++;
      bird.vy += 0.34;
      bird.y += bird.vy;

      if (frameCount % 95 === 0) spawnPipe();

      for (let i = pipes.length - 1; i >= 0; i--) {
        const p = pipes[i];
        p.x -= 2.5;

        if (!p.passed && p.x + p.w < bird.x) {
          p.passed = true;
          score++;
          api.setScore(score);
          api.playSound('score');
        }

        // Collision check
        const hitX = bird.x + bird.r - 3 > p.x && bird.x - bird.r + 3 < p.x + p.w;
        const hitY = bird.y - bird.r + 3 < p.top || bird.y + bird.r - 3 > p.top + p.gap;
        if (hitX && hitY) {
          endGame();
          return;
        }

        if (p.x + p.w < -10) pipes.splice(i, 1);
      }

      if (bird.y + bird.r > canvas.height || bird.y - bird.r < 0) {
        endGame();
      }
    }

    function draw() {
      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
      sky.addColorStop(0, '#0f172a');
      sky.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Pipes
      pipes.forEach(p => {
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(p.x, 0, p.w, p.top);
        ctx.fillRect(p.x, p.top + p.gap, p.w, canvas.height - (p.top + p.gap));
        ctx.fillStyle = '#22d3ee';
        ctx.fillRect(p.x - 3, p.top - 14, p.w + 6, 14);
        ctx.fillRect(p.x - 3, p.top + p.gap, p.w + 6, 14);
      });

      // Bird
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(Math.min(Math.max(bird.vy * 0.06, -0.45), 0.6));
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(0, 0, bird.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(5, -4, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(12, -2);
      ctx.lineTo(20, 2);
      ctx.lineTo(12, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function loop() {
      update();
      draw();
      if (active) rafId = requestAnimationFrame(loop);
    }

    function endGame() {
      active = false;
      cancelAnimationFrame(rafId);
      api.playSound('hit');
      api.gameOver(score, `You flew through ${score} pipe${score === 1 ? '' : 's'}!`);
    }

    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        flap();
      }
    };

    canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); flap(); });
    window.addEventListener('keydown', onKey);

    resetState();
    loop();

    return {
      pause: () => {},
      resume: () => {},
      restart: () => {
        cancelAnimationFrame(rafId);
        active = true;
        resetState();
        loop();
      },
      destroy: () => {
        active = false;
        cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKey);
      }
    };
  }

  /* ========================================================================
     2. 2048 PUZZLE
     ======================================================================== */
  function mount2048(stage, api) {
    const gridEl = document.createElement('div');
    gridEl.className = 'grid-2048';
    stage.appendChild(gridEl);

    const dpad = createDpad(dir => move(dir));
    stage.appendChild(dpad);

    let board, score, ended = false;
    const COLORS = {
      0: ['#334155', '#94a3b8'],
      2: ['#e2e8f0', '#0f172a'],
      4: ['#fde68a', '#0f172a'],
      8: ['#fdba74', '#0f172a'],
      16: ['#fb923c', '#ffffff'],
      32: ['#f87171', '#ffffff'],
      64: ['#ef4444', '#ffffff'],
      128: ['#facc15', '#0f172a'],
      256: ['#eab308', '#ffffff'],
      512: ['#38bdf8', '#0f172a'],
      1024: ['#818cf8', '#ffffff'],
      2048: ['#ec4899', '#ffffff']
    };

    function init() {
      board = Array.from({ length: 4 }, () => Array(4).fill(0));
      score = 0;
      ended = false;
      addTile();
      addTile();
      render();
      api.setScore(0);
      api.setHudExtra('Goal: 2048');
    }

    function addTile() {
      const empty = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (board[r][c] === 0) empty.push([r, c]);
        }
      }
      if (empty.length === 0) return;
      const [r, c] = empty[Math.floor(Math.random() * empty.length)];
      board[r][c] = Math.random() < 0.9 ? 2 : 4;
    }

    function render() {
      gridEl.innerHTML = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = board[r][c];
          const tile = document.createElement('div');
          tile.className = 'tile-2048';
          const [bg, fg] = COLORS[val] || ['#6366f1', '#ffffff'];
          tile.style.background = bg;
          tile.style.color = fg;
          tile.style.fontSize = val >= 1024 ? '1.05rem' : '1.35rem';
          tile.textContent = val === 0 ? '' : val;
          gridEl.appendChild(tile);
        }
      }
    }

    function slideRow(row) {
      const arr = row.filter(v => v !== 0);
      let gained = 0;
      for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] === arr[i + 1]) {
          arr[i] *= 2;
          gained += arr[i];
          arr[i + 1] = 0;
        }
      }
      const merged = arr.filter(v => v !== 0);
      while (merged.length < 4) merged.push(0);
      return { merged, gained };
    }

    function move(dir) {
      if (ended || api.isPaused()) return;
      const before = JSON.stringify(board);
      let gainedTotal = 0;

      if (dir === 'left' || dir === 'right') {
        for (let r = 0; r < 4; r++) {
          const row = dir === 'right' ? [...board[r]].reverse() : [...board[r]];
          const { merged, gained } = slideRow(row);
          gainedTotal += gained;
          board[r] = dir === 'right' ? merged.reverse() : merged;
        }
      } else {
        for (let c = 0; c < 4; c++) {
          let col = [board[0][c], board[1][c], board[2][c], board[3][c]];
          if (dir === 'down') col.reverse();
          const { merged, gained } = slideRow(col);
          gainedTotal += gained;
          const finalCol = dir === 'down' ? merged.reverse() : merged;
          for (let r = 0; r < 4; r++) board[r][c] = finalCol[r];
        }
      }

      if (JSON.stringify(board) !== before) {
        score += gainedTotal;
        api.setScore(score);
        api.playSound(gainedTotal > 0 ? 'score' : 'click');
        addTile();
        render();
        if (!hasMoves()) {
          ended = true;
          api.playSound('hit');
          api.gameOver(score, `No more moves! Final score: ${score}`);
        }
      }
    }

    function hasMoves() {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (board[r][c] === 0) return true;
          if (c < 3 && board[r][c] === board[r][c + 1]) return true;
          if (r < 3 && board[r][c] === board[r + 1][c]) return true;
        }
      }
      return false;
    }

    const onKey = (e) => {
      const map = {
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right',
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down'
      };
      if (map[e.key]) {
        e.preventDefault();
        move(map[e.key]);
      }
    };

    let sx = 0, sy = 0;
    gridEl.addEventListener('touchstart', e => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    gridEl.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
      else move(dy > 0 ? 'down' : 'up');
    }, { passive: true });

    window.addEventListener('keydown', onKey);
    init();

    return {
      pause: () => {},
      resume: () => {},
      restart: init,
      destroy: () => window.removeEventListener('keydown', onKey)
    };
  }

  /* ========================================================================
     3. MEMORY MATCH
     ======================================================================== */
  function mountMemory(stage, api) {
    const grid = document.createElement('div');
    grid.className = 'memory-grid';
    stage.appendChild(grid);

    const ICONS = ['🚀', '🎮', '💎', '🔥', '⚡', '🌈', '👾', '🏆'];
    let cards, flipped, matchedCount, moves, seconds, lock, timerId;

    function init() {
      clearInterval(timerId);
      const deck = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5);
      cards = deck.map((icon, idx) => ({ id: idx, icon, flipped: false, matched: false }));
      flipped = [];
      matchedCount = 0;
      moves = 0;
      seconds = 0;
      lock = false;
      api.setScore(0);
      api.setHudExtra('Moves: 0 | 0s');
      render();

      timerId = setInterval(() => {
        if (!api.isPaused()) {
          seconds++;
          api.setHudExtra(`Moves: ${moves} | ${seconds}s`);
        }
      }, 1000);
    }

    function render() {
      grid.innerHTML = '';
      cards.forEach((card, idx) => {
        const btn = document.createElement('button');
        btn.className = 'memory-card' + (card.flipped ? ' flipped' : '') + (card.matched ? ' matched' : '');
        btn.textContent = (card.flipped || card.matched) ? card.icon : '❓';
        btn.setAttribute('aria-label', `Card ${idx + 1}`);
        btn.addEventListener('click', () => flipCard(idx));
        grid.appendChild(btn);
      });
    }

    function flipCard(idx) {
      if (lock || api.isPaused()) return;
      const card = cards[idx];
      if (card.flipped || card.matched) return;

      card.flipped = true;
      flipped.push(card);
      api.playSound('flip');
      render();

      if (flipped.length === 2) {
        moves++;
        api.setHudExtra(`Moves: ${moves} | ${seconds}s`);
        const [a, b] = flipped;
        if (a.icon === b.icon) {
          a.matched = true;
          b.matched = true;
          matchedCount += 2;
          flipped = [];
          api.playSound('score');
          const liveScore = Math.max(100, 1200 - moves * 35 - seconds * 4);
          api.setScore(liveScore);
          render();

          if (matchedCount === cards.length) {
            clearInterval(timerId);
            api.playSound('win');
            api.gameOver(liveScore, `Matched all 8 pairs in ${moves} moves (${seconds}s)!`);
          }
        } else {
          lock = true;
          setTimeout(() => {
            a.flipped = false;
            b.flipped = false;
            flipped = [];
            lock = false;
            render();
          }, 650);
        }
      }
    }

    init();

    return {
      pause: () => {},
      resume: () => {},
      restart: init,
      destroy: () => clearInterval(timerId)
    };
  }

  /* ========================================================================
     4. COLOR RUSH
     ======================================================================== */
  function mountColorRush(stage, api) {
    const COLORS = [
      { name: 'RED', hex: '#ef4444' },
      { name: 'BLUE', hex: '#3b82f6' },
      { name: 'GREEN', hex: '#10b981' },
      { name: 'YELLOW', hex: '#eab308' }
    ];

    const promptLabel = document.createElement('div');
    promptLabel.style.cssText = 'font-size:0.9rem;color:var(--text-secondary);margin-bottom:8px;font-weight:700;';
    promptLabel.textContent = 'Tap the INK COLOR (not the word!):';

    const wordEl = document.createElement('div');
    wordEl.className = 'color-word';

    const optionsEl = document.createElement('div');
    optionsEl.className = 'color-options';

    stage.append(promptLabel, wordEl, optionsEl);

    let score, streak, timeLeft, currentInk, timerId, ended;

    function nextRound() {
      const wordObj = COLORS[Math.floor(Math.random() * COLORS.length)];
      const inkObj = COLORS[Math.floor(Math.random() * COLORS.length)];
      currentInk = inkObj.name;
      wordEl.textContent = wordObj.name;
      wordEl.style.color = inkObj.hex;
    }

    function pick(colorName) {
      if (ended || api.isPaused()) return;
      if (colorName === currentInk) {
        streak++;
        score += 10 + Math.min(streak * 2, 20);
        api.playSound('score');
      } else {
        streak = 0;
        score = Math.max(0, score - 5);
        api.playSound('hit');
      }
      api.setScore(score);
      nextRound();
    }

    function init() {
      clearInterval(timerId);
      score = 0;
      streak = 0;
      timeLeft = 30;
      ended = false;
      api.setScore(0);
      api.setHudExtra(`Time: ${timeLeft}s`);

      optionsEl.innerHTML = '';
      COLORS.forEach((c, idx) => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.style.cssText = `background:${c.hex};color:${c.name === 'YELLOW' ? '#0f172a' : '#fff'};padding:14px;border-radius:12px;font-size:1rem;`;
        btn.textContent = `${idx + 1}. ${c.name}`;
        btn.addEventListener('click', () => pick(c.name));
        optionsEl.appendChild(btn);
      });

      nextRound();
      timerId = setInterval(() => {
        if (api.isPaused() || ended) return;
        timeLeft--;
        api.setHudExtra(`Time: ${timeLeft}s`);
        if (timeLeft <= 0) {
          ended = true;
          clearInterval(timerId);
          api.playSound('win');
          api.gameOver(score, `Time's up! You scored ${score} points.`);
        }
      }, 1000);
    }

    const onKey = (e) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        pick(COLORS[Number(e.key) - 1].name);
      }
    };
    window.addEventListener('keydown', onKey);
    init();

    return {
      pause: () => {},
      resume: () => {},
      restart: init,
      destroy: () => {
        clearInterval(timerId);
        window.removeEventListener('keydown', onKey);
      }
    };
  }

  /* ========================================================================
     5. REACTION TEST
     ======================================================================== */
  function mountReaction(stage, api) {
    const pad = document.createElement('button');
    pad.className = 'reaction-pad';
    stage.appendChild(pad);

    let state = 'waiting'; // waiting | ready | result | done
    let round = 0;
    const totalRounds = 5;
    let results = [];
    let greenAt = 0;
    let timeoutId = null;

    function startRound() {
      clearTimeout(timeoutId);
      if (round >= totalRounds) {
        const avg = Math.round(results.reduce((a, b) => a + b, 0) / results.length);
        state = 'done';
        api.setScore(avg);
        api.playSound('win');
        api.gameOver(avg, `5-Round Average: ${avg} ms (Best: ${Math.min(...results)} ms)`);
        return;
      }

      state = 'waiting';
      pad.style.background = '#dc2626';
      pad.innerHTML = `Round ${round + 1} / ${totalRounds}<br><span style="font-size:0.95rem;font-weight:500;">Wait for GREEN...</span>`;
      api.setHudExtra(`Round ${round + 1}/${totalRounds}`);

      const delay = 1200 + Math.random() * 2200;
      timeoutId = setTimeout(() => {
        if (api.isPaused()) return;
        state = 'ready';
        greenAt = performance.now();
        pad.style.background = '#10b981';
        pad.innerHTML = 'TAP NOW!';
      }, delay);
    }

    function handleTap() {
      if (api.isPaused() || state === 'done') return;
      if (state === 'waiting') {
        clearTimeout(timeoutId);
        api.playSound('hit');
        pad.style.background = '#f59e0b';
        pad.innerHTML = 'Too Soon!<br><span style="font-size:0.9rem;font-weight:500;">Tap to retry round</span>';
        state = 'result';
      } else if (state === 'ready') {
        const ms = Math.round(performance.now() - greenAt);
        results.push(ms);
        round++;
        api.playSound('score');
        api.setScore(ms);
        state = 'result';
        pad.style.background = '#3b82f6';
        pad.innerHTML = `${ms} ms!<br><span style="font-size:0.9rem;font-weight:500;">Tap for next round</span>`;
      } else if (state === 'result') {
        startRound();
      }
    }

    function init() {
      round = 0;
      results = [];
      api.setScore(0);
      startRound();
    }

    const onKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleTap();
      }
    };

    pad.addEventListener('pointerdown', (e) => { e.preventDefault(); handleTap(); });
    window.addEventListener('keydown', onKey);
    init();

    return {
      pause: () => clearTimeout(timeoutId),
      resume: () => { if (state === 'waiting') startRound(); },
      restart: init,
      destroy: () => {
        clearTimeout(timeoutId);
        window.removeEventListener('keydown', onKey);
      }
    };
  }

  /* ========================================================================
     6. TIC TAC TOE (Smart AI + Streak)
     ======================================================================== */
  function mountTicTacToe(stage, api) {
    const statusEl = document.createElement('div');
    statusEl.style.cssText = 'font-weight:700;margin-bottom:12px;font-size:1rem;';

    const boardEl = document.createElement('div');
    boardEl.className = 'ttt-board';
    stage.append(statusEl, boardEl);

    let cells, score, roundLocked;
    const WINS = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];

    function checkWinner(b) {
      for (const [a, c, d] of WINS) {
        if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
      }
      return b.includes('') ? null : 'draw';
    }

    function aiPick() {
      // Win if possible
      for (let i = 0; i < 9; i++) {
        if (!cells[i]) {
          cells[i] = 'O';
          if (checkWinner(cells) === 'O') { cells[i] = ''; return i; }
          cells[i] = '';
        }
      }
      // Block player win (85% of the time so player can outplay)
      if (Math.random() < 0.85) {
        for (let i = 0; i < 9; i++) {
          if (!cells[i]) {
            cells[i] = 'X';
            if (checkWinner(cells) === 'X') { cells[i] = ''; return i; }
            cells[i] = '';
          }
        }
      }
      if (!cells[4] && Math.random() < 0.7) return 4;
      const open = cells.map((v, i) => v === '' ? i : -1).filter(i => i !== -1);
      return open[Math.floor(Math.random() * open.length)];
    }

    function render() {
      boardEl.innerHTML = '';
      cells.forEach((val, idx) => {
        const btn = document.createElement('button');
        btn.className = 'ttt-cell';
        btn.textContent = val;
        btn.style.color = val === 'X' ? '#06b6d4' : '#ec4899';
        btn.disabled = !!val || roundLocked;
        btn.addEventListener('click', () => playMove(idx));
        boardEl.appendChild(btn);
      });
    }

    function playMove(idx) {
      if (roundLocked || cells[idx] || api.isPaused()) return;
      cells[idx] = 'X';
      api.playSound('click');
      render();

      let res = checkWinner(cells);
      if (res) return handleResult(res);

      roundLocked = true;
      statusEl.textContent = 'AI is thinking...';
      setTimeout(() => {
        if (api.isPaused()) { roundLocked = false; return; }
        const move = aiPick();
        if (move !== undefined) cells[move] = 'O';
        roundLocked = false;
        render();
        res = checkWinner(cells);
        if (res) handleResult(res);
        else statusEl.textContent = 'Your turn (X)';
      }, 320);
    }

    function handleResult(res) {
      roundLocked = true;
      if (res === 'X') {
        score += 100;
        api.setScore(score);
        api.playSound('win');
        statusEl.textContent = 'You Win! +100 pts — Next round...';
        setTimeout(nextBoard, 1000);
      } else if (res === 'draw') {
        score += 25;
        api.setScore(score);
        api.playSound('score');
        statusEl.textContent = 'Draw! +25 pts — Next round...';
        setTimeout(nextBoard, 1000);
      } else {
        api.playSound('hit');
        api.gameOver(score, `AI won this round! Your streak score: ${score} pts.`);
      }
    }

    function nextBoard() {
      cells = Array(9).fill('');
      roundLocked = false;
      statusEl.textContent = 'Your turn (X)';
      render();
    }

    function init() {
      score = 0;
      api.setScore(0);
      api.setHudExtra('Streak Mode');
      nextBoard();
    }

    init();

    return {
      pause: () => {},
      resume: () => {},
      restart: init,
      destroy: () => {}
    };
  }

  /* ========================================================================
     7. SNAKE GAME (Canvas API)
     ======================================================================== */
  function mountSnake(stage, api) {
    const canvas = document.createElement('canvas');
    canvas.width = 340;
    canvas.height = 340;
    canvas.className = 'game-canvas';
    stage.appendChild(canvas);

    const dpad = createDpad(changeDir);
    stage.appendChild(dpad);

    const ctx = canvas.getContext('2d');
    const GRID = 17;
    const CELL = canvas.width / GRID;
    let snake, dir, nextDir, food, score, intervalId, ended;

    function spawnFood() {
      while (true) {
        const fx = Math.floor(Math.random() * GRID);
        const fy = Math.floor(Math.random() * GRID);
        if (!snake.some(s => s.x === fx && s.y === fy)) return { x: fx, y: fy };
      }
    }

    function init() {
      clearInterval(intervalId);
      snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      food = spawnFood();
      score = 0;
      ended = false;
      api.setScore(0);
      api.setHudExtra('Length: 3');
      draw();
      intervalId = setInterval(tick, 125);
    }

    function changeDir(d) {
      if (ended || api.isPaused()) return;
      const map = {
        up: { x: 0, y: -1 },
        down: { x: 0, y: 1 },
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 }
      };
      const nd = map[d];
      if (nd && (nd.x !== -dir.x || nd.y !== -dir.y)) nextDir = nd;
    }

    function tick() {
      if (ended || api.isPaused()) return;
      dir = nextDir;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

      if (
        head.x < 0 || head.x >= GRID ||
        head.y < 0 || head.y >= GRID ||
        snake.some(s => s.x === head.x && s.y === head.y)
      ) {
        ended = true;
        clearInterval(intervalId);
        api.playSound('hit');
        api.gameOver(score, `Snake length: ${snake.length}. Final score: ${score} pts!`);
        return;
      }

      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10;
        api.setScore(score);
        api.setHudExtra(`Length: ${snake.length}`);
        api.playSound('score');
        food = spawnFood();
      } else {
        snake.pop();
      }
      draw();
    }

    function draw() {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Food
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.38, 0, Math.PI * 2);
      ctx.fill();

      // Snake
      snake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#34d399' : '#10b981';
        ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2);
      });
    }

    const onKey = (e) => {
      const map = {
        ArrowUp: 'up', w: 'up', W: 'up',
        ArrowDown: 'down', s: 'down', S: 'down',
        ArrowLeft: 'left', a: 'left', A: 'left',
        ArrowRight: 'right', d: 'right', D: 'right'
      };
      if (map[e.key]) {
        e.preventDefault();
        changeDir(map[e.key]);
      }
    };

    let sx = 0, sy = 0;
    canvas.addEventListener('touchstart', e => {
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
    }, { passive: true });
    canvas.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
      if (Math.abs(dx) > Math.abs(dy)) changeDir(dx > 0 ? 'right' : 'left');
      else changeDir(dy > 0 ? 'down' : 'up');
    }, { passive: true });

    window.addEventListener('keydown', onKey);
    init();

    return {
      pause: () => {},
      resume: () => {},
      restart: init,
      destroy: () => {
        clearInterval(intervalId);
        window.removeEventListener('keydown', onKey);
      }
    };
  }

  /* ========================================================================
     8. WHACK-A-MOLE
     ======================================================================== */
  function mountWhackAMole(stage, api) {
    const grid = document.createElement('div');
    grid.className = 'mole-grid';
    stage.appendChild(grid);

    const holes = [];
    for (let i = 0; i < 9; i++) {
      const hole = document.createElement('button');
      hole.className = 'mole-hole';
      hole.setAttribute('aria-label', `Hole ${i + 1}`);
      hole.addEventListener('pointerdown', (e) => { e.preventDefault(); whack(i); });
      holes.push(hole);
      grid.appendChild(hole);
    }

    let score, timeLeft, activeIdx, activeType, spawnTimer, countdownTimer, ended;

    function clearHoles() {
      holes.forEach(h => {
        h.classList.remove('active');
        h.textContent = '';
      });
      activeIdx = -1;
    }

    function spawn() {
      if (ended || api.isPaused()) return;
      clearHoles();
      activeIdx = Math.floor(Math.random() * 9);
      const r = Math.random();
      activeType = r < 0.15 ? 'bomb' : (r < 0.35 ? 'star' : 'mole');
      holes[activeIdx].classList.add('active');
      holes[activeIdx].textContent = activeType === 'bomb' ? '💣' : (activeType === 'star' ? '🌟' : '🐹');
    }

    function whack(idx) {
      if (ended || api.isPaused() || idx !== activeIdx) return;
      if (activeType === 'bomb') {
        score = Math.max(0, score - 15);
        api.playSound('hit');
      } else if (activeType === 'star') {
        score += 25;
        api.playSound('win');
      } else {
        score += 10;
        api.playSound('score');
      }
      api.setScore(score);
      clearHoles();
    }

    function init() {
      clearInterval(spawnTimer);
      clearInterval(countdownTimer);
      score = 0;
      timeLeft = 30;
      ended = false;
      api.setScore(0);
      api.setHudExtra(`Time: ${timeLeft}s`);
      spawn();

      spawnTimer = setInterval(spawn, 750);
      countdownTimer = setInterval(() => {
        if (api.isPaused() || ended) return;
        timeLeft--;
        api.setHudExtra(`Time: ${timeLeft}s`);
        if (timeLeft <= 0) {
          ended = true;
          clearInterval(spawnTimer);
          clearInterval(countdownTimer);
          clearHoles();
          api.playSound('win');
          api.gameOver(score, `Whack-tastic! You scored ${score} points in 30 seconds!`);
        }
      }, 1000);
    }

    init();

    return {
      pause: () => {},
      resume: () => {},
      restart: init,
      destroy: () => {
        clearInterval(spawnTimer);
        clearInterval(countdownTimer);
      }
    };
  }

  /* ========================================================================
     9. NUMBER GUESS
     ======================================================================== */
  function mountNumberGuess(stage, api) {
    const box = document.createElement('div');
    box.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:14px;width:min(340px,90vw);text-align:center;';

    const hintEl = document.createElement('div');
    hintEl.style.cssText = 'font-size:1.15rem;font-weight:800;min-height:48px;display:grid;place-items:center;';

    const row = document.createElement('div');
    row.style.cssText = 'display:flex;gap:8px;width:100%;';

    const input = document.createElement('input');
    input.type = 'number';
    input.min = 1;
    input.max = 100;
    input.placeholder = '1 - 100';
    input.style.cssText = 'flex:1;padding:12px;border-radius:10px;border:2px solid var(--border-color);background:var(--bg-card);color:var(--text-primary);font-size:1.1rem;font-weight:700;text-align:center;';

    const submitBtn = document.createElement('button');
    submitBtn.className = 'btn btn-primary';
    submitBtn.textContent = 'Guess';

    const historyEl = document.createElement('div');
    historyEl.style.cssText = 'font-size:0.86rem;color:var(--text-secondary);min-height:24px;';

    row.append(input, submitBtn);
    box.append(hintEl, row, historyEl);
    stage.appendChild(box);

    let secret, attemptsLeft, guesses, ended;

    function init() {
      secret = Math.floor(Math.random() * 100) + 1;
      attemptsLeft = 7;
      guesses = [];
      ended = false;
      input.value = '';
      input.disabled = false;
      hintEl.textContent = 'I picked a number between 1 and 100!';
      historyEl.textContent = '';
      api.setScore(0);
      api.setHudExtra(`Tries left: ${attemptsLeft}`);
      setTimeout(() => input.focus(), 50);
    }

    function submitGuess() {
      if (ended || api.isPaused()) return;
      const val = parseInt(input.value, 10);
      if (isNaN(val) || val < 1 || val > 100) {
        hintEl.textContent = 'Please enter a number from 1 to 100.';
        return;
      }

      attemptsLeft--;
      guesses.push(val);
      historyEl.textContent = 'Tried: ' + guesses.join(', ');
      api.setHudExtra(`Tries left: ${attemptsLeft}`);
      input.value = '';

      if (val === secret) {
        ended = true;
        input.disabled = true;
        const score = 100 + attemptsLeft * 100;
        api.setScore(score);
        api.playSound('win');
        api.gameOver(score, `Spot on! The number was ${secret}. Solved with ${attemptsLeft} tries left!`);
        return;
      }

      if (attemptsLeft <= 0) {
        ended = true;
        input.disabled = true;
        api.playSound('hit');
        api.gameOver(0, `Out of tries! The secret number was ${secret}.`);
        return;
      }

      api.playSound('click');
      const diff = Math.abs(val - secret);
      const hot = diff <= 5 ? ' (Very Close!)' : (diff <= 12 ? ' (Warm)' : '');
      hintEl.textContent = (val < secret ? '⬆️ Too Low!' : '⬇️ Too High!') + hot;
      input.focus();
    }

    submitBtn.addEventListener('click', submitGuess);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); submitGuess(); }
    });

    init();

    return {
      pause: () => {},
      resume: () => {},
      restart: init,
      destroy: () => {}
    };
  }

  /* ========================================================================
     10. ROCK PAPER SCISSORS
     ======================================================================== */
  function mountRPS(stage, api) {
    const CHOICES = [
      { id: 'rock', label: 'Rock', emoji: '🪨' },
      { id: 'paper', label: 'Paper', emoji: '📄' },
      { id: 'scissors', label: 'Scissors', emoji: '✂️' }
    ];

    const arena = document.createElement('div');
    arena.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center;';

    const versusEl = document.createElement('div');
    versusEl.style.cssText = 'font-size:2.4rem;font-weight:900;min-height:60px;display:flex;align-items:center;gap:16px;';

    const msgEl = document.createElement('div');
    msgEl.style.cssText = 'font-size:1.05rem;font-weight:700;color:var(--text-secondary);min-height:28px;';

    const btnsEl = document.createElement('div');
    btnsEl.className = 'rps-choices';

    arena.append(versusEl, msgEl, btnsEl);
    stage.appendChild(arena);

    let round, score, ended;

    function play(playerId) {
      if (ended || api.isPaused()) return;
      const ai = CHOICES[Math.floor(Math.random() * 3)];
      const pl = CHOICES.find(c => c.id === playerId);
      versusEl.textContent = `${pl.emoji}  vs  ${ai.emoji}`;

      if (pl.id === ai.id) {
        score += 25;
        msgEl.textContent = `Tie! Both chose ${pl.label} (+25 pts)`;
        api.playSound('click');
      } else if (
        (pl.id === 'rock' && ai.id === 'scissors') ||
        (pl.id === 'paper' && ai.id === 'rock') ||
        (pl.id === 'scissors' && ai.id === 'paper')
      ) {
        score += 100;
        msgEl.textContent = `You Win Round ${round}! ${pl.label} beats ${ai.label} (+100 pts)`;
        api.playSound('score');
      } else {
        msgEl.textContent = `AI Wins Round ${round}! ${ai.label} beats ${pl.label}`;
        api.playSound('hit');
      }

      api.setScore(score);
      if (round >= 5) {
        ended = true;
        setTimeout(() => {
          api.playSound('win');
          api.gameOver(score, `5-Round Showdown complete! Final Score: ${score} pts.`);
        }, 650);
      } else {
        round++;
        api.setHudExtra(`Round ${round}/5`);
      }
    }

    function init() {
      round = 1;
      score = 0;
      ended = false;
      versusEl.textContent = '❔  vs  ❔';
      msgEl.textContent = 'Pick your move to start Round 1!';
      api.setScore(0);
      api.setHudExtra('Round 1/5');

      btnsEl.innerHTML = '';
      CHOICES.forEach(c => {
        const b = document.createElement('button');
        b.className = 'rps-btn';
        b.innerHTML = `<span style="font-size:1.9rem;">${c.emoji}</span><span style="font-size:0.84rem;">${c.label}</span>`;
        b.addEventListener('click', () => play(c.id));
        btnsEl.appendChild(b);
      });
    }

    init();

    return {
      pause: () => {},
      resume: () => {},
      restart: init,
      destroy: () => {}
    };
  }

  /* ========================================================================
     Shared Helper: Mobile Touch D-Pad
     ======================================================================== */
  function createDpad(onDir) {
    const dpad = document.createElement('div');
    dpad.className = 'dpad-controls';
    const buttons = [
      { label: '', empty: true },
      { label: '▲', dir: 'up', aria: 'Up' },
      { label: '', empty: true },
      { label: '◀', dir: 'left', aria: 'Left' },
      { label: '▼', dir: 'down', aria: 'Down' },
      { label: '▶', dir: 'right', aria: 'Right' }
    ];
    buttons.forEach(b => {
      if (b.empty) {
        dpad.appendChild(document.createElement('div'));
      } else {
        const btn = document.createElement('button');
        btn.className = 'dpad-btn';
        btn.textContent = b.label;
        btn.setAttribute('aria-label', b.aria);
        btn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          onDir(b.dir);
        });
        dpad.appendChild(btn);
      }
    });
    return dpad;
  }

  window.PLAYNOVA_GAMES = GAMES;
})();
