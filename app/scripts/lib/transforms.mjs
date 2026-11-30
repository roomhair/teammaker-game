/**
 * ブラウザ版（baseball-statsquiz の team/）のコピーに当てる、アプリ用の変換。
 *
 * ・ブラウザ版のファイルそのものには当てない。アプリ用に組み立てる www/ のコピーにだけ当てる（build-www.mjs）。
 * ・どの変換も、探している箇所が見つからなければ、黙って進まずにエラーで止まる
 *   （ブラウザ版の構造が変わったとき、気づけるように）。
 * ・どの変換も、何度当てても同じ結果になる（すでに入っていれば何もしない）。
 */

const need = (cond, msg) => { if (!cond) throw new Error('transforms: ' + msg); };
const swap = (text, from, to, what) => {
  if (text.includes(to)) return text;              // もう入っている
  need(text.includes(from), what + ' の差し込み位置が見つかりません');
  return text.replace(from, to);
};

/**
 * 区切りで広告を挟む入口（adBreak）を、ボタンの処理に差し込む。
 * adBreak は native/bridge.js が window に用意する（広告が出ない・失敗したときは、すぐ続きへ進む）。
 *   ・ポストシーズンの試合の結果で「次へ」を押した直後 … 'game'
 *   ・「もう1年」を押した直後、シーズン結果から「トップに戻る」を押した直後 … 'season'
 */
export function addAdBreakToSeasonResult(js) {
  js = swap(js,
    "    on('btn-ng-next', function () {\n      if (self.activeSeries === 'cs') self.nextCSGame(); else self.nextNSGame();\n    });",
    "    on('btn-ng-next', function () {\n      adBreak('game', function () {\n        if (self.activeSeries === 'cs') self.nextCSGame(); else self.nextNSGame();\n      });\n    });",
    'ポストシーズンの「次へ」');
  js = swap(js,
    "    on('btn-season-again', function () { showScreen(SCREENS.TOP); });",
    "    on('btn-season-again', function () { adBreak('season', function () { showScreen(SCREENS.TOP); }); });",
    'シーズン結果の「トップに戻る」');
  return js;
}

export function addAdBreakToNextYear(js) {
  return swap(js,
    "    if (next) next.addEventListener('click', function () { NextYear.start(); });",
    "    if (next) next.addEventListener('click', function () { adBreak('season', function () { NextYear.start(); }); });",
    '「もう1年」ボタン');
}

/**
 * シーズン結果の共有 URL。ブラウザ版は location.origin から作るが、アプリの中では
 * capacitor://localhost になってしまうので、本番サイトの絶対 URL に直す。
 * （結果を見るページ season.html は、アプリには入れず、本番サイトを開く）
 */
export function fixShareUrl(js, site) {
  const from = "    return location.origin + dir + 'season.html?d=' + this.encode(result);";
  const to = "    return '" + site + "/team/season.html?d=' + this.encode(result);";
  return swap(js, from, to, '共有 URL の組み立て');
}
