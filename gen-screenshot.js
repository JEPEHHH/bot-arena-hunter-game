const { chromium } = require('playwright');
const fs = require('fs');

// Serve dari scratch/botarena-build yang BENAR (Block Dodger game kita)
const BASE = 'http://localhost:8082';  // serve.ts dari scratch/botarena-build
// atau kalau tidak ada, pakai file:// dengan import.meta tweak

const SEED = 424242;
const OUT = '/home/ubuntu/.hermes/cache/scratch/botarena-build/screenshots';

(async () => {
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();

  const errors = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push('[ERROR] ' + msg.text().slice(0, 200)); });

  const shots = [
    { name: '1-title.png',     shot: 'start' },
    { name: '2-play.png',      shot: 'play' },
    { name: '3-gameover.png',  shot: 'end'  },
  ];

  for (const { name, shot } of shots) {
    const url = BASE + '/index.html?shot=' + shot + '&seed=' + SEED;
    console.log('Loading ' + name + ' from ' + url);
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForFunction('window.__shotReady === true', { timeout: 20000 });
      await page.waitForTimeout(250);
      const buf = await page.locator('#game').screenshot({ fullPage: true });
      const filePath = OUT + '/' + name;
      fs.writeFileSync(filePath, buf);
      console.log(name + ' OK — ' + buf.length + ' bytes');
    } catch(e) {
      console.error(name + ' FAILED: ' + e.message.slice(0, 150));
      // Fallback: screenshot apa adanya
      try {
        await page.waitForTimeout(500);
        const buf = await page.locator('#game').screenshot({ fullPage: true });
        fs.writeFileSync(OUT + '/' + name, buf);
        console.log(name + ' fallback OK — ' + buf.length + ' bytes');
      } catch(e2) {
        console.error(name + ' fallback FAILED: ' + e2.message.slice(0, 100));
      }
    }
  }

  if (errors.length > 0) {
    console.log('\nConsole errors (' + errors.length + '):');
    errors.slice(0, 5).forEach(e => console.log('  ' + e));
  }

  await browser.close();
  console.log('\nDONE — screenshots in ' + OUT);
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
