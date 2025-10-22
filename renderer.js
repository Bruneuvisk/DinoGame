// renderer.js
(() => {
  // ====== CONFIG ======
  const LEADERBOARD_URL = 'http://localhost:8080'; // <<< ajuste aqui
  const W = 800, H = 200;
  const GROUND_Y = 160;
  const GRAVITY = 0.6;
  const JUMP_VELOCITY = -11.5;
  const DUCK_HEIGHT = 24;
  const RUN_HEIGHT = 40;

  // Velocidade bem mais baixa e crescimento suave
  const START_SPEED = 3.6;    // antes 6
  const MAX_SPEED = 8.2;    // antes 13
  const ACCEL_PER_MS = 0.00022; // aceleração por ms (era ~0.0007)

  // Score sobe um pouco mais devagar
  const SCORE_RATE = 0.07;    // era 0.1

  const DAY_NIGHT_CYCLE = 800;



  // ====== DOM ======
  const canvas = document.getElementById('game');
  const c = canvas.getContext('2d');
  const scoreEl = document.getElementById('score');
  const hiEl = document.getElementById('hiscore');
  const btnPause = document.getElementById('btnPause');

  const playerNameInput = document.getElementById('playerName');
  const btnSubmit = document.getElementById('btnSubmit');
  const btnRefresh = document.getElementById('btnRefresh');
  const rankingEl = document.getElementById('ranking');

  // ====== STATE ======
  let last = 0;
  let speed = START_SPEED;
  let playing = false;
  let paused = false;
  let gameOver = false;
  let score = 0;
  let hi = parseInt(localStorage.getItem('trex_hi') || '0', 10);
  hiEl.textContent = hi.toString().padStart(5, '0');

  const dino = {
    x: 60, y: GROUND_Y - RUN_HEIGHT, vy: 0,
    w: 44, h: RUN_HEIGHT,
    onGround: true, ducking: false
  };

  const obstacles = [];
  function spawnCactus() {
    const heights = [36, 46, 52];
    const h = heights[Math.floor(Math.random() * heights.length)];
    obstacles.push({ type: 'cactus', x: W + 10, y: GROUND_Y - h, w: 26, h, passed: false });
  }
  function spawnPtero() {
    const heights = [GROUND_Y - 70, GROUND_Y - 100];
    const y = heights[Math.floor(Math.random() * heights.length)];
    obstacles.push({ type: 'ptero', x: W + 10, y, w: 46, h: 30, flap: 0, passed: false });
  }
  let spawnTimer = 0;
  function updateSpawn(dt) {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      // Intervalos base mais longos e com densidade moderada
      const baseMin = 1200;      // era ~900/speed
      const baseMax = 2000;      // era ~1400/speed
      const density = 0.85 + (speed * 0.04); // cresce de leve com a velocidade
      spawnTimer = (baseMin + Math.random() * (baseMax - baseMin)) / density;

      // Ptero aparece mais tarde e com menos chance
      const pteroReady = score > 400;
      const pteroChance = 0.25; // antes 0.35
      if (pteroReady && Math.random() < pteroChance) spawnPtero(); else spawnCactus();
    }
  }

  // ====== AUDIO (beeps) ======
  const audioCtx = (typeof AudioContext !== 'undefined') ? new AudioContext() : null;
  function beep(freq = 880, ms = 80, vol = 0.03) {
    if (!audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'square';
    o.frequency.value = freq;
    g.gain.value = vol;
    o.connect(g).connect(audioCtx.destination);
    o.start();
    setTimeout(() => { o.stop(); }, ms);
  }
  function playScoreBeep(n) { if (n % 100 === 0) beep(1200, 60, 0.02); }

  // ====== CONTROLES ======
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
      if (!playing) start(); else if (!gameOver) jump(); else restart();
    } else if (e.code === 'ArrowDown') {
      if (!gameOver) dino.ducking = true;
    } else if (e.code === 'KeyP') {
      togglePause();
    } else if (e.code === 'KeyR') {
      restart();
    }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowDown') dino.ducking = false;
  });
  btnPause.addEventListener('click', () => togglePause());

  function togglePause() {
    if (!playing || gameOver) return;
    paused = !paused;
    btnPause.textContent = paused ? '▶' : '⏸';
  }

  function start() {
    playing = true;
    paused = false;
    gameOver = false;
    speed = START_SPEED;
    score = 0;
    dino.x = 60;
    dino.y = GROUND_Y - RUN_HEIGHT;
    dino.vy = 0;
    dino.h = RUN_HEIGHT;
    dino.ducking = false;
    obstacles.length = 0;
    spawnTimer = 600;
    btnPause.textContent = '⏸';
    last = performance.now();
    requestAnimationFrame(loop);
  }
  function restart() { playing = false; start(); }
  function jump() {
    if (dino.onGround) {
      dino.vy = JUMP_VELOCITY;
      dino.onGround = false;
      beep(880, 70, 0.02);
    }
  }

  // ====== FÍSICA/LOOP ======
  function collides(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function loop(ts) {
    if (!playing) return;
    if (performance.now() - (last || ts) < 2000) {
      speed = START_SPEED;
    }
    let dt = ts - last;
    last = ts;

    if (paused) {
      draw(ts);
      requestAnimationFrame(loop);
      return;
    }

    speed += 0.0007 * dt;
    if (speed > MAX_SPEED) speed = MAX_SPEED;

    score += SCORE_RATE * dt * (1 + (speed - START_SPEED) * 0.03);
    const scoreInt = Math.floor(score);
    scoreEl.textContent = scoreInt.toString().padStart(5, '0');
    if (scoreInt > 0 && scoreInt % 100 === 0) playScoreBeep(scoreInt);

    dino.vy += GRAVITY;
    dino.y += dino.vy;
    const targetH = dino.ducking ? DUCK_HEIGHT : RUN_HEIGHT;
    dino.h += Math.sign(targetH - dino.h) * Math.min(2, Math.abs(targetH - dino.h));

    if (dino.y + dino.h >= GROUND_Y) {
      dino.y = GROUND_Y - dino.h;
      dino.vy = 0;
      dino.onGround = true;
    }

    updateSpawn(dt);
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      o.x -= speed;
      if (o.type === 'ptero') o.flap += dt * 0.01 * speed;
      if (o.x + o.w < -20) obstacles.splice(i, 1);
    }

    const dinoBox = { x: dino.x + 2, y: dino.y + 2, w: 44 - 4, h: dino.h - 4 };
    for (const o of obstacles) {
      const box = { x: o.x, y: o.y, w: o.w, h: o.h };
      if (collides(dinoBox, box)) { endGame(); break; }
    }

    draw(ts);
    requestAnimationFrame(loop);
  }

  function endGame() {
    gameOver = true;
    playing = true; // mantém render
    beep(180, 160, 0.04);
    if (Math.floor(score) > hi) {
      hi = Math.floor(score);
      localStorage.setItem('trex_hi', String(hi));
      hiEl.textContent = hi.toString().padStart(5, '0');
    }
    draw(performance.now());
  }

  // ====== CENÁRIO ======
  let groundOffset = 0;
  let sky = 0;
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerpColor(a, b, t) { return [Math.round(lerp(a[0], b[0], t)), Math.round(lerp(a[1], b[1], t)), Math.round(lerp(a[2], b[2], t))]; }

  function drawBackground() {
    groundOffset = (groundOffset + speed) % 48;
    sky = (Math.sin(score / DAY_NIGHT_CYCLE) + 1) / 2;
    const bg = lerpColor([255, 255, 255], [30, 30, 40], sky);
    c.fillStyle = `rgb(${bg[0]},${bg[1]},${bg[2]})`;
    c.fillRect(0, 0, W, H);

    // Sol/Lua
    c.save();
    c.globalAlpha = 0.3 + 0.3 * (1 - sky);
    c.fillStyle = "#f5d76e";
    c.beginPath(); c.arc(720, 40, 14, 0, Math.PI * 2); c.fill();
    c.restore();

    c.save();
    c.globalAlpha = 0.25 + 0.35 * (sky);
    c.fillStyle = "#cdd6f4";
    c.beginPath(); c.arc(90, 36, 12, 0, Math.PI * 2); c.fill();
    c.restore();

    // chão
    c.strokeStyle = '#9e9e9e'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, GROUND_Y + 1); c.lineTo(W, GROUND_Y + 1); c.stroke();
    c.strokeStyle = '#bdbdbd'; c.lineWidth = 1;
    for (let x = -groundOffset; x < W; x += 24) {
      c.beginPath(); c.moveTo(x, GROUND_Y + 3); c.lineTo(x + 12, GROUND_Y + 3); c.stroke();
    }
  }

  function draw(ts) {
    drawBackground();

    // Obstáculos (sprites)
    for (const o of obstacles) {
      if (o.type === 'cactus') {
        window.PixelSprites.drawCactus(c, o.x, o.y, o.h);
      } else {
        window.PixelSprites.drawPtero(c, o.x, o.y, o.flap);
      }
    }

    // Dino (sprites)
    window.PixelSprites.drawDino(c, dino.x, dino.y, {
      onGround: dino.onGround,
      ducking: dino.ducking,
      time: ts
    });

    if (gameOver) {
      c.save();
      c.fillStyle = 'rgba(0,0,0,.75)';
      c.fillRect(W / 2 - 130, H / 2 - 40, 260, 80);
      c.fillStyle = '#fff';
      c.font = 'bold 18px system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText('GAME OVER', W / 2, H / 2 - 8);
      c.font = '14px system-ui, sans-serif';
      c.fillText('Pressione ESPAÇO ou ↑ para reiniciar', W / 2, H / 2 + 16);
      c.restore();
    }
  }

  // ====== LEADERBOARD (online) ======
  async function fetchJSON(url, opts) {
    try {
      const r = await fetch(url, opts);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (err) {
      console.warn('Falha no fetch:', err);
      return null;
    }
  }

  async function loadLeaderboard() {
    const data = await fetchJSON(`${LEADERBOARD_URL}/scores`);
    rankingEl.innerHTML = '';
    if (!data || !Array.isArray(data)) {
      rankingEl.innerHTML = '<li>Não foi possível carregar.</li>';
      return;
    }
    data.slice(0, 10).forEach((row, i) => {
      const li = document.createElement('li');
      li.textContent = `${i + 1}. ${row.name} — ${row.score}`;
      rankingEl.appendChild(li);
    });
  }

  async function submitScore(name, score) {
    if (!name || !name.trim()) return;
    await fetchJSON(`${LEADERBOARD_URL}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.trim(), score: Math.floor(score) })
    });
    await loadLeaderboard();
  }

  btnRefresh.addEventListener('click', loadLeaderboard);
  btnSubmit.addEventListener('click', () => submitScore(playerNameInput.value, hi));

  // Render inicial
  draw(performance.now());
  loadLeaderboard();
})();