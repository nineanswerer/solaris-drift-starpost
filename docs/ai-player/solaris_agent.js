'use strict';

// Solaris Drift browser checks. The caller owns the isolated browser page.
// No installation, no automatic steering, no access to player storage.
const GAME = 'https://nineanswerer.github.io/solaris-drift-starpost/';
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));

function snapshot() {
  const $ = id => document.getElementById(id);
  const text = id => $(id)?.textContent?.trim() || '';
  const shown = id => {
    const el = $(id);
    return !!el && !el.hidden && !el.inert && getComputedStyle(el).visibility !== 'hidden' &&
      !el.classList.contains('fade-hidden') && !el.classList.contains('hidden');
  };
  const screen = document.body?.dataset.screen || '';
  return {
    screen, mode: document.body?.dataset.mode || '',
    cover: shown('arrival'), menu: shown('titleOverlay'), hud: shown('hud'),
    noWebGL: !!$('noGl') && getComputedStyle($('noGl')).display !== 'none' && shown('noGl'),
    energy: text('skillEnergyVal'), warp: text('warpHudState'),
    skills: [text('magnetBtn'), text('guardBtn')],
    result: shown('gameOverOverlay') ? {
      heading: text('resultHeading'), summary: text('resultSub'), coaching: $('resultCoaching')?.innerText?.trim() || '',
      score: text('finalScore'), distance: text('finalDist'), combo: text('finalCombo'),
      stations: shown('resultPips') ? [...$('resultPips').children].map(el => el.innerText.trim()) : []
    } : null
  };
}

async function runSolarisAgent(page, { mode = 'mail', timeoutMs = 15000, waitForResult = false } = {}) {
  if (!['mail','endless'].includes(mode)) throw new TypeError('mode must be mail or endless');
  if (!Number.isFinite(timeoutMs) || timeoutMs < 500 || timeoutMs > 180000) throw new RangeError('timeoutMs must be 500–180000');
  if (mode === 'endless' && waitForResult) throw new TypeError('Endless has no scheduled finish');
  const allowed = new URL(GAME);
  const checkLocation = () => {
    const url = new URL(page.url());
    if (url.origin !== allowed.origin || ![allowed.pathname, allowed.pathname + 'index.html'].includes(url.pathname)) {
      throw new Error('Open the official Solaris Drift game in an isolated browser page first');
    }
  };
  const deadline = Date.now() + timeoutMs;
  const remaining = step => {
    const ms = deadline - Date.now();
    if (ms <= 0) throw new Error('Solaris Drift timed out: ' + step);
    return ms;
  };
  const read = async step => {
    checkLocation();
    const ms = remaining(step);
    let timer;
    try {
      const shot = await Promise.race([
        page.evaluate(snapshot),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Solaris Drift timed out: ' + step)), ms); })
      ]);
      if (shot.noWebGL) throw new Error('Browser did not initialize WebGL');
      return shot;
    } finally { clearTimeout(timer); }
  };
  const until = async (test, step) => {
    for (;;) {
      const s = await read(step);
      if (test(s)) return s;
      if (s.screen === 'paused') throw new Error('Game paused; keep the test tab in the foreground and resume');
      await pause(Math.min(75, remaining(step)));
    }
  };
  const click = async (selector, step) => {
    checkLocation();
    await page.locator(selector).click({ timeout: remaining(step) });
  };

  const initial = await until(s => s.cover || s.menu || !!s.screen, 'entry');
  if (initial.cover) await click('#arrivalEnter', 'enter station');
  else if (!initial.menu) throw new Error('Start from the cover or station menu; no ongoing run is changed');
  await until(s => s.screen === 'title' && s.menu && !s.cover, 'station menu');
  await click(mode === 'mail' ? '#startBtn' : '#endlessBtn', 'take off');
  const flight = await until(s => s.screen === 'playing' && s.mode === mode && s.hud && /^\d{1,3}%$/.test(s.energy), 'flight HUD');
  if (!waitForResult) return { phase: 'flight-hud', mode, energy: flight.energy, warp: flight.warp, skills: flight.skills };
  const ended = await until(s => s.screen === 'gameover' && !!s.result, 'result');
  return { phase: 'result', mode, ...ended.result };
}

module.exports = { GAME, runSolarisAgent };
