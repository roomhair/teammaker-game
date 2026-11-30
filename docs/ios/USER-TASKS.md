# あなたが行う作業（GitHub・AdMob・App Store Connect）と順番

**ここに書いたことは、あなたにしかできない作業です。** 私（Claude）は、お金のかかること・契約・本番への反映・審査への提出を、勝手にはしません。
Apple Developer への加入・Team ID・App Store Connect の API キーは、強奪高校野球と**同じものを使います**（新しく作らない）。

## 先に知っておくこと
* **iOS のビルドは、まだ一度も動かしていません**（Mac も Apple のアカウントも、この作業環境にありません）。最初は失敗する可能性があります。その場合は、Actions のログを私に見せてください。直します。失敗しても、お金は追加でかかりません（公開リポジトリなので、macOS の実行時間は無料枠です）。
* **審査に出すのは、強奪高校野球が審査に通ってから**です。それまでは、TestFlight（自分の確認用）までにしてください。
* 本番サイト（`roomhair/baseball-statsquiz`）には、**何も反映していません**。プライバシーポリシーの追記案は `PRIVACY-POLICY-DRAFT.md` にあります。**あなたが了承するまで、本番には出しません。**
* 本番広告は、**自分で絶対にタップしない**でください（アカウントが止められることがあります）。TestFlight はテスト広告なので、押しても大丈夫です。

---

## 1. GitHub：このアプリ用のリポジトリを作る（最初にやってください）
私はリポジトリを作れないので、お願いします。

1. https://github.com/new を開く。
2. 次のとおりに入れる。
   * **Owner**：`roomhair`
   * **Repository name**：`teammaker-game`（別の名前にしたら、私に教えてください）
   * **Public**（公開）を選ぶ。**Private にしない**（Private だと、macOS のビルド時間が有料になります）
   * 「Add a README file」「.gitignore」「license」は**全部オフ**（空のまま）
3. 「Create repository」を押す。
4. 私に「作った」と伝える。**私の作業環境に、このリポジトリへの書き込み権限をつなぐ操作**（私が `add_repo` を使います。権限の確認画面が出たら、許可してください）のあと、私が手元で作ったものを push します。

push できたら、次の設定をしてください。

### 1-a. Secrets（8個）を登録する
https://github.com/roomhair/teammaker-game/settings/secrets/actions を開く（Settings → Secrets and variables → Actions）。
「New repository secret」を押して、名前と値を1つずつ入れて「Add secret」。**値をチャットに貼らないでください**（貼るのは、この画面だけ）。

| 名前 | 値 | どこで分かるか |
|---|---|---|
| `APPLE_TEAM_ID` | Team ID（10文字） | 強奪高校野球と同じ。https://developer.apple.com/account の「メンバーシップの詳細」 |
| `ASC_KEY_ID` | API キーの Key ID | 強奪高校野球と同じ。https://appstoreconnect.apple.com/access/integrations/api |
| `ASC_ISSUER_ID` | Issuer ID | 同じ画面の上のほう |
| `ASC_KEY_P8` | `.p8` ファイルの中身（`-----BEGIN PRIVATE KEY-----` から `-----END PRIVATE KEY-----` まで全部） | 強奪高校野球のときにダウンロードして取ってあるファイル（.p8 は再ダウンロードできません） |
| `WEB_REPO_TOKEN` | **読み取り専用**の個人用トークン | 下の 1-a-2 で作る |
| `ADMOB_APP_ID` | AdMob のアプリ ID（`ca-app-pub-…~…`） | 下の 2 で作る |
| `ADMOB_BANNER_ID` | バナーの広告ユニット ID（`ca-app-pub-…/…`） | 下の 2 で作る |
| `ADMOB_INTERSTITIAL_ID` | インタースティシャルの広告ユニット ID | 下の 2 で作る |

* API キーのアクセス権は **「Admin」** にしてください（「App 管理」だと、ビルド時の自動署名で証明書を作れず失敗することがあります）。強奪高校野球と同じキーなら、すでにそうなっているはずです。
* `.p8` の中身は、テキストエディタで開いて全部コピーします（改行もそのまま）。

### 1-a-2. トークンの作り方（`WEB_REPO_TOKEN`）
`baseball-statsquiz` は**非公開リポジトリ**なので、ビルドの自動実行（GitHub Actions）が、そのままでは `team/` を読めません。**読み取りだけ**できるトークンを1つ作って、Secrets に入れます。

1. https://github.com/settings/personal-access-tokens/new を開く（右上のアイコン → Settings → 一番下の Developer settings → Personal access tokens → Fine-grained tokens → Generate new token）。
2. 入力：
   * **Token name**：`teammaker-game-web-read`
   * **Expiration**：1年（期限が切れるとビルドが「Repository not found」で失敗するので、カレンダーに入れておく）
   * **Resource owner**：`roomhair`
   * **Repository access**：**Only select repositories** → `roomhair/baseball-statsquiz` **だけ**を選ぶ
   * **Permissions** → Repository permissions → **Contents** を **Read-only** に（Metadata は自動で Read-only になる。**ほかは触らない**）
3. 「Generate token」→ 表示される文字列（`github_pat_…`）をコピー（**この画面を閉じると二度と見られません**）。
4. https://github.com/roomhair/teammaker-game/settings/secrets/actions → New repository secret → Name：`WEB_REPO_TOKEN`、Secret：コピーした文字列 → Add secret。
5. **トークンをチャットに貼らないでください。**

### 1-b. Actions を有効にする
https://github.com/roomhair/teammaker-game/actions を開き、「I understand my workflows, go ahead and enable them」のような表示が出ていれば、それを押す。

---

