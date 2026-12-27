// render.js — neon glow, particles, polished title/play/over screens
import { FIELD, FONT, BIG_FONT, LIVES, PALETTE, STEP } from './config.js';
import { KIND_COIN, updateParticles, drawParticles } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const PANEL = { width: 620, line: 34, titleSize: 54, top: 134, bottom: 70 };
const LIFE_SIZE = 18;
const LIFE_GAP = 8;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = (() => { let v = -1; let t = ''; return n => { if (n !== v) { v = n; t = 'Score ' + n; } return t; }; })();
  const levelLabel = (() => { let v = -1; let t = ''; return n => { if (n !== v) { v = n; t = 'Level ' + n; } return t; }; })();
  const bestLabel = (() => { let v = -1; let t = ''; return n => { if (n !== v) { v = n; t = 'Best ' + n; } return t; }; })();
  const finalLabel = scoreLabel;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(window.innerWidth * ratio);
    const h = Math.round(window.innerHeight * ratio);
    canvas.width = w; canvas.height = h;
    view.scale = Math.min(w / FIELD.width, h / FIELD.height);
    view.x = (w - FIELD.width * view.scale) / 2;
    view.y = (h - FIELD.height * view.scale) / 2;
  }

  const fontCache = new Map();
  function font(size, bold) {
    const key = (bold ? 'b' : '') + size;
    if (!fontCache.has(key)) fontCache.set(key, `${bold ? 'bold ' : ''}${size}px ${FONT}`);
    ctx.font = fontCache.get(key);
  }

  function text(value, x, y, size, color, align) {
    font(size);
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
  }

  function glowText(value, x, y, size, color, glowColor, align) {
    font(size);
    ctx.shadowColor = glowColor; ctx.shadowBlur = 22;
    ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    ctx.fillText(value, x, y);
    ctx.shadowBlur = 0;
  }

  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, PALETTE.backdrop);
    g.addColorStop(0.55, PALETTE.sky);
    g.addColorStop(1, PALETTE.ground);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = 'rgba(0,240,255,0.06)';
    ctx.fillRect(0, FIELD.groundY - 1, FIELD.width, 3);
  }

  function drawItems(state) {
    for (let i = 0; i < state.items.length; i++) {
      const item = state.items[i];
      if (!item.active) continue;
      if (item.kind === KIND_COIN) {
        ctx.shadowColor = PALETTE.coinGlow; ctx.shadowBlur = 20;
        ctx.fillStyle = PALETTE.coin;
        ctx.beginPath();
        ctx.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 2 + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = PALETTE.coin;
        ctx.beginPath();
        ctx.arc(item.x + item.width / 2, item.y + item.height / 2, item.width / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff8dc'; ctx.font = '13px sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('★', item.x + item.width / 2, item.y + item.height / 2 + 1);
      } else {
        const fast = item.speed > 320 + 35 * (state.level - 1);
        ctx.shadowColor = fast ? '#aa00ff' : PALETTE.block;
        ctx.shadowBlur = 14;
        ctx.fillStyle = fast ? PALETTE.blockFast : PALETTE.block;
        ctx.fillRect(item.x, item.y, item.width, item.height);
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(255,255,255,0.18)';
        ctx.fillRect(item.x + 3, item.y + 3, item.width - 6, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(item.x + 3, item.y + item.height - 3, item.width - 6, 3);
      }
    }
  }

  function drawPlayer(state) {
    const p = state.player;
    if (p.invulnerable > 0 && Math.floor(p.invulnerable * 10) % 2 === 0) return;
    ctx.shadowColor = PALETTE.playerGlow; ctx.shadowBlur = 28;
    ctx.fillStyle = PALETTE.player;
    ctx.fillRect(p.x, p.y, p.width, p.height);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(p.x + 5, p.y + 3, p.width - 10, 3);
    ctx.fillStyle = 'rgba(0,240,255,0.35)';
    ctx.fillRect(p.x, p.y + p.height - 3, p.width, 3);
  }

  function drawHud(state) {
    ctx.textBaseline = 'top';
    glowText(scoreLabel(state.score), 24, 16, 28, PALETTE.text, PALETTE.playerGlow, 'left');
    text(levelLabel(state.level), FIELD.width / 2, 16, 22, PALETTE.muted, 'center');
    const start = FIELD.width - 20 - LIVES * (LIFE_SIZE + LIFE_GAP) + LIFE_GAP;
    text('Lives', start - 8, 16, 20, PALETTE.muted, 'right');
    for (let i = 0; i < LIVES; i++) {
      ctx.shadowColor = PALETTE.playerGlow; ctx.shadowBlur = 8;
      ctx.fillStyle = i < state.lives ? PALETTE.player : PALETTE.ground;
      ctx.fillRect(FIELD.width - start + i * (LIFE_SIZE + LIFE_GAP), 20, LIFE_SIZE, LIFE_SIZE);
      ctx.shadowBlur = 0;
    }
  }

  function drawPanel(title, lines, prompt, isTitle) {
    const h = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - h) / 2;
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(x, y, PANEL.width, h);
    ctx.strokeStyle = PALETTE.panelBorder; ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, PANEL.width - 1, h - 1);
    if (isTitle) {
      glowText(title, FIELD.width / 2, y + 70, PANEL.titleSize, PALETTE.player, PALETTE.titleGlow, 'center');
      ctx.fillStyle = PALETTE.muted; ctx.font = `18px ${FONT}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'top';
      ctx.fillText('Block Dodger', FIELD.width / 2, y + 74 + PANEL.titleSize + 6);
    } else {
      text(title, FIELD.width / 2, y + 72, 38, PALETTE.text, 'center');
    }
    ctx.textBaseline = 'top';
    for (let i = 0; i < lines.length; i++)
      text(lines[i], FIELD.width / 2, y + PANEL.top + i * PANEL.line, 19, PALETTE.muted, 'center');
    ctx.textBaseline = 'alphabetic';
    glowText(prompt, FIELD.width / 2, y + h - 34, 22, PALETTE.coin, PALETTE.coinGlow, 'center');
  }

  const TITLE_LINES = ['Dodge the red blocks. Catch the gold coins.', '← → or A D to move.  P to pause.'];
  const OVER_LINES = [];

  function draw(state, screen, best) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawBackground();
    updateParticles(state, STEP);
    drawItems(state);
    drawPlayer(state);
    drawParticles(ctx, state.particles);
    drawHud(state);
    if (screen === SCREEN_TITLE) drawPanel('Block Dodger', TITLE_LINES, 'Press Space to start', true);
    else if (screen === SCREEN_PAUSED) drawPanel('Paused', ['The blocks will wait for you.'], 'Press P to resume', false);
    else if (screen === SCREEN_OVER) {
      OVER_LINES[0] = finalLabel(state.score);
      OVER_LINES[1] = best ? bestLabel(best) : bestLabel(state.score);
      drawPanel('Game Over', OVER_LINES, 'Press Space to play again', false);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
