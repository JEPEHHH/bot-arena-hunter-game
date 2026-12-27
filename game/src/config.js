// config.js — neon-dodger theme
export const FIELD = { width: 1280, height: 720, groundY: 664 };
export const STEP = 1 / 60;

export const PLAYER = { width: 80, height: 16, speed: 600, invulnerable: 1.8 };
export const LIVES = 3;

export const BLOCK = {
  minWidth: 44, maxWidth: 120, height: 38,
  speed: 260, speedPerLevel: 35, speedJitter: 100,
  interval: 0.52, intervalScale: 0.87, minInterval: 0.12,
  dodgePoints: 1,
};

export const COIN = {
  size: 22, speed: 200, speedPerLevel: 16,
  interval: 1.3, intervalJitter: 0.7, points: 10,
};

export const LEVEL = { seconds: 12, max: 12 };
export const POOL_SIZE = 72;
export const PALETTE = {
  backdrop: '#06080f', sky: '#0d1220', ground: '#141b2b',
  player: '#00f0ff', playerGlow: 'rgba(0,240,255,0.5)',
  block: '#ff2d55', blockSlow: '#ff8c00', blockFast: '#aa00ff',
  coin: '#ffd700', coinGlow: 'rgba(255,215,0,0.6)',
  panel: '#0e1422', panelBorder: '#1a2540',
  text: '#eef5ff', muted: '#7a8ba8',
  titleGlow: 'rgba(0,240,255,0.3)',
};
export const FONT = 'bold 22px "Segoe UI", system-ui, sans-serif';
export const BIG_FONT = 'bold 52px "Segoe UI", system-ui, sans-serif';
export const BEST_KEY = 'neon-dodger.best';
