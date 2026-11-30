#!/usr/bin/env node
/**
 * App Store 掲載用スクリーンショット（iPhone 6.9インチ＝1320×2868）を、実際のゲーム画面から作る。
 * アプリ用の www/ を、iPhone 16 Pro Max 相当の画面（440×956・3倍）で動かして撮る。
 * ・誇張・加工はしない。ゲームの実際の画面そのもの（ステータスバーのぶんの余白だけ足す）。
 * ・本物の端末・シミュレータでの画面ではない。提出前に、TestFlight の実機で撮ったものに差し替えると、より確実。
 *   npm run screenshots
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('/opt/node22/lib/node_modules/playwright'); } catch (e) { playwright = require('playwright'); }
const here = path.dirname(fileURLToPath(import.meta.url));
const www = path.resolve(here, '..', 'www', 'index.html');
const out = path.resolve(here, '..', '..', 'docs', 'ios', 'screenshots');
fs.mkdirSync(out, { recursive: true });

const browser = await playwright.chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 440, height: 956 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('dialog', (d) => d.accept());
/* ステータスバー（ノッチ）のぶんの余白。実機では env(safe-area-inset-top) が入る */
await page.addInitScript(() => {
  const s = document.createElement('style');
  s.textContent = '.appbar{height:calc(var(--appbar-h) + 59px) !important;padding-top:59px !important}'
    + '.container{padding-top:calc(var(--appbar-h) + 79px) !important}'
    + '.container--game{padding-top:calc(var(--appbar-h) + 139px) !important}'
    + '.gamebar{top:calc(var(--appbar-h) + 59px) !important}';
  document.addEventListener('DOMContentLoaded', () => document.head.appendChild(s));
});
await page.goto(pathToFileURL(www).href);
await page.waitForTimeout(600);

const shot = async (name) => { await page.waitForTimeout(500); await page.screenshot({ path: path.join(out, name + '.png') }); console.log('撮りました: ' + name); };

await shot('01-top');
await page.click('#btn-start');
for (let i = 0; i < 5; i++) { await page.click('#btn-take'); await page.waitForTimeout(120); }
await shot('02-pick');
for (let i = 0; i < 4; i++) { await page.click('#btn-take'); await page.waitForTimeout(120); }
await page.waitForTimeout(2300);
await shot('03-roster');
await page.click('#btn-go-season'); await page.waitForTimeout(400);
await shot('04-staff');
await page.click('[data-take-set="0"]'); await page.waitForTimeout(300);
await page.click('[data-take-set="0"]'); await page.waitForTimeout(500);
await shot('05-season-setup');
await page.click('#btn-set-lineup'); await page.waitForTimeout(400);
await page.click('#btn-lineup-auto'); await page.waitForTimeout(300);
await shot('06-lineup');
await page.click('#btn-lineup-done'); await page.waitForTimeout(300);
await page.click('#btn-opening'); await page.waitForTimeout(2500);
await shot('07-season-result');
await browser.close();
console.log(errs.length ? 'エラー: ' + errs.join('; ') : 'エラーなし');
