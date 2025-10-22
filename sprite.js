// sprite.js
(function () {
  // Gera um canvas a partir de uma matriz de pixels (0=transparente, 1=cor1, 2=cor2...)
  function makeSprite(pixelMap, palette, scale = 2) {
    const h = pixelMap.length;
    const w = pixelMap[0].length;
    const cvs = document.createElement('canvas');
    cvs.width = w * scale;
    cvs.height = h * scale;
    const ctx = cvs.getContext('2d');
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = pixelMap[y][x];
        if (!idx) continue;
        ctx.fillStyle = palette[idx] || '#000';
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    return cvs;
  }

  // --- Paletas ---
  const pal = {
    dino: { 1: '#2b2b2b', 2: '#ffffff', 3: '#111111' },
    cactus: { 1: '#215c2a', 2: '#2e7d32' },
    ptero: { 1: '#3b3b3b', 2: '#4b4b4b' }
  };

  // --- Dino (duas frames correndo + agachado) ---
  const dinoRun1 = [
    // 22x20 aprox
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,1,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0], // olho branco
    [0,0,0,0,1,1,3,3,3,0,0,0,0,0,0,0,0,0,0,0,0,0], // pupila
    [0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0], // “barriga”
    [0,0,1,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,0,0,0,0,1,1,1,0,0,1,1,0,0,0,0,0], // perna 1
    [0,0,1,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0],
    [0,0,1,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0,1,1,0,0], // perna 2 (atrás)
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
  ];

  const dinoRun2 = dinoRun1.map((row, y) => row.map((v, x) => {
    // “animação”: alterna posição das pernas
    if (y === 16 && x >= 15 && x <= 16) return 0;
    if (y === 19 && x >= 18 && x <= 19) return 0;
    if (y === 16 && x >= 18 && x <= 19) return 1; // perna deslocada
    if (y === 19 && x >= 15 && x <= 16) return 1;
    return v;
  }));

  // Dino agachado (mais “longo” e baixo)
  const dinoDuck = dinoRun1.map((row, y) =>
    (y < 6 ? row.map(() => 0) : row) // corta cabeça/pescoço para ficar baixinho
  );

  // Cactos simples (3 tamanhos)
  const cactusS = [
    [0,0,1,1,1,0],
    [0,1,1,1,1,1],
    [0,1,1,1,1,1],
    [1,1,1,1,1,1],
    [0,0,1,1,1,0],
    [0,0,1,1,1,0],
    [0,0,1,1,1,0],
    [0,0,1,1,1,0]
  ];

  function scaleMap(base, mulY) {
    // estica verticalmente p/ cactos médios/grandes
    const out = [];
    for (let y = 0; y < base.length; y++) {
      for (let k = 0; k < mulY; k++) out.push([...base[y]]);
    }
    return out;
  }
  const cactusM = scaleMap(cactusS, 1.5);
  const cactusL = scaleMap(cactusS, 2);

  // Pterodáctilo
  const ptero = [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],
    [0,1,1,1,1,2,2,1,1,1,1,1,0,0,0,0,0,0,0,0],
    [1,1,2,2,2,2,2,2,2,2,1,1,1,0,0,0,0,0,0,0],
    [0,0,0,0,1,2,2,1,0,0,0,0,1,1,0,0,0,0,0,0],
    [0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0],
  ];

  // Instância dos sprites (canvas offscreen)
  const SCALE = 2; // escala dos “pixels”
  const SPRITES = {
    dinoRun1: makeSprite(dinoRun1, pal.dino, SCALE),
    dinoRun2: makeSprite(dinoRun2, pal.dino, SCALE),
    dinoDuck: makeSprite(dinoDuck, pal.dino, SCALE),
    cactusS: makeSprite(cactusS, pal.cactus, SCALE),
    cactusM: makeSprite(cactusM, pal.cactus, SCALE),
    cactusL: makeSprite(cactusL, pal.cactus, SCALE),
    ptero: makeSprite(ptero, pal.ptero, SCALE),
  };

  // API pública
  window.PixelSprites = {
    drawDino(ctx, x, y, state) {
      // state: {onGround:boolean, ducking:boolean, time:number}
      const frame = ((Math.floor(state.time / 70) % 2) === 0) ? SPRITES.dinoRun1 : SPRITES.dinoRun2;
      const img = state.ducking ? SPRITES.dinoDuck : frame;
      ctx.drawImage(img, Math.round(x), Math.round(y));
    },
    drawCactus(ctx, x, y, h) {
      const choose = h > 48 ? SPRITES.cactusL : (h > 38 ? SPRITES.cactusM : SPRITES.cactusS);
      const oy = choose.height; // base na “raiz”
      ctx.drawImage(choose, Math.round(x), Math.round(y + (h - oy)));
    },
    drawPtero(ctx, x, y, flap) {
      // leve rotação vertical das asas via deslocamento
      ctx.drawImage(SPRITES.ptero, Math.round(x), Math.round(y));
    }
  };
})();
