#!/usr/bin/env node
/**
 * Auto-demo recorder: pinapatakbo ang "demo flow" sa totoong system gamit ang Playwright,
 * nagre-record ng screen video, kumukuha ng screenshots, at sine-save ang EKSAKTONG puwesto
 * ng bawat button/field para automatic ang highlight sa video.
 *
 *   node scripts/demo_capture.mjs <project-slug> [--headed] [--no-video] [--draft]
 *
 * Input:  projects/<slug>/demo-flow.json
 * Output: public/assets/screenshots/<slug>/NN-<name>.png
 *         public/assets/recordings/<slug>/demo.webm
 *         projects/<slug>/captures.json      ← gamitin ito sa pagsulat ng script.json
 *         projects/<slug>/script.draft.json  ← (kung --draft) panimulang script na may highlights
 *
 * demo-flow.json:
 * {
 *   "baseUrl": "http://localhost:8000",
 *   "viewport": {"width": 1440, "height": 900},
 *   "steps": [
 *     {"goto": "/login", "shot": "login-page"},
 *     {"fill": "#email", "value": "demo@test.com", "label": "Email", "shot": "email"},
 *     {"click": "button:has-text('Sign In')", "label": "Sign In", "shot": "sign-in"},
 *     {"waitFor": "text=Dashboard"},
 *     {"shot": "dashboard", "highlight": "#stats", "label": "Stats"}
 *   ]
 * }
 * Actions: goto | click | fill | type | select | hover | press | check | scroll | waitFor | wait
 * "shot" sa click: kinukuha BAGO i-click (nakikita ang button). Sa iba: PAGKATAPOS ng action.
 */
import {existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync, readdirSync} from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
if (!slug) {
  console.error('Usage: node scripts/demo_capture.mjs <project-slug> [--headed] [--no-video] [--draft]');
  process.exit(1);
}
const flowPath = `projects/${slug}/demo-flow.json`;
if (!existsSync(flowPath)) {
  console.error(`Walang ${flowPath}. Tingnan ang auto-demo skill para sa format.`);
  process.exit(1);
}
let playwright;
try {
  playwright = await import('playwright');
} catch {
  console.error('Kulang ang Playwright. I-install:\n  npm install\n  npx playwright install chromium');
  process.exit(1);
}
const flow = JSON.parse(readFileSync(flowPath, 'utf8'));
const vp = flow.viewport ?? {width: 1440, height: 900};
const shotDir = `public/assets/screenshots/${slug}`;
const recDir = `public/assets/recordings/${slug}`;
mkdirSync(shotDir, {recursive: true});
const record = !args.includes('--no-video') && flow.record !== false;
if (record) {
  rmSync(recDir, {recursive: true, force: true});
  mkdirSync(recDir, {recursive: true});
}

const browser = await playwright.chromium.launch({
  headless: !args.includes('--headed'),
  executablePath: process.env.PLAYWRIGHT_CHROMIUM || undefined,
});
const context = await browser.newContext({
  viewport: vp,
  deviceScaleFactor: flow.deviceScaleFactor ?? 1,
  ...(record ? {recordVideo: {dir: recDir, size: vp}} : {}),
});
// Fake cursor + click ripple (Playwright videos have no visible mouse)
await context.addInitScript(() => {
  const css = `#__cur{position:fixed;z-index:2147483647;pointer-events:none;width:26px;height:26px;margin:-3px 0 0 -3px;
    background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M4 2 L20 12 L12 13.5 L9 21 Z' fill='white' stroke='black' stroke-width='1.5' stroke-linejoin='round'/></svg>") no-repeat;
    transition:left .05s,top .05s;filter:drop-shadow(0 2px 2px rgba(0,0,0,.5))}
    .__rip{position:fixed;z-index:2147483646;pointer-events:none;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;
    border:3px solid #FFD43B;animation:__r .5s ease-out forwards}@keyframes __r{to{transform:scale(3.5);opacity:0}}`;
  const add = () => {
    if (document.getElementById('__cur')) return;
    const s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
    const c = document.createElement('div');
    c.id = '__cur';
    c.style.left = (window).__cx ?? '50%';
    c.style.top = (window).__cy ?? '50%';
    document.body.appendChild(c);
  };
  document.addEventListener('DOMContentLoaded', add);
  document.addEventListener('mousemove', (e) => {
    const c = document.getElementById('__cur');
    if (c) {
      c.style.left = e.clientX + 'px';
      c.style.top = e.clientY + 'px';
    }
  }, true);
  document.addEventListener('mousedown', (e) => {
    const r = document.createElement('div');
    r.className = '__rip';
    r.style.left = e.clientX + 'px';
    r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 600);
  }, true);
});

const page = await context.newPage();
const t0 = Date.now();
const pad = flow.highlightPadding ?? 8;
const captures = [];
let n = 0;