## 2. AdMob：アプリと広告ユニットを作る
アカウントは共通（パブリッシャー ID `pub-1646091398696967`）です。**このゲーム用に、アプリと広告ユニットを新しく作ります**。

1. https://admob.google.com にログインする。
2. 左のメニュー「アプリ」→「アプリを追加」。
3. プラットフォーム：**iOS**。「アプリは App Store に掲載されていますか？」→ **いいえ**（公開後に連携できます）。
4. アプリ名：`野球チームメーカー`（このゲームの名前）。「アプリを追加」を押す。
5. 表示される **アプリ ID**（`ca-app-pub-1646091398696967~…`）を控える。→ Secrets の `ADMOB_APP_ID`。
6. 「広告ユニットを追加」を2回行う。
   * **バナー**：広告ユニット名は `team-banner`（なんでもよい）。→ 広告ユニット ID（`…/…`）を控える。→ `ADMOB_BANNER_ID`
   * **インタースティシャル**：名前は `team-interstitial`。→ `ADMOB_INTERSTITIAL_ID`
   * 各画面の「完了」を押すのを忘れずに。
7. 同意メッセージ：すでに公開してあれば（強奪高校野球のとき）、**アカウント共通なので、追加の作業は要りません**。念のため、左のメニュー「プライバシーとメッセージ」で、EU・英国の同意メッセージが「公開済み」になっているかを見てください。ただし、メッセージが**アプリごとに割り当てる形**になっている場合は、このアプリも選んでください。
8. 作った3つの ID を、私に教えてください（ID は秘密ではありません。Secrets の値とは別に、`docs/ios/ADMOB-IDS.md` に控えます）。
9. **app-ads.txt** は、すでに `roomhaird.com` に公開済みなので、**追加の作業はありません**。

---

## 3-0. TestFlight の前に：App Store Connect に「アプリの枠」を作る
TestFlight にビルドを上げるには、先にアプリの枠（Bundle ID とアプリ）が必要です。**枠を作るだけでは、審査には出ません**（提出ボタンを押さない限り、審査は始まりません）。
**Apple Developer の承認が済んでいること**が前提です（承認待ちのあいだは、ここから先に進めません）。

1. https://developer.apple.com/account/resources/identifiers/list →「+」→「App IDs」→「App」→ Description：`野球チームメーカー`、Bundle ID（**Explicit**）：**`com.roomhaird.baseballteammaker`**。他は触らずに「Continue」→「Register」。
   * ※Bundle ID は、あとから変えられません。
2. https://appstoreconnect.apple.com/apps →「+」→「新規 App」。
   * プラットフォーム：iOS ／ 名前：`野球チームメーカー`（使えなければ `野球チームメーカー – 編成シミュレーション` のように足す）／ 主言語：日本語 ／ Bundle ID：上で作ったもの ／ SKU：`teammaker-ios` ／ ユーザーアクセス：フルアクセス

## 3. 確認用のビルド（TestFlight）
1. https://github.com/roomhair/teammaker-game/actions を開く。
2. 左の「**iOS compile check**」→「Run workflow」→ ブランチ `main` → 緑のボタン。署名なしでコンパイルできるかだけを確かめます（Apple のアカウントも AdMob の Secrets も不要。要るのは `WEB_REPO_TOKEN` だけ）。**これが先です。** 失敗したら、ログを私に見せてください（私は GitHub Actions のログを読めます）。
3. 次に、左の「**iOS TestFlight**」→「Run workflow」。
   * `production`：**オフ**のまま（テスト広告）
   * `web_ref`：空欄（main の最新のブラウザ版を使う）
   * `marketing_version`：`1.0.0`
4. 成功したら、画面の「Summary」に、**ビルド番号とテスト／本番広告**が出ます。
5. https://appstoreconnect.apple.com/apps →「野球チームメーカー」→「TestFlight」に、10〜30分ほどでビルドが出ます。「内部テスト」にあなたを追加し、iPhone の TestFlight アプリで入れます。
6. `TEST-REPORT.md` の「実機で確認する項目」を、上から確認し、結果（おかしかったところ・画面の写真）を私に伝えてください。

---

## 4. App Store Connect：掲載情報を入れて、審査に出す
**ここから先は、強奪高校野球が審査に通ってから**にしてください（3-0 の「枠」は先に作ってかまいません）。

（Bundle ID とアプリの作成は、3-0 で済んでいます）
3. 「App Store」タブに、`APP-STORE-LISTING.md` の内容を貼る（名前・サブタイトル・説明・キーワード・サポート URL・プライバシーポリシー URL・マーケティング URL）。
4. 「App のプライバシー」と「年齢制限」に回答する。**Google の「Apple のデータ開示」のページ（AdMob のヘルプ）と照合してください**（私は公式ページに接続できず、照合できていません）。
5. スクリーンショットを上げる。実機（TestFlight）で撮ったものを推奨（1320×2868 など、画面に出る規格に合わせる）。
6. **本番広告のビルド**：Actions →「iOS TestFlight」→「Run workflow」：`production` を**オン**、`web_ref` に**審査に出すときの固定したブランチ・タグ**（例：`main` のその時点のコミット ID）、`marketing_version` = `1.0.0`。成功したら、Summary の**ビルド番号**を控える。
7. App Store Connect の「バージョン」で、**そのビルド番号と同じビルド**を選ぶ（テスト広告のビルドを選ばないこと）。
8. 審査メモに `APP-STORE-LISTING.md` の「審査担当者向けメモ」を貼る。
9. 「審査に提出」。

## 5. 公開後
* App Store の URL を私に教えてください。ブラウザ版に案内を出すかどうかは、**あなたが許可してから**にします（ブラウザ版は、今は何も変えていません）。
* 審査で拒否されたら、拒否理由の文面を私に貼ってください。
