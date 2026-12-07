/**
 * ============================================================================
 * A GRANDE FAMÍLIA RUN — CHRISTMAS UPDATE (MODULAR ENGINE v3)
 * ============================================================================
 * Base limpa e de alto contraste para os obstáculos + ambientação natalina:
 * - Céu noturno azul-escuro/roxo com aurora suave, lua de inverno e estrelas
 * - Montanhas nevadas, skyline distante discreto e colinas com pinheiros natalinos
 * - Postes com festão verde, laço vermelho e luzes piscando no alto
 * - Pista limpa com meio-fio natalino (leitura 100% clara dos obstáculos)
 * - Bandidos com gorro e barba de Papai Noel, pássaros de gorro, carros com neve
 * - Habilidades temáticas (escudo cristalino de Natal) + partículas de clique
 */
(function (global) {
  'use strict';

  const XMAS_RESULT_MESSAGES = [
    '🎄 FELIZ NATAL, TROPA!',
    '❄️ MAIS UMA CORRIDA CONCLUÍDA!',
    '⭐ VOCÊ ESTÁ NA LISTA DOS MELHORES!',
    '🎅 O ESPÍRITO NATALINO ESTÁ NA PISTA!'
  ];

  const NOTE_FREQ = {
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00,
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00
  };

  const XMAS_MELODY = [
    ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'G3'],
    ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'G3'],
    ['E5', 1, 'C3'], ['G5', 1, null], ['C5', 1.5, 'G3'], ['D5', 0.5, null],
    ['E5', 4, 'C3'],
    ['F5', 1, 'F3'], ['F5', 1, null], ['F5', 1.5, 'F3'], ['F5', 0.5, null],
    ['F5', 1, 'C3'], ['E5', 1, null], ['E5', 1, 'C3'], ['E5', 0.5, null], ['E5', 0.5, null],
    ['E5', 1, 'G3'], ['D5', 1, null], ['D5', 1, 'G3'], ['E5', 1, null],
    ['D5', 2, 'G3'], ['G5', 2, 'G3'],
    ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'G3'],
    ['E5', 1, 'C3'], ['E5', 1, null], ['E5', 2, 'G3'],
    ['E5', 1, 'C3'], ['G5', 1, null], ['C5', 1.5, 'G3'], ['D5', 0.5, null],
    ['E5', 4, 'C3'],
    ['F5', 1, 'F3'], ['F5', 1, null], ['F5', 1.5, 'F3'], ['F5', 0.5, null],
    ['F5', 1, 'C3'], ['E5', 1, null], ['E5', 1, 'C3'], ['E5', 0.5, null], ['E5', 0.5, null],
    ['G5', 1, 'G3'], ['G5', 1, null], ['F5', 1, 'G3'], ['D5', 1, null],
    ['C5', 4, 'C3']
  ];

  class SnowSystem {
    constructor(width = 960, height = 320) {
      this.width = width;
      this.height = height;
      this.flakes = [];
      this.windTime = 0;
      this.currentWind = -0.3;
      this.maxFlakes = this.computeFlakeCount();
      this.initFlakes();
    }

    computeFlakeCount() {
      const isMobile = typeof window !== 'undefined' && window.innerWidth <= 768;
      const lowCores = typeof navigator !== 'undefined' && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;
      return (isMobile || lowCores) ? 42 : 96;
    }

    initFlakes() {
      this.flakes = [];
      for (let i = 0; i < this.maxFlakes; i++) {
        this.flakes.push(this.createFlake(true, i));
      }
    }

    createFlake(randomY = false, index = 0) {
      const roll = Math.random();
      const depth = roll < 0.45 ? 0 : (roll < 0.82 ? 1 : 2);
      const size = depth === 0 ? 1.5 : (depth === 1 ? 2.5 : 3.5);
      const speedBase = depth === 0 ? 0.38 : (depth === 1 ? 0.78 : 1.32);

      return {
        x: Math.random() * this.width,
        y: randomY ? Math.random() * this.height : -8,
        depth,
        size,
        vy: speedBase + Math.random() * (depth === 2 ? 0.65 : 0.4),
        vx: -0.15 + (Math.random() - 0.5) * 0.35,
        phase: Math.random() * Math.PI * 2 + index * 0.2,
        freq: 0.015 + Math.random() * 0.025,
        rot: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        alpha: depth === 0 ? (0.32 + Math.random() * 0.25) : (depth === 1 ? (0.55 + Math.random() * 0.28) : (0.75 + Math.random() * 0.22)),
        isCrystal: depth === 2 && Math.random() > 0.45
      };
    }

    resize() {
      const target = this.computeFlakeCount();
      if (target !== this.maxFlakes) {
        this.maxFlakes = target;
        this.initFlakes();
      }
    }

    update(dt = 1) {
      this.windTime += 0.008 * dt;
      const gust = Math.max(0, Math.sin(this.windTime * 0.9) - 0.35) * 2.0;
      const targetWind = -0.32 - gust + Math.sin(this.windTime * 0.4) * 0.22;
      this.currentWind += (targetWind - this.currentWind) * 0.03 * dt;

      for (let i = 0; i < this.flakes.length; i++) {
        const f = this.flakes[i];
        f.phase += f.freq * dt;
        f.rot += f.rotSpeed * dt;
        const depthFactor = f.depth === 0 ? 0.5 : (f.depth === 1 ? 0.95 : 1.35);

        f.y += f.vy * dt;
        f.x += (f.vx + this.currentWind * depthFactor + Math.sin(f.phase) * 0.4) * dt;

        if (f.y > this.height + 6) {
          this.flakes[i] = this.createFlake(false, i);
        } else if (f.x < -8) {
          f.x = this.width + 6;
        } else if (f.x > this.width + 8) {
          f.x = -6;
        }
      }
    }

    drawLayer(ctx, minDepth, maxDepth) {
      ctx.save();
      for (let i = 0; i < this.flakes.length; i++) {
        const f = this.flakes[i];
        if (f.depth < minDepth || f.depth > maxDepth) continue;
        const px = Math.round(f.x);
        const py = Math.round(f.y);

        ctx.fillStyle = `rgba(248, 250, 252, ${f.alpha.toFixed(2)})`;
        if (f.isCrystal) {
          const diag = Math.abs(Math.sin(f.rot)) > 0.5;
          if (diag) {
            ctx.fillRect(px - 1, py - 1, 1, 1);
            ctx.fillRect(px + 1, py - 1, 1, 1);
            ctx.fillRect(px, py, 1, 1);
            ctx.fillRect(px - 1, py + 1, 1, 1);
            ctx.fillRect(px + 1, py + 1, 1, 1);
          } else {
            ctx.fillRect(px - 1, py, 3, 1);
            ctx.fillRect(px, py - 1, 1, 3);
          }
        } else {
          const s = Math.round(f.size);
          ctx.fillRect(px, py, s, s);
        }
      }
      ctx.restore();
    }
  }

  class ChristmasAudio {
    constructor() {
      this.isPlaying = false;
      this.stepIndex = 0;
      this.timerId = null;
      this.audioRef = null;
      this.stepMs = 190;
    }

    attach(audioManager) {
      this.audioRef = audioManager;
    }

    startMusic() {
      if (!this.audioRef || !this.audioRef.enabled || this.audioRef.isMuted) return;
      this.audioRef.init();
      if (!this.audioRef.ctx || this.isPlaying) return;

      this.isPlaying = true;
      this.scheduleNextNote();
    }

    stopMusic() {
      this.isPlaying = false;
      if (this.timerId) {
        clearTimeout(this.timerId);
        this.timerId = null;
      }
    }

    scheduleNextNote() {
      if (!this.isPlaying || !this.audioRef || !this.audioRef.enabled || this.audioRef.isMuted) {
        this.stopMusic();
        return;
      }

      const [noteName, beats, bassName] = XMAS_MELODY[this.stepIndex];
      const durSec = (beats * this.stepMs) / 1000;

      if (this.audioRef.ctx && this.audioRef.ctx.state === 'running' && this.audioRef.masterGain) {
        const now = this.audioRef.ctx.currentTime;
        const freq = NOTE_FREQ[noteName];
        if (freq) {
          const osc = this.audioRef.ctx.createOscillator();
          const gain = this.audioRef.ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.042, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 0.9);
          osc.connect(gain);
          gain.connect(this.audioRef.masterGain);
          osc.start(now);
          osc.stop(now + durSec * 0.92);
        }

        if (bassName && NOTE_FREQ[bassName]) {
          const bOsc = this.audioRef.ctx.createOscillator();
          const bGain = this.audioRef.ctx.createGain();
          bOsc.type = 'triangle';
          bOsc.frequency.setValueAtTime(NOTE_FREQ[bassName], now);
          bGain.gain.setValueAtTime(0.05, now);
          bGain.gain.exponentialRampToValueAtTime(0.001, now + durSec * 0.95);
          bOsc.connect(bGain);
          bGain.connect(this.audioRef.masterGain);
          bOsc.start(now);
          bOsc.stop(now + durSec * 0.96);
        }
      }

      this.stepIndex = (this.stepIndex + 1) % XMAS_MELODY.length;
      this.timerId = setTimeout(() => this.scheduleNextNote(), beats * this.stepMs);
    }

    playMenuBell() {
      if (!this.audioRef || !this.audioRef.enabled || this.audioRef.isMuted) return;
      this.audioRef.init();
      const ctx = this.audioRef.ctx;
      if (!ctx || !this.audioRef.masterGain) return;
      const now = ctx.currentTime;

      [1046.5, 1318.5].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.05);
        g.gain.setValueAtTime(0.08, now + idx * 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.16);
        osc.connect(g);
        g.connect(this.audioRef.masterGain);
        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.18);
      });
    }

    playResultChime() {
      if (!this.audioRef || !this.audioRef.enabled || this.audioRef.isMuted) return;
      this.audioRef.init();
      const ctx = this.audioRef.ctx;
      if (!ctx || !this.audioRef.masterGain) return;
      const now = ctx.currentTime;

      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        const t = now + idx * 0.075;
        osc.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0.09, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(g);
        g.connect(this.audioRef.masterGain);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }
  }

  const ChristmasTheme = {
    enabled: true,
    snow: new SnowSystem(960, 320),
    music: new ChristmasAudio(),
    sleighX: -140,
    sleighTimer: 0,
    isGameOverScreen: false,

    initUI() {
      if (!this.enabled || typeof document === 'undefined') return;
      document.body.classList.add('christmas-theme');

      // 1. Gorro de Papai Noel na coroa do logotipo
      const crown = document.querySelector('.pixel-crown-icon');
      if (crown && !crown.querySelector('.xmas-logo-santa-hat')) {
        const hat = document.createElement('div');
        hat.className = 'xmas-logo-santa-hat';
        hat.setAttribute('aria-hidden', 'true');
        hat.innerHTML = `
          <svg viewBox="0 0 20 14" width="20" height="14">
            <path d="M3 10 L10 2 L16 10 Z" fill="#dc2626"/>
            <path d="M10 2 L16 6 L13 7 Z" fill="#991b1b"/>
            <rect x="2" y="9" width="15" height="3.5" rx="1.5" fill="#f8fafc"/>
            <circle cx="16.5" cy="5.5" r="2.2" fill="#f8fafc"/>
          </svg>`;
        crown.appendChild(hat);
      }

      // 2. Badge "EDIÇÃO NATALINA" no título
      const brandBox = document.querySelector('.brand-title-box');
      if (brandBox && !brandBox.querySelector('.xmas-edition-pill')) {
        const pill = document.createElement('span');
        pill.className = 'xmas-edition-pill';
        pill.textContent = '🎄 EDIÇÃO NATALINA';
        brandBox.appendChild(pill);
      }

      // 3. Fio de luzes natalinas na borda do cabeçalho
      const topbar = document.getElementById('gameTopbar');
      if (topbar && !topbar.querySelector('.xmas-lights-strip')) {
        const strip = document.createElement('div');
        strip.className = 'xmas-lights-strip';
        strip.setAttribute('aria-hidden', 'true');
        const colors = ['red', 'green', 'gold', 'ice'];
        const bulbCount = window.innerWidth <= 768 ? 14 : 24;
        for (let i = 0; i < bulbCount; i++) {
          const bulb = document.createElement('span');
          bulb.className = `xmas-bulb ${colors[i % colors.length]}`;
          strip.appendChild(bulb);
        }
        topbar.appendChild(strip);
      }

      // 4. Banner natalino na tela de resultado
      const overlayBox = document.querySelector('.overlay-box');
      const heading = document.getElementById('overlayHeading');
      if (overlayBox && heading && !document.getElementById('xmasResultBanner')) {
        const banner = document.createElement('div');
        banner.id = 'xmasResultBanner';
        banner.className = 'xmas-result-banner';
        heading.insertAdjacentElement('afterend', banner);
      }

      // 5. Ícone de gorro/floco ao lado do nick do jogador no cabeçalho
      const nickLabel = document.getElementById('headerPlayerNick');
      if (nickLabel && !nickLabel.dataset.xmasDecorated) {
        nickLabel.dataset.xmasDecorated = '1';
        const iconSpan = document.createElement('span');
        iconSpan.textContent = '🎅 ';
        iconSpan.style.fontSize = '10px';
        nickLabel.parentElement.insertBefore(iconSpan, nickLabel);
      }

      // 6. Partículas de neve/estrela ao clicar em botões de controle e menu
      if (!document.body.dataset.xmasClickBound) {
        document.body.dataset.xmasClickBound = '1';
        document.addEventListener('pointerdown', (e) => {
          if (!this.enabled) return;
          const btn = e.target.closest('.touch-ctrl-btn, .btn-arcade, .topbar-btn');
          if (!btn) return;
          this.spawnClickSparkles(e.clientX, e.clientY);
        }, { passive: true });
      }

      window.addEventListener('resize', () => {
        this.snow.resize();
      });
    },

    spawnClickSparkles(cx, cy) {
      const colors = ['#ffd600', '#f8fafc', '#38bdf8', '#ff2a4b'];
      for (let i = 0; i < 5; i++) {
        const el = document.createElement('span');
        el.className = 'xmas-click-sparkle';
        const angle = (Math.PI * 2 * i) / 5 + (Math.random() * 0.5);
        const dist = 14 + Math.random() * 14;
        el.style.left = `${cx - 2}px`;
        el.style.top = `${cy - 2}px`;
        el.style.background = colors[i % colors.length];
        el.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
        el.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist - 6)}px`);
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 430);
      }
    },

    onGameStart() {
      if (!this.enabled) return;
      this.isGameOverScreen = false;
      const overlayBox = document.querySelector('.overlay-box');
      if (overlayBox) overlayBox.classList.remove('xmas-gameover-frame');
      const banner = document.getElementById('xmasResultBanner');
      if (banner) banner.classList.remove('visible');
      this.music.playMenuBell();
      this.music.startMusic();
    },

    onGameOver() {
      if (!this.enabled) return;
      this.isGameOverScreen = true;
      const overlayBox = document.querySelector('.overlay-box');
      if (overlayBox) overlayBox.classList.add('xmas-gameover-frame');
      const banner = document.getElementById('xmasResultBanner');
      if (banner) {
        const msg = XMAS_RESULT_MESSAGES[Math.floor(Math.random() * XMAS_RESULT_MESSAGES.length)];
        banner.textContent = msg;
        banner.classList.add('visible');
      }
      this.music.playResultChime();
    },

    onMuteChanged(isMuted) {
      if (isMuted) {
        this.music.stopMusic();
      } else if (this.enabled) {
        this.music.startMusic();
      }
    },

    // Cenário da tela de Fim da Corrida no preview do personagem (árvore + presentes)
    drawResultSceneBackdrop(ctx) {
      if (!this.enabled || !this.isGameOverScreen) return;
      ctx.save();
      // Mini árvore de Natal à esquerda
      ctx.fillStyle = '#451a03';
      ctx.fillRect(6, 48, 4, 8);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(1, 40, 14, 8);
      ctx.fillRect(3, 33, 10, 7);
      ctx.fillRect(5, 27, 6, 6);
      ctx.fillStyle = '#ffd600';
      ctx.fillRect(7, 24, 2, 3);
      ctx.fillStyle = '#ff2a4b';
      ctx.fillRect(5, 36, 2, 2);
      ctx.fillRect(10, 43, 2, 2);

      // Presentes à direita
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(48, 46, 10, 10);
      ctx.fillStyle = '#ffd600';
      ctx.fillRect(52, 46, 2, 10);
      ctx.fillRect(48, 50, 10, 2);
      ctx.restore();
    },

    // Pinheiro discreto nas colinas (não compete com os obstáculos na pista)
    drawHillPineTree(ctx, x, y, scale, frameCount, seed) {
      const s = scale;
      ctx.fillStyle = '#2d1c10';
      ctx.fillRect(Math.round(x + 5 * s), Math.round(y + 20 * s), Math.round(4 * s), Math.round(8 * s));
      ctx.fillStyle = '#0f2d24';
      ctx.fillRect(Math.round(x), Math.round(y + 14 * s), Math.round(14 * s), Math.round(7 * s));
      ctx.fillRect(Math.round(x + 2 * s), Math.round(y + 7 * s), Math.round(10 * s), Math.round(8 * s));
      ctx.fillRect(Math.round(x + 4 * s), Math.round(y), Math.round(6 * s), Math.round(8 * s));

      // Neve sutil nas pontas
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(Math.round(x + 4 * s), Math.round(y), Math.round(6 * s), 2);
      ctx.fillRect(Math.round(x + 2 * s), Math.round(y + 7 * s), Math.round(10 * s), 2);

      // Luzinhas pequenas e sutis
      const tick = Math.floor((frameCount + seed * 9) / 18) % 3;
      ctx.fillStyle = tick === 0 ? '#ef4444' : (tick === 1 ? '#ffd600' : '#38bdf8');
      ctx.fillRect(Math.round(x + 5 * s), Math.round(y + 4 * s), 2, 2);
      ctx.fillStyle = tick === 1 ? '#ef4444' : '#22c55e';
      ctx.fillRect(Math.round(x + 8 * s), Math.round(y + 12 * s), 2, 2);
      ctx.fillStyle = '#ffd600';
      ctx.fillRect(Math.round(x + 6 * s), Math.round(y - 3 * s), 2, 2);
    },

    // Trenó do Papai Noel cruzando o céu distante
    drawSantaSleigh(ctx, frameCount, dt) {
      this.sleighTimer += dt;
      if (this.sleighX > 1060) {
        this.sleighX = -150;
        this.sleighTimer = 0;
      }
      if (this.sleighTimer > 220 || this.sleighX > -130) {
        this.sleighX += 1.35 * dt;
        const sx = Math.round(this.sleighX);
        const sy = Math.round(36 + Math.sin(frameCount * 0.06) * 4);

        ctx.save();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(sx, sy + 4, 18, 6);
        ctx.fillStyle = '#ffd600';
        ctx.fillRect(sx - 2, sy + 10, 22, 2);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx + 6, sy - 2, 6, 6);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(sx + 9, sy - 4, 3, 2);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(sx + 26, sy + 2, 8, 5);
        ctx.fillRect(sx + 32, sy - 1, 4, 4);
        ctx.fillStyle = '#ff2a4b';
        ctx.fillRect(sx + 36, sy, 2, 2);
        ctx.fillStyle = 'rgba(255, 214, 0, 0.7)';
        ctx.fillRect(sx - 8, sy + 6, 2, 2);
        ctx.fillRect(sx - 15, sy + 4, 2, 2);
        ctx.fillRect(sx - 22, sy + 7, 2, 2);
        ctx.restore();
      }
    },

    /**
     * Base limpa e legível de Natal (céu noturno, aurora, lua, montanhas nevadas,
     * skyline discreto, colinas nevadas com pinheiros, postes com festão/luzes, pista limpa).
     */
    drawChristmasWorld(ctx, state) {
      if (!this.enabled) return false;
      const {
        GROUND_Y,
        stars,
        clouds,
        CITY_SKYLINE,
        bgScrollMountains,
        bgScrollSkyline,
        bgScrollHills,
        bgScrollPoles,
        bgScrollCurb,
        bgScrollRoad,
        bgScrollPebbles,
        frameCount
      } = state;

      // 1. Céu Noturno Azul-Escuro / Roxo + Aurora Boreal sutil
      const skyGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
      skyGrad.addColorStop(0, '#050616');
      skyGrad.addColorStop(0.55, '#120f34');
      skyGrad.addColorStop(1, '#23164a');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, 960, GROUND_Y);

      const auroraGrad = ctx.createLinearGradient(0, 28, 0, 125);
      auroraGrad.addColorStop(0, 'rgba(34, 197, 94, 0.0)');
      auroraGrad.addColorStop(0.5, 'rgba(34, 197, 94, 0.08)');
      auroraGrad.addColorStop(1, 'rgba(168, 85, 247, 0.0)');
      ctx.fillStyle = auroraGrad;
      ctx.fillRect(0, 28, 960, 97);

      // 2. Estrelas cintilantes
      stars.forEach(st => {
        const twinkle = (Math.sin(frameCount * 0.12 + st.twinkle) + 1) * 0.5;
        const curA = 0.35 + twinkle * 0.65;
        ctx.fillStyle = `rgba(255, 255, 255, ${curA.toFixed(2)})`;
        ctx.fillRect(Math.round(st.x), Math.round(st.y), st.size, st.size);
        if (st.size > 1 && twinkle > 0.8) {
          ctx.fillStyle = `rgba(186, 230, 253, ${(curA * 0.5).toFixed(2)})`;
          ctx.fillRect(Math.round(st.x - 1), Math.round(st.y), 3, 1);
          ctx.fillRect(Math.round(st.x), Math.round(st.y - 1), 1, 3);
        }
      });

      // 3. Lua de Inverno
      const mx = 805, my = 40;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.12)';
      ctx.fillRect(mx - 8, my - 8, 50, 50);
      ctx.fillStyle = '#f1f5f9';
      ctx.fillRect(mx, my, 34, 34);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(mx + 3, my + 3, 28, 28);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(mx + 7, my + 8, 5, 4);
      ctx.fillRect(mx + 19, my + 14, 6, 5);
      ctx.fillRect(mx + 10, my + 22, 4, 4);

      // Trenó no céu
      this.drawSantaSleigh(ctx, frameCount, 1);

      // 4. Montanhas Nevadas (bgScrollMountains % 960)
      for (let peakBase = -160; peakBase < 1120; peakBase += 160) {
        const peakX = peakBase - bgScrollMountains;
        const peakY = GROUND_Y - 96;
        ctx.fillStyle = '#181336';
        ctx.beginPath();
        ctx.moveTo(peakX - 92, GROUND_Y);
        ctx.lineTo(peakX, peakY);
        ctx.lineTo(peakX + 92, GROUND_Y);
        ctx.fill();

        ctx.fillStyle = '#100c26';
        ctx.beginPath();
        ctx.moveTo(peakX, peakY);
        ctx.lineTo(peakX + 92, GROUND_Y);
        ctx.lineTo(peakX, GROUND_Y);
        ctx.fill();

        ctx.fillStyle = '#dbeafe';
        ctx.beginPath();
        ctx.moveTo(peakX - 24, peakY + 26);
        ctx.lineTo(peakX, peakY);
        ctx.lineTo(peakX + 24, peakY + 26);
        ctx.lineTo(peakX + 10, peakY + 31);
        ctx.lineTo(peakX - 8, peakY + 29);
        ctx.fill();
      }

      // 5. Skyline Distante Discreto (baixo contraste para não confundir obstáculos!)
      ctx.save();
      ctx.globalAlpha = 0.65;
      for (let repeat = 0; repeat < 2; repeat++) {
        let curX = repeat * 960 - bgScrollSkyline;
        let idx = 0;
        while (curX < 1020 && idx < 40) {
          const bld = CITY_SKYLINE[idx % CITY_SKYLINE.length];
          const bx = Math.round(curX);
          const by = GROUND_Y - bld.h;
          if (bx + bld.w > -40 && bx < 1000) {
            ctx.fillStyle = '#110d26';
            ctx.fillRect(bx, by, bld.w, bld.h);
            ctx.fillStyle = 'rgba(224, 242, 254, 0.45)';
            ctx.fillRect(bx, by, bld.w, 2);
            const winCols = Math.floor(bld.w / 9);
            const winRows = Math.floor(bld.h / 14);
            for (let r = 1; r < winRows; r++) {
              for (let c = 1; c < winCols; c++) {
                const seed = idx * 17 + r * 7 + c * 3;
                if (seed % 4 === 0) {
                  ctx.fillStyle = 'rgba(253, 224, 71, 0.55)';
                  ctx.fillRect(bx + c * 8 + 1, by + r * 12 + 3, 3, 4);
                }
              }
            }
          }
          curX += bld.w + 6;
          idx++;
        }
      }
      ctx.restore();

      // 6. Nuvens Noturnas
      clouds.forEach(c => {
        const s = c.scale;
        ctx.fillStyle = '#1a1336';
        ctx.fillRect(c.x, c.y + 10 * s, 54 * s, 10 * s);
        ctx.fillStyle = '#291f52';
        ctx.fillRect(c.x + 4 * s, c.y + 4 * s, 46 * s, 12 * s);
        ctx.fillStyle = '#3b2e73';
        ctx.fillRect(c.x + 14 * s, c.y - 4 * s, 20 * s, 6 * s);
      });

      // 7. Colinas Nevadas e Pinheiros Natalinos Discretos (bgScrollHills % 960)
      for (let x = -240; x < 1200; x += 240) {
        const hx = Math.round(x - bgScrollHills);
        ctx.fillStyle = '#171333';
        ctx.beginPath();
        ctx.moveTo(hx - 80, GROUND_Y);
        ctx.quadraticCurveTo(hx + 40, GROUND_Y - 54, hx + 160, GROUND_Y);
        ctx.fill();

        ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(hx - 80, GROUND_Y);
        ctx.quadraticCurveTo(hx + 40, GROUND_Y - 54, hx + 160, GROUND_Y);
        ctx.stroke();

        this.drawHillPineTree(ctx, hx + 20, GROUND_Y - 52, 1.0, frameCount, x);
        this.drawHillPineTree(ctx, hx + 58, GROUND_Y - 46, 0.85, frameCount, x + 5);
      }

      // 8. Postes com Festão Verde, Laço Vermelho e Luzes nos Fios (bgScrollPoles % 320)
      const poleSpacing = 320;
      const bulbColors = ['#ff2a4b', '#22c55e', '#ffd600', '#38bdf8'];
      for (let px = -bgScrollPoles; px < 960 + poleSpacing; px += poleSpacing) {
        const rpx = Math.round(px);
        const poleY = GROUND_Y - 110;
        ctx.fillStyle = '#181130';
        ctx.fillRect(rpx, poleY, 6, 110);
        ctx.fillRect(rpx - 16, poleY + 12, 38, 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(rpx - 14, poleY + 8, 3, 4);
        ctx.fillRect(rpx + 18, poleY + 8, 3, 4);

        // Festão verde + laço vermelho no alto do poste
        ctx.fillStyle = '#15803d';
        ctx.fillRect(rpx - 2, poleY + 20, 10, 8);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(rpx + 1, poleY + 23, 4, 3);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(rpx - 14, poleY + 10);
        ctx.quadraticCurveTo(rpx + poleSpacing / 2 - 14, poleY + 36, rpx + poleSpacing - 14, poleY + 10);
        ctx.stroke();

        for (let i = 1; i <= 7; i++) {
          const t = i / 8;
          const bx = (rpx - 14) + t * poleSpacing;
          const sag = 4 * t * (1 - t) * 26;
          const by = poleY + 10 + sag;
          const colorIdx = (i + Math.floor(frameCount / 16)) % bulbColors.length;
          ctx.fillStyle = bulbColors[colorIdx];
          ctx.fillRect(Math.round(bx), Math.round(by), 3, 4);
        }
      }

      // 9. PISTA LIMPA DE ALTO CONTRASTE (Asfalto escuro + Meio-fio Natalino + Faixa Dourada)
      const curbH = 5;
      const curbSegW = 24;
      for (let cx = -bgScrollCurb - curbSegW * 2; cx < 960 + curbSegW * 2; cx += curbSegW * 2) {
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(Math.round(cx), GROUND_Y - 1, curbSegW, curbH);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(Math.round(cx + curbSegW), GROUND_Y - 1, curbSegW, curbH);
      }

      const roadGrad = ctx.createLinearGradient(0, GROUND_Y + curbH, 0, 320);
      roadGrad.addColorStop(0, '#130f24');
      roadGrad.addColorStop(1, '#080612');
      ctx.fillStyle = roadGrad;
      ctx.fillRect(0, GROUND_Y + curbH, 960, 320 - (GROUND_Y + curbH));

      const dashW = 40;
      const dashGap = 32;
      const dashCycle = dashW + dashGap;
      const lineY = GROUND_Y + 18;
      for (let lx = -bgScrollRoad - dashCycle; lx < 960 + dashCycle; lx += dashCycle) {
        ctx.fillStyle = '#ffd600';
        ctx.fillRect(Math.round(lx), lineY, dashW, 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(lx), lineY + 1, dashW, 2);
      }

      for (let i = 0; i < 24; i++) {
        const gShift = ((i * 42 - bgScrollPebbles) % 960 + 960) % 960;
        const gy = GROUND_Y + 10 + ((i * 9) % 38);
        ctx.fillStyle = i % 4 === 0 ? 'rgba(224, 242, 254, 0.28)' : '#332a4e';
        ctx.fillRect(Math.round(gShift), gy, (i % 2) + 2, 2);
      }

      return true;
    },

    drawEnvironmentOverlay() {},

    // Gorro de Papai Noel + cachecol nos personagens
    drawCharacterGear(ctx, friend, x, y, isDucking, frameNum) {
      if (!this.enabled) return;

      ctx.save();
      if (isDucking) {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x - 1, y - 7, 15, 5);
        ctx.fillRect(x + 1, y - 10, 9, 3);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x - 2, y - 2, 18, 3);
        const pomBob = Math.round(Math.sin(frameNum * 0.2) * 1);
        ctx.fillRect(x - 4, y - 9 + pomBob, 4, 4);
      } else {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 6, y - 6, 18, 6);
        ctx.fillRect(x + 8, y - 10, 11, 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(x + 5, y - 1, 21, 3);
        const pomBob = Math.round(Math.sin(frameNum * 0.2) * 1);
        ctx.fillRect(x + 3, y - 9 + pomBob, 4, 4);

        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 6, y + 13, 20, 3);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(x + 9, y + 13, 4, 3);
        ctx.fillRect(x + 17, y + 13, 4, 3);
        const scarfWave = Math.round(Math.sin(frameNum * 0.25) * 1.5);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 2, y + 15 + scarfWave, 5, 4);
        ctx.fillStyle = '#ffd600';
        ctx.fillRect(x + 2, y + 18 + scarfWave, 4, 1);
      }
      ctx.restore();
    },

    // Efeitos visuais natalinos nas habilidades (Escudo bola de Natal / cristais de gelo)
    drawSkillOverlay(ctx, x, bodyY, frameNum, skillState) {
      if (!this.enabled || !skillState) return;
      ctx.save();
      if (skillState.di5ShieldActive) {
        const cx = x + 14;
        const cy = bodyY + 18;
        const r = 25 + Math.sin(frameNum * 0.18) * 1.5;
        // Bola de Natal translúcida + brilho dourado
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(224, 242, 254, 0.12)';
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();

        // Argola dourada no topo da bola de Natal
        ctx.fillStyle = '#ffd600';
        ctx.fillRect(Math.round(cx - 4), Math.round(cy - r - 3), 8, 4);
      } else if (skillState.isActive) {
        // Faíscas douradas e flocos ao redor do personagem em habilidade ativa
        const ang = frameNum * 0.22;
        const sx = Math.round(x + 14 + Math.cos(ang) * 20);
        const sy = Math.round(bodyY + 14 + Math.sin(ang) * 14);
        ctx.fillStyle = '#ffd600';
        ctx.fillRect(sx, sy, 3, 3);
      }
      ctx.restore();
    },

    /**
     * Skins Natalinas nos Obstáculos (zero alteração de hitbox!)
     * - Bandidos: Gorro + Barba de Papai Noel
     * - Pássaros (Pombo): Gorro de Papai Noel
     * - Carros / Viaturas: Neve no teto e capô + gorro
     * - Cones / Barricadas / Cocos / Boletos / Buracos: Neve e enfeites
     */
    drawObstacleDecor(ctx, o, frameCount) {
      if (!this.enabled || o.destroyed) return;
      const ox = Math.round(o.x);
      const oy = Math.round(o.y);

      ctx.save();
      if (o.type === 'bandit' || o.type === 'bandit_running') {
        // Gorro de Papai Noel
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(ox + 7, oy - 6, 18, 6);
        ctx.fillRect(ox + 10, oy - 9, 10, 3);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 5, oy - 1, 22, 3);
        ctx.fillRect(ox + 21, oy - 9, 4, 4);
        // Barba branca fofa de Papai Noel
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 8, oy + 14, 16, 5);
        ctx.fillRect(ox + 11, oy + 18, 10, 3);
      } else if (o.type === 'pigeon') {
        // Gorro de Papai Noel no pássaro
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(ox + 22, oy - 4, 9, 4);
        ctx.fillRect(ox + 24, oy - 7, 5, 3);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 21, oy, 11, 2);
        ctx.fillRect(ox + 20, oy - 6, 3, 3);
      } else if (o.type === 'abandoned_car') {
        // Carro coberto de neve no teto e no capô + pingentes de gelo
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 6, oy + 5, o.w - 12, 4);
        ctx.fillRect(ox, oy + 16, 12, 3);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(ox + 10, oy + 9, 2, 3);
        ctx.fillRect(ox + 26, oy + 9, 2, 3);
        ctx.fillRect(ox + 40, oy + 9, 2, 3);
      } else if (o.type === 'police_car' || o.type === 'police_car_patrol') {
        // Viatura com neve no capô/teto + gorro natalino
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 3, oy + 14, 12, 3);
        ctx.fillRect(ox + o.w - 14, oy + 14, 10, 3);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(ox + 14, oy - 2, 8, 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 13, oy + 1, 10, 2);
      } else if (o.type === 'cone') {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 9, oy - 1, 8, 3);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(ox + 8, oy + 10, 10, 3);
      } else if (o.type === 'barrier') {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 4, oy + 3, o.w - 8, 4);
        const blink = Math.floor(frameCount / 12) % 2 === 0;
        ctx.fillStyle = blink ? '#22c55e' : '#ffd600';
        ctx.fillRect(ox + 8, oy + 4, 3, 2);
        ctx.fillStyle = blink ? '#ffd600' : '#ef4444';
        ctx.fillRect(ox + o.w - 11, oy + 4, 3, 2);
      } else if (o.type === 'giant_coconut') {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(ox + 6, oy - 1, 20, 4);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(ox + 14, oy + 1, 4, 4);
      } else if (o.type === 'bills') {
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(ox + 13, oy - 2, 8, 3);
        ctx.fillStyle = '#ffd600';
        ctx.fillRect(ox + 16, oy - 3, 2, 4);
      } else if (o.type === 'hole') {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(ox, oy + 15, 7, 2);
        ctx.fillRect(ox + o.w - 7, oy + 15, 7, 2);
      }
      ctx.restore();
    },

    updateAndDrawSnowBack(ctx, dt = 1) {
      if (!this.enabled) return;
      this.snow.update(dt);
      this.snow.drawLayer(ctx, 0, 1);
    },

    drawSnowFront(ctx) {
      if (!this.enabled) return;
      this.snow.drawLayer(ctx, 2, 2);
    },

    updateAndDrawSnow(ctx, dt = 1) {
      this.updateAndDrawSnowBack(ctx, dt);
      this.drawSnowFront(ctx);
    }
  };

  global.ChristmasTheme = ChristmasTheme;
})(window);
