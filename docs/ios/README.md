# 野球チームメーカー iOSアプリ化（資料）

ブラウザ版（`roomhair/baseball-statsquiz` の `team/`）を**変えずに**、iPhone アプリ版（`app/`）を作る取り組みの資料です。強奪高校野球のアプリ版（`roomhair/highbaseball-game`）と同じ作りです。

| ファイル | 内容 |
|---|---|
| `00-investigation.md` | 調査結果・方針・広告の設計・審査のリスクの評価 |
| `USER-TASKS.md` | **あなたが行う作業**（GitHub・AdMob・App Store Connect）。リンクと手順つき |
| `APP-STORE-LISTING.md` | App Store Connect に入れる文章・審査メモ |
| `PRIVACY-POLICY-DRAFT.md` | プライバシーポリシーの更新案（**本番には未反映。あなたの了承待ち**） |
| `ADMOB-IDS.md` | AdMob の ID の控え（未作成） |
| `TEST-REPORT.md` | テスト結果（やったこと・やっていないこと・実機で確認する項目） |

コードは `app/`（Capacitor の iOS プロジェクト・広告の橋渡し・ビルドの手順）、`.github/workflows/`（コンパイル確認・TestFlight）。`app/README.md` に、コマンドの一覧があります。