const url = (u) => (/^https?:/.test(u) ? u : (flow.baseUrl ?? '').replace(/\/$/, '') + (u.startsWith('/') ? u : '/' + u));
const boxOf = async (selector, label) => {
  if (!selector) return null;
  const el = page.locator(selector).first();
  const b = await el.boundingBox().catch(() => null);
  if (!b) return null;
  const x = Math.max(0, b.x - pad), y = Math.max(0, b.y - pad);
  const r = (v) => Math.round(v * 1000) / 1000;
  return {x: r(x / vp.width), y: r(y / vp.height), w: r(Math.min(vp.width - x, b.width + pad * 2) / vp.width), h: r(Math.min(vp.height - y, b.height + pad * 2) / vp.height), ...(label ? {label} : {})};
};
const moveTo = async (selector) => {
  const b = await page.locator(selector).first().boundingBox().catch(() => null);
  if (b) await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, {steps: 18});
};
const shot = async (step, selector) => {
  n += 1;
  const name = `${String(n).padStart(2, '0')}-${String(step.shot).replace(/[^\w-]+/g, '-')}`;
  const file = `${shotDir}/${name}.png`;
  // hide fake cursor in still screenshots (the video engine draws its own)
  await page.evaluate(() => { const c = document.getElementById('__cur'); if (c) c.style.visibility = 'hidden'; }).catch(() => {});
  await page.screenshot({path: file});
  await page.evaluate(() => { const c = document.getElementById('__cur'); if (c) c.style.visibility = 'visible'; }).catch(() => {});
  captures.push({
    name: step.shot,
    src: file.replace(/^public\//, ''),
    url: page.url().replace(/^https?:\/\//, ''),
    title: await page.title().catch(() => ''),
    highlight: await boxOf(step.highlight ?? selector, step.label),
    t: Math.round((Date.now() - t0) / 100) / 10,
    note: step.note ?? null,
  });
  console.log(`  📸 ${name}`);
};

const pause = flow.pauseMs ?? 700;
try {
  for (const [i, step] of flow.steps.entries()) {
    const sel = step.click ?? step.fill ?? step.type ?? step.select ?? step.hover ?? step.check ?? null;
    process.stdout.write(`▶ step ${i + 1}: ${Object.keys(step)[0]} ${sel ?? step.goto ?? step.waitFor ?? ''}\n`);
    if (step.goto) await page.goto(url(step.goto), {waitUntil: 'networkidle'}).catch(() => page.goto(url(step.goto)));
    if (step.click) {
      await page.locator(step.click).first().waitFor({timeout: 15000});
      await moveTo(step.click);
      if (step.shot) await shot(step, step.click);
      await page.waitForTimeout(250);
      await page.locator(step.click).first().click();
      await page.waitForLoadState('networkidle').catch(() => {});
    }
    if (step.fill || step.type) {
      const s = step.fill ?? step.type;
      await page.locator(s).first().waitFor({timeout: 15000});
      await moveTo(s);
      await page.locator(s).first().click();
      await page.locator(s).first().fill('');
      await page.locator(s).first().pressSequentially(String(step.value ?? ''), {delay: step.typingDelay ?? 55});
    }
    if (step.select) await page.locator(step.select).first().selectOption(step.value);
    if (step.check) await page.locator(step.check).first().check();
    if (step.hover) await moveTo(step.hover);
    if (step.press) await page.keyboard.press(step.press);
    if (step.scroll) await page.mouse.wheel(0, Number(step.scroll));
    if (step.waitFor) await page.locator(step.waitFor).first().waitFor({timeout: step.timeout ?? 20000});
    if (step.wait) await page.waitForTimeout(Number(step.wait));
    if (step.shot && !step.click) await shot(step, sel);
    await page.waitForTimeout(step.pauseMs ?? pause);
  }
} catch (err) {
  console.error(`\n❌ Nag-fail sa step: ${err.message.split('\n')[0]}`);
  await page.screenshot({path: `${shotDir}/_error.png`}).catch(() => {});
  console.error(`   Screenshot ng error: ${shotDir}/_error.png`);
  process.exitCode = 1;
}

const video = record ? page.video() : null;
await context.close();
await browser.close();
let videoRel = null;
if (video) {
  const p = await video.path();
  const dst = `${recDir}/demo.webm`;
  renameSync(p, dst);
  for (const f of readdirSync(recDir)) if (f !== 'demo.webm') rmSync(path.join(recDir, f), {force: true});
  videoRel = dst.replace(/^public\//, '');
}

const out = {baseUrl: flow.baseUrl, viewport: vp, video: videoRel, captures};
writeFileSync(`projects/${slug}/captures.json`, JSON.stringify(out, null, 2));
console.log(`\n✅ ${captures.length} screenshot(s) → projects/${slug}/captures.json${videoRel ? `\n🎥 video → public/${videoRel}` : ''}`);

if (args.includes('--draft')) {
  const draft = {
    title: flow.title ?? slug,
    format: flow.format ?? 'vertical',
    scenes: [
      {visual: {type: 'title', title: flow.title ?? slug, subtitle: 'System Demo'}, lines: [{who: 'pixie', text: 'TODO: hook'}]},
      ...captures.map((c) => ({
        visual: {type: 'screenshot', src: c.src, url: c.url, zoom: (flow.format ?? 'vertical') === 'vertical' ? 1.6 : 1.3},
        lines: [{who: 'kodi', text: `TODO: ipaliwanag ang ${c.name}${c.highlight?.label ? ` (*${c.highlight.label}*)` : ''}`, ...(c.highlight ? {highlight: c.highlight} : {})}],
      })),
    ],
  };
  writeFileSync(`projects/${slug}/script.draft.json`, JSON.stringify(draft, null, 2));
  console.log(`📝 draft → projects/${slug}/script.draft.json`);
}
