#!/usr/bin/env node
/**
 * ブラウザ版（baseball-statsquiz の team/）を、iOSアプリに同梱する www/ に組み立てる。
 *
 * ・ブラウザ版のファイルは一切書き換えない（読むだけ）。変換は、コピーしたものにだけ行う。
 * ・ブラウザ版の置き場所：環境変数 WEB_REPO（既定は、このリポジトリ直下の _web/。
 *   CI では actions/checkout が baseball-statsquiz を _web/ に取ってくる）
 * ・アプリ版で外すもの
 *     - AdSense のタグ、楽天アフィリエイトの広告（ads.js）… アプリの広告は AdMob だけにする
 *     - ← 部屋 のリンク、強奪高校野球・部屋トップへのリンク、OGP・canonical（アプリでは意味がない）
 *     - season.html（他の人の結果を見るページ）・遊び方ガイド … 本番サイトを開く（更新が1か所で済む）
 * ・アプリ版で足すもの
 *     - native/bridge.js … 広告(AdMob)・同意(UMP)・ATT・安全領域・外部リンク・アプリの中断復帰
 *     - 外のページへのリンクは絶対URLにして、アプリ内ブラウザで開く
 *     - ライセンス表示
 * ・本番広告：HS_ADS_MODE=prod HS_BANNER_ID=… HS_INTERSTITIAL_ID=… のときだけ（CI の本番ビルド）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { addAdBreakToSeasonResult, addAdBreakToNextYear, fixShareUrl } from './lib/transforms.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(here, '..');
const repo = path.resolve(appDir, '..');
/* ブラウザ版の置き場所：WEB_REPO → _web/（CI） → 隣のフォルダ baseball-statsquiz/（手元） */
const web = path.resolve(process.env.WEB_REPO || [path.join(repo, '_web'), path.join(repo, '..', 'baseball-statsquiz')].find((d) => fs.existsSync(path.join(d, 'team', 'index.html'))) || path.join(repo, '_web'));
const src = path.join(web, 'team');
const out = path.join(appDir, 'www');
const SITE = 'https://roomhaird.com';

const must = (cond, msg) => { if (!cond) { console.error('build-www: ' + msg); process.exit(1); } };
must(fs.existsSync(path.join(src, 'index.html')), 'ブラウザ版が見つかりません: ' + src + '（WEB_REPO に baseball-statsquiz の場所を指定する）');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });

const copy = (from, to) => { fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); };
const walk = (dir, fn) => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) walk(p, fn); else fn(p);
});

/* --- 本体（ガイド・結果を見るページ・index.html は別に扱う） --- */
walk(src, (p) => {
  const rel = path.relative(src, p).split(path.sep).join('/');
  if (rel.startsWith('guide/') || rel === 'season.html' || rel === 'js/season-page.js' || rel === 'index.html') return;
  copy(p, path.join(out, rel));
});

/* --- 共通ファイル（親フォルダにあるもの） --- */
// 配色の切り替え。2026-12 以降のブラウザ版は room-theme.js（8色から選べる）、それ以前は theme.js（ライト／ダーク）
const themeJs = fs.existsSync(path.join(web, 'js', 'room-theme.js')) ? 'room-theme.js' : 'theme.js';
copy(path.join(web, 'js', themeJs), path.join(out, 'shared', themeJs));
copy(path.join(web, 'fonts', 'archivo-var.woff2'), path.join(out, 'fonts', 'archivo-var.woff2'));
copy(path.join(appDir, 'native', 'licenses', 'Archivo-OFL.txt'), path.join(out, 'fonts', 'Archivo-OFL.txt'));

/* --- アプリ用に足す部品（コピーにだけ当てる） --- */
{
  const p = path.join(out, 'js', 'season-result.js');
  fs.writeFileSync(p, addAdBreakToSeasonResult(fs.readFileSync(p, 'utf8')));
  const q = path.join(out, 'js', 'next-year.js');
  fs.writeFileSync(q, addAdBreakToNextYear(fs.readFileSync(q, 'utf8')));
  const r = path.join(out, 'js', 'season-share.js');
  fs.writeFileSync(r, fixShareUrl(fs.readFileSync(r, 'utf8'), SITE));
}

