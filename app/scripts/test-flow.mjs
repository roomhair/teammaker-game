#!/usr/bin/env node
/**
 * アプリ用に組み立てた www/ で、ゲームが最後まで普通に遊べるかを確かめる（Chromium・ネイティブなし）。
 *   npm run build:www && node scripts/test-flow.mjs
 * 確かめること：新しく始める → 野手9人 → 投手 → オーダー → 開幕 → 143試合 → 結果 → トップに戻る
 *   （変換で壊れていないか）／ページのエラー・外部への通信が無いか
 * 実機での動作の代わりにはならない。
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
let playwright;
try { playwright = require('/opt/node22/lib/node_modules/playwright'); } catch (e) { playwright = require('playwright'); }
const here = path.dirname(fileURLToPath(import.meta.url));
const www = path.resolve(here, '..', 'www', 'index.html');

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? '  OK   ' : '  NG   ') + msg); if (!cond) fails++; };

const browser = await playwright.chromium.launch();
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errs = [], external = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('request', (r) => { if (/^https?:/.test(r.url())) external.push(r.url()); });
const screen = () => page.locator('.screen.is-active').first().getAttribute('id');

await page.goto(pathToFileURL(www).href);
await page.waitForTimeout(500);
await page.click('#btn-start');
for (let i = 0; i < 9; i++) { await page.click('#btn-take'); await page.waitForTimeout(80); }
await page.waitForTimeout(2300);
ok((await screen()) === 'screen-roster', '野手9人がそろって、確認の画面になった');
await page.click('#btn-go-season'); await page.waitForTimeout(300);
await page.click('[data-take-set="0"]'); await page.waitForTimeout(200);
await page.click('[data-take-set="0"]'); await page.waitForTimeout(400);
ok((await screen()) === 'screen-season-setup', '投手を選び終えて、開幕前の画面になった');
await page.click('#btn-set-lineup'); await page.waitForTimeout(300);
await page.click('#btn-lineup-auto'); await page.waitForTimeout(200);
await page.click('#btn-lineup-done'); await page.waitForTimeout(300);
await page.click('#btn-opening'); await page.waitForTimeout(2500);
ok((await screen()) === 'screen-season', '143試合を終えて、シーズン結果の画面になった');
const rank = await page.evaluate(() => SeasonResult.result && SeasonResult.result.mine && SeasonResult.result.mine.rank);
ok(Number.isFinite(rank), '順位が出ている（' + rank + '位）');
const url = await page.evaluate(() => SeasonCode.url(SeasonResult.result));
ok(/^https:\/\/roomhaird\.com\/team\/season\.html\?d=/.test(url), '共有URLは本番サイトの絶対URL（' + url.slice(0, 50) + '…）');
await page.evaluate(() => document.getElementById('btn-season-again').click());
await page.waitForTimeout(300);
ok((await screen()) === 'screen-top', '「トップに戻る」でトップに戻った（広告なしのブラウザでも続きへ進む）');
ok(errs.length === 0, 'ページのエラーなし ' + JSON.stringify(errs));
ok(external.length === 0, '外部への通信なし ' + JSON.stringify(external.slice(0, 3)));

await browser.close();
console.log(fails ? '\n失敗: ' + fails + ' 件' : '\nすべて成功');
process.exit(fails ? 1 : 0);
