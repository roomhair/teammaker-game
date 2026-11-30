# 野球チームメーカー iOSアプリ

ブラウザ版の「野球チームメーカー」（[`roomhair/baseball-statsquiz`](https://github.com/roomhair/baseball-statsquiz) の `team/`）を、iPhone アプリにするための場所です。
**ブラウザ版のコードは、このリポジトリに置かず、書き換えもしません**（ビルドのときに読み取り専用で取ってきます）。

* `app/` … Capacitor 8 + AdMob のアプリ（`app/README.md`）
* `docs/ios/` … 調査・手順・掲載文・テスト報告（まず `docs/ios/README.md`）
* `.github/workflows/` … 署名なしのコンパイル確認（`ios-compile.yml`）／TestFlight へのアップロード（`ios-testflight.yml`）