/* --- アプリに含まれるオープンソースの使用許諾文（フッターの「ライセンス」から読める） --- */
{
  const nm = path.join(appDir, 'node_modules');
  const parts = [
    ['Capacitor (iOS)', path.join(nm, '@capacitor', 'ios', 'LICENSE')],
    ['@capacitor/app', path.join(nm, '@capacitor', 'app', 'LICENSE')],
    ['@capacitor/browser', path.join(nm, '@capacitor', 'browser', 'LICENSE')],
    ['@capacitor/splash-screen', path.join(nm, '@capacitor', 'splash-screen', 'LICENSE')],
    ['@capacitor/status-bar', path.join(nm, '@capacitor', 'status-bar', 'LICENSE')],
    ['@capacitor-community/admob', path.join(nm, '@capacitor-community', 'admob', 'LICENSE')],
    ['webview-native-ui/engine', path.join(appDir, 'native', 'licenses', 'webview-native-ui-engine-LICENSE.txt')],
    ['Archivo (font)', path.join(appDir, 'native', 'licenses', 'Archivo-OFL.txt')],
    // 新しいブラウザ版（team-ui.css）は daisyUI と Tailwind CSS で作った CSS。MIT は著作権表示を残すのが条件
    ...(fs.existsSync(path.join(src, 'css', 'team-ui.css')) ? [
      ['daisyUI', path.join(appDir, 'native', 'licenses', 'daisyui-LICENSE.txt')],
      ['Tailwind CSS', path.join(appDir, 'native', 'licenses', 'tailwindcss-LICENSE.txt')],
    ] : []),
  ];
  const text = parts.map(([name, f]) => { must(fs.existsSync(f), 'ライセンス文が見つかりません: ' + f + '（npm ci を先に）'); return '■ ' + name + '\n\n' + fs.readFileSync(f, 'utf8').trim(); }).join('\n\n\n')
    + '\n\n\n■ Google Mobile Ads SDK / User Messaging Platform\n\nGoogle の利用規約に基づいて使用しています。https://developers.google.com/terms';
  fs.mkdirSync(path.join(out, 'native'), { recursive: true });
  fs.writeFileSync(path.join(out, 'native', 'licenses.js'), 'window.HS_LICENSES = ' + JSON.stringify(text) + ';\n');
}
copy(path.join(appDir, 'native', 'bridge.js'), path.join(out, 'native', 'bridge.js'));
copy(path.join(appDir, 'native', 'ads-config.js'), path.join(out, 'native', 'ads-config.js'));
copy(path.join(appDir, 'native', 'app.css'), path.join(out, 'native', 'app.css'));

/* --- 本番広告への切り替え（CI の本番ビルドだけ。リポジトリの設定は、いつもテスト広告のまま） --- */
if (process.env.HS_ADS_MODE === 'prod') {
  const idRe = /^ca-app-pub-\d{16}\/\d{10}$/;
  const b = process.env.HS_BANNER_ID || '', i = process.env.HS_INTERSTITIAL_ID || '';
  must(idRe.test(b) && idRe.test(i), '本番広告には、HS_BANNER_ID と HS_INTERSTITIAL_ID（ca-app-pub-…/…）が必要です');
  const cfg = path.join(out, 'native', 'ads-config.js');
  let t = fs.readFileSync(cfg, 'utf8');
  t = t.replace(/^(\s*)useTestAds: true,/m, '$1useTestAds: false,')
    .replace(/(prod: \{\s*banner: )''(,\s*interstitial: )''/, "$1'" + b + "'$2'" + i + "'");
  must(t.includes(b) && /^\s*useTestAds: false,/m.test(t), '本番広告の設定を書き込めませんでした');
  fs.writeFileSync(cfg, t);
  console.log('build-www: 本番広告のビルドです');
} else {
  console.log('build-www: テスト広告のビルドです');
}

/* --- CSS：フォントの置き場所が違うので直す --- */
// ゲームの CSS は、新しいブラウザ版では team-ui.css（daisyUI 入り）、以前は style.css
const cssName = fs.existsSync(path.join(src, 'css', 'team-ui.css')) ? 'team-ui.css' : 'style.css';
{
  const cssPath = path.join(out, 'css', cssName);
  // 圧縮した CSS（team-ui.css）では引用符が外れているので、どちらの書き方でも拾う
  const from = /url\((['"]?)\.\.\/\.\.\/fonts\/archivo-var\.woff2\1\)/;
  const css = fs.readFileSync(cssPath, 'utf8');
  must(from.test(css), 'CSS のフォントの指定が見つかりません');
  fs.writeFileSync(cssPath, css.replace(from, "url('../fonts/archivo-var.woff2')"));
}

/* --- index.html --- */
let html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const replaceOnce = (a, b, what) => { must(html.includes(a), what + ' が見つかりません: ' + a.slice(0, 60)); html = html.replace(a, b); };

// AdSense
{
  const before = html.length;
  html = html.replace(/<script async src="https:\/\/pagead2\.googlesyndication\.com[^>]*>\s*<\/script>/g, '');
  must(html.length < before, 'AdSense のタグが見つかりません（ブラウザ版の構造が変わった？）');
}
// 検索エンジン向けの記述
html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
html = html.replace(/\s*<meta (property="og:|name="twitter:|name="robots"|name="description")[^>]*>/g, '');
html = html.replace(/\s*<link rel="canonical"[^>]*>/g, '');
html = html.replace(/<title>[^<]*<\/title>/, '<title>野球チームメーカー</title>');
// 楽天・AdSense の広告枠と、その注記
html = html.replace(/\s*<aside id="ad-footer"[\s\S]*?<\/aside>/, '');
html = html.replace(/\s*<p id="ad-disclosure"[\s\S]*?<\/p>/, '');
replaceOnce('<script src="../js/ads.js?v=52f55ced"></script>', '', 'ads.js の読み込み');
// 共通ファイルの置き場所
html = html.replace(new RegExp('<script src="\\.\\./js/' + themeJs.replace('.', '\\.') + '[^"]*"([^>]*)></script>'), '<script src="shared/' + themeJs + '"$1></script>');
must(html.includes('shared/' + themeJs), themeJs + ' の読み込みが見つかりません');
// ← 部屋 のリンク
html = html.replace(/\s*<a class="appbar__home" href="\.\.\/">[^<]*<\/a>/, '');
// 部屋トップ・強奪高校野球・コラムへの案内は外す（アプリの中では使えない／別のアプリの宣伝になる）
html = html.replace(/\s*<nav class="footer__nav"><a href="\.\.\/">部屋トップ<\/a>\s*<a href="\.\.\/highschool\/">強奪高校野球<\/a><\/nav>/g, '');
html = html.replace(/\s*<a href="\.\.\/">部屋トップ<\/a>/g, '').replace(/\s*<a href="\.\.\/highschool\/">強奪高校野球<\/a>/g, '');
// 外のページへのリンクは、絶対URLにする（アプリ内ブラウザで開く）
html = html.replace(/href="\.\.\/column\/"/g, `href="${SITE}/column/"`)
  .replace(/href="\.\.\/privacy\.html"/g, `href="${SITE}/privacy.html"`)
  .replace(/href="\.\.\/contact\.html"/g, `href="${SITE}/contact.html"`)
  .replace(/href="guide\/"/g, `href="${SITE}/team/guide/"`);
must(!/href="\.\.\//.test(html), '相対リンク(../)が残っています');
// アプリでは、「ブラウザ」前提の言い回しを、アプリに合う形に直す（ブラウザ版の文章はそのまま）
replaceOnce('スマホは画像を長押しして保存できます。', '「画像を保存」で写真に入れられます。', '画像の案内');
// ライセンスへの入口（最初のフッターのリンクの並びの末尾）
replaceOnce(`<a href="${SITE}/contact.html">お問い合わせ</a>\n        </nav>`,
  `<a href="${SITE}/contact.html">お問い合わせ</a>\n          <a href="#" id="app-licenses">ライセンス</a>\n        </nav>`, 'ライセンスへのリンクの差し込み位置');
// アプリ専用の CSS と橋渡し（ゲーム本体のスクリプトより前に読ませる）
replaceOnce('<link rel="stylesheet" href="css/' + cssName + '?', '<link rel="stylesheet" href="native/app.css">\n  <link rel="stylesheet" href="css/' + cssName + '?', cssName + ' の読み込み');
// （native/app.css を先に読むと、ゲームの CSS に上書きされるので、style.css の後ろに移す）
html = html.replace(/\s*<link rel="stylesheet" href="native\/app\.css">/, '');
html = html.replace(new RegExp('(<link rel="stylesheet" href="css/' + cssName.replace('.', '\\.') + '[^>]*>)'), '$1\n  <link rel="stylesheet" href="native/app.css">');
replaceOnce('<script src="js/players-data.js', '<script src="native/ads-config.js"></script>\n<script src="native/licenses.js"></script>\n<script src="native/bridge.js"></script>\n<script src="js/players-data.js', 'bridge.js の差し込み位置');
// viewport：拡大縮小を止める（ゲームなので）
{
  const v = html.match(/<meta name="viewport" content="([^"]*)"/);
  must(v, 'viewport が見つかりません');
  html = html.replace(v[0], '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover"');
}
replaceOnce('<html lang="ja">', '<html lang="ja" class="is-app">', 'html タグ');
fs.writeFileSync(path.join(out, 'index.html'), html);

/* --- 最後に、外の広告・アフィリエイトが残っていないか確かめる --- */
const bad = [];
walk(out, (p) => {
  if (!/\.(html|js|css)$/.test(p)) return;
  const t = fs.readFileSync(p, 'utf8');
  if (/googlesyndication|adsbygoogle|rakuten/i.test(t)) bad.push(path.relative(out, p));
});
must(bad.length === 0, 'アプリ版に外部広告の記述が残っています: ' + bad.join(', '));

let size = 0; walk(out, (p) => { size += fs.statSync(p).size; });
console.log('www/ を作りました（' + Math.round(size / 1024) + 'KB）');
