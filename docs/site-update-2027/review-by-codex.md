# 「ざっくらぼ」1年目の総点検　相互レビュー

2026年12月7日。対象は [Claude Codeの分析](./claude-analysis.md) と [Codexの独立分析](./codex-analysis.md)。公開HTML・HTTPヘッダー、両ページのLighthouse元JSON、リポジトリ `2446368`、terminalのルート・認証定義を照合した。

**今月の最初の改修には、Claude案の書体・アイコン軽量化を採る。** 基準値は改修直前に記録し、トップの「最新の週刊号」「実機レビュー」の入口も今月中に出す。今回の2ページで約3.58 MBずつ削減余地が見つかったことが、速度改善を3か月後から前倒しする理由だ。一方、LCPが27〜28秒になる原因の順位は、今回の記録からは決められない。

## 1. 転送量とLCPを再検証する

Claudeが取得した `lh-home.json` と `lh-blog_benq-screenbar-halo2-review.json` の `metrics`、`network-requests`、`total-byte-weight`、`largest-contentful-paint-element` を再集計した。Lighthouse 12.2.1、モバイル、`throttlingMethod: simulate`、各URL 1回。MBは100万バイト。収集時の観測値もラボの値であり、実読者の値は未確認。[Lighthouseの計測方式](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md)

| 元データの項目 | トップ | BenQレビュー |
|---|---:|---:|
| 模擬LCP ／ 収集時の観測LCP | 27.036秒 ／ 0.915秒 | 28.009秒 ／ 0.900秒 |
| CLS | 0.5804 | 0 |
| 総転送量 | 5,963,251 B（5,823 KiB） | 7,227,876 B（7,058 KiB） |
| keifont 転送量 ／ 観測上の取得開始〜完了 | 2,759,226 B ／ 0.254〜0.713秒 | 2,759,375 B ／ 0.289〜0.730秒 |
| skyblue.png 転送量 ／ 観測上の取得開始〜完了 | 825,758 B ／ 1.033〜1.185秒 | 825,794 B ／ 1.000〜1.107秒 |
| 2ファイルの総転送量に占める割合 | 60.1% | 49.6% |

| 該当箇所（Claude分析） | 指摘 | 根拠 | 重要度 |
|---|---|---|---|
| §2「最大の問題」、§8① | **書体とPNGは転送量の上位。LCPの主因とするには証拠が足りない。** 書体転送は観測LCPと同じ初期読み込みの時間帯にあり、低速時の帯域を圧迫する候補。PNGは両方とも観測LCPより後に取得を開始したため、この2回の観測LCPを遅らせたとはいえない。模擬LCPと観測のリクエスト時刻は別の時間軸として扱う。 | 上表。両JSONでLCP要素の監査が `scoreDisplayMode: error`。原因は `TraceElements / RootCauses` の `frame_sequence` エラー。表示要素とCLSの原因要素は特定できていない。 | 高 |
| §2「全ページ共通」、§5・§8⑧のページ遷移 | **初期透明表示は今月、書体と別に検証する。** 記事直訪でも本文の親が初期HTMLで透明になり、JSの開始を待って0.5秒かけて表示する。トップ初訪問にはさらに3秒の全面演出と0.8秒の終了演出がある。前者が書体よりLCPを支配するという逆の断定もできない。トップでは観測LCPが演出終了より早く、LCPだけでは「記事を選べるまで」の待ちを捉えられない。 | `app/template.tsx:8`、`components/OpeningAnimation.tsx:37`、`components/OpeningAnimation.tsx:52`。両ページの本文の親に `opacity:0;transform:scale(0.95)` を確認。[トップ](https://xyzack271.com/)・[BenQ記事](https://xyzack271.com/blog/benq-screenbar-halo2-review) | 高 |
| §2「skyblue.png」、§3.2「OG画像」 | **共通なのはアイコンの宣言。実ダウンロードを確認したのは検査したChromeの2ページ。** どちらも `Other` として各1回取得した。faviconとapple-touch-iconのどちらが発火したか、他ブラウザや再訪時にも転送されるかは未確認。BenQのOG画像は別のPNGで、OGメタに載るだけで通常閲覧時に取得するとはいえない。Xカードの実際の失敗も未確認。 | `app/layout.tsx:25`、`app/layout.tsx:41`、`app/blog/[slug]/page.tsx:64`。既定PNGの実寸1667×1667に対してOG申告は1200×630。BenQの元カバーは2560×1440。アイコンと共有画像は用途別に確認する。 | 中 |
| §2「効果の見込み」、§8①「転送量 < 1.5MB」 | 2資産の軽量化は効果が大きい。ただし両方を丸ごと引くという好条件でも、残りはトップ2.38 MB、BenQ 3.64 MB。1.5 MBをこの作業の合格条件にすると、効いた改修まで失敗扱いになる。 | 上表の実バイトから控除。BenQでは下方の動画2本への部分リクエストだけでも計958,142 B。§5の未使用JS推定にもAdSense・GA4が大きく含まれ、全量をframer-motion削除で回収する見積もりはできない。`content/posts/benq-screenbar-halo2-review.mdx:169`、両JSONの `unused-javascript`。 | 中 |

**原因を判定する比較試験。** 同一記事・同一内容のプレビューで「現状」「書体のみ軽量化」「本文の初期透明のみ解除」「両方」を用意する。トップでは全面演出の条件を揃え、演出の有無は別に比べる。LCP要素を記録できるChromeとLighthouseの組み合わせで、同一のモバイル回線・CPU条件、コールドキャッシュで各3回以上測り、中央値とばらつき、候補要素、転送量を並べる。トップは最初の記事リンクを操作できた時刻も記録する。候補要素が切り替わった場合はその内容まで照合する。この比較試験は今回未実施。

## 2. SEO・記事運用・読者体験の指摘

| 該当箇所（Claude分析） | 指摘 | 根拠 | 重要度 |
|---|---|---|---|
| §3.1「購入リンク」 | **`sponsored` の欠落は正しく、Codex案の漏れ。** BenQ記事のAmazon・楽天は各2本とも `noopener noreferrer` のみ。公式製品ページ2本も同じ属性。報酬関係があるリンクに `sponsored` を追加し、通常の出典は区別する。購入クリック計測とは個別に確認できる。 | `components/MDXComponents.tsx:270`、`components/GearDetails.tsx:89`、`app/privacy-policy/page.tsx:189`。[BenQ記事](https://xyzack271.com/blog/benq-screenbar-halo2-review)・[Googleのリンク属性の説明](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links) | 中 |
| §5「dashboard」、§8⑧ | **noindex未設定は正しい。「少なくとも付ける」だけでは検索除外策として不足する。** 本番応答は200でrobotsメタ・X-Robots-Tagともに無く、robots.txtはクロールを禁止している。検索除外が目的ならnoindexとクロール許可を組み合わせる。現在の検索登録状況は未確認。この修正に別リポジトリへの移設は要らない。 | `app/dashboard/layout.tsx:4`、`scripts/generate-sitemap.mjs:85`。[公開dashboard](https://xyzack271.com/dashboard)・[公開robots.txt](https://xyzack271.com/robots.txt)・[Googleのnoindexの適用条件](https://developers.google.com/search/docs/crawling-indexing/block-indexing) | 中 |
| §5「クライアントJS」、§4「一覧」 | **Claude案に足したい軽量化は一覧に含まれるMDX全文。** `/reviews` にはカードで表示しないBenQ本文がクライアント向けデータとして入る。トップのLighthouse記録でも `/reviews` の取得に428,628 Bを使っている。一覧を直接開く人と、一覧が先読みされる経路の両方に効く。 | `lib/mdx.ts:51`、`app/reviews/page.tsx:56`、`components/BlogList.tsx:65`。保存HTMLは427,908 Bで、本文冒頭の一文はscript内にあり可視テキストには無い。トップJSONの `network-requests` に同URLのFetchを確認。[公開一覧](https://xyzack271.com/reviews) | 高 |
| §3.1「構造化データ」、§8⑤ | **FAQの表示漏れも修正対象。** BenQではJSON-LDの4問に対して可視テキストに同じ質問文は0問。元データから読めるQ&Aも生成するか、読者に提供しないFAQの出力を外す。製品名と固定在庫値の指摘には賛成。合格条件は代表記事の本文・構造化データ・確認時点の一致にする。 | `content/posts/benq-screenbar-halo2-review.mdx:11`、`app/blog/[slug]/page.tsx:194`、`app/blog/[slug]/page.tsx:213`、`app/blog/[slug]/page.tsx:236`。[公開レビュー](https://xyzack271.com/blog/benq-screenbar-halo2-review)・[Googleの構造化データ指針](https://developers.google.com/search/docs/appearance/structured-data/sd-policies) | 中 |
| §4「アクセシビリティ」 | **ここはClaude案の具体性が勝る。** 元JSONではBenQのヘッダーロゴが白背景でコントラスト比2.3、スペック表の `dl` 内には二重の `div`、共有ボタンの日本語表示と英語のアクセシブルネームが不一致。ロゴ軽量化と一緒に色を直し、後二者は記事テンプレートで直せる。 | BenQ JSONの `color-contrast`、`definition-list`、`label-content-name-mismatch`。該当実装は `components/Header.tsx:40`、`components/Specs.tsx:35`、`components/Specs.tsx:70`、`components/ShareMenu.tsx:146`。 | 中 |
| §3.1「2本未満はnoindex」、§3.2「連載ページがない」 | **4号を読める恒久URLは既にある。** 専用の紹介文・前後号リンクをこのURLに足せば、別URLの維持、創刊号の改名、重複一覧の管理を省ける。1記事だけの10タグも、検索表示と読者が絞り込みに使う価値を見て個別に判断したい。 | `app/tags/[tag]/page.tsx:53`、`content/data/taxonomy.json:42`、`docs/blog-growth-roadmap.md:90`。[週刊タグの全4号](https://xyzack271.com/tags/週刊ガジェットニュース) | 中 |
| §3.3「コンテンツの配分」、§4「トップ」、§8⑥⑦ | トップの新着は3枠とも週刊で、通常の初期表示から実機レビューの題名を選べない。「最新号＋実機レビュー」は今月に前倒しする。週刊から個別記事への本文リンクは11月21日号のXiaomi記事に実例がある。月2本の新規長編を約束する前に、既存レビュー1本を追記してリンクと工数を検証できる。 | `app/page.tsx:37`、`components/HomePostTabs.tsx:16`、`content/posts/gadget-weekly-2026-11-21.mdx:54`。追記候補のSatray比較表には「A社」「U社」が残る。`content/posts/satray-mobilebattery-review.mdx:269`・[トップ](https://xyzack271.com/) | 高 |
| §1「現状の要約」 | 公開15本の内訳はレビュー6、**ニュース7**、イベント1、お知らせ1。frontmatterの掲載日で数えると3・8・10月は0本。週刊の4週連続は確認できるが、10月まで毎月1〜2本という表現は直したい。非公開の `recommended: true` は現状の一覧選定からは除外される。 | `content/posts/*.mdx` 24件を `lib/mdx.ts:66` の条件で再集計。`content/posts/dell-aw2725q-oled-review.mdx:9`、`app/page.tsx:35`。[記事一覧](https://xyzack271.com/reviews) | 低 |
| §3.1「サイトマップ」、§5「IndexNow」、§6「公開後」 | 一本化では、検索掲載可の `listed: false` と `published: false` の扱いを先に固定する。`/publish` はPR作成までなので、この直後の本番確認を公開完了判定に使うと早過ぎる。PR用ビルドは既にIndexNowを除いている。共通の検証手順を残し、公開確認・通知を本番反映後に置く。検索への登録は後日別に観測する。 | `app/sitemap.ts:9`、`scripts/generate-sitemap.mjs:24`、`lib/mdx.ts:69`、`.github/workflows/validate.yml:37`、`.agents/skills/publish/SKILL.md:9` | 中 |

## 3. 投稿管理の統合案

| 該当箇所（Claude分析） | 指摘 | 根拠 | 重要度 |
|---|---|---|---|
| §7「今すぐA＋E」、§8④ | **次の1号は既存のブログ用プロジェクト・タスクで追い、転記が繰り返される項目だけ状況ノートへ自動集約する。** タスクには締切・次の作業・下書きノート、記事化後にslugとPRを記す。企画判断はタスク、公開状態は本番を基準にする。Codex案だけでは複数PRの手動照合が残り、Claude案だけでは次に何をするかと締切が抜けやすい。 | terminalの `apps/server/src/app.ts:232` に期限付きタスク、同 `:468` にプロジェクト集計がある。Xiaomiの実例は企画メモが `done` と「非公開」を併記し、本番は公開済み。`content/ideas/xiaomi-18-pro-series.md:13`、`content/posts/xiaomi-18-pro.mdx:10`。 | 高 |
| §7「状況ノートを自動送信」 | **Aは既存APIで実現可能。** terminalの運用READMEにはセッション用トークンの用途が限定的に書かれているが、現行の認証実装は `POST /api/notes/upsert` も許可する。同名ノートの本文を上書きする仕様なので、生成専用ノートを使う。更新元のブランチ・PRと最終確認時刻を示し、取得失敗時は前回の状態を保持する。PR作成後と本番反映後は別の状態として扱う。 | `/Volumes/SSD/terminal/ops/README.md:5`、`/Volumes/SSD/terminal/apps/server/src/middleware/auth.ts:145`、`/Volumes/SSD/terminal/apps/server/src/notes/routes.ts:81`。非公開記事も直接URLで200になり得る。`app/blog/[slug]/page.tsx:70`、同 `:240`。稼働環境への書き込み・疎通は未確認。 | 高 |
| §7「Looker Studio→画面B」、§8⑨⑩ | 数字はまずSearch Console・GA4の既存画面で見て、同じ記事別集計を繰り返すようならLooker Studioのリンクをタスクに加える。状況ノートを使っても解決できない操作が残った時点で専用画面Bを検討する。15本・1人では、専用画面、3つの機能の別配備、50本を閾値にした全文検索より、次号制作・回遊導線に時間を使う方が検証しやすい。 | Claude分析§7のEは分析用、Bは進行管理用。ブログのウィジェットは `lib/dashboard/store.ts:73` の端末側保存。現時点で集計の手間、検索失敗件数、機能分離によるビルド短縮時間は未確認。 | 中 |

## 統合ロードマップ案

### 今月（2026年12月）

1. **改修直前の基準を残す。** トップとBenQ記事の転送量・LCP要素・CLS、検索の直近28日、週刊から別記事へのクリックを記録する。GA4に足りないイベントだけ追加し、対象リンク1回につき1回記録されるか確認する。
2. **最初の改修は書体とアイコン。** 小さなロゴ・用途別アイコンに替え、共通TTFの先読みと不要な取得を外す。ロゴのコントラストも確認する。2 URLの同条件で資産別の差を測り、本文初期透明の寄与は独立に比較する。
3. **トップ初訪問で記事を選べるようにする。** 全面演出の待機を外し、最新号と実機レビューの題名を一つずつ出す。既存の週刊タグへ案内し、スマホ幅で待たずに各記事に入れるか、公開後に両導線が使われたかを確認する。
4. **次号をterminalの1タスクで公開まで追う。** 取材・画像・公開の工数、締切、PR、本番反映を記録。関連する既存レビューへのリンクを1本試す。購入リンクは報酬関係を確認できたものから `sponsored` を付ける。

### 3か月（2027年3月まで）

1. **一覧から本文転送を外す。** カードに要る項目だけを渡し、15件の表示・絞り込み・タグ遷移を維持したまま、一覧HTMLとトップからの先読み量を比較する。
2. **既存レビュー1本を読者向けに改訂する。** FAQ・商品名・確認できた価格や在庫・更新日を本文と揃え、仕様表と共有ボタンも修正。公開記事で可視テキスト・JSON-LD・アクセシビリティを再検査する。
3. **週刊を購読できるようにする。** 既存タグに前後号とRSSを接続。サイトマップの公開条件を一本化し、非公開・一覧非掲載・通常公開の3ケースを検査する。検索除外したいdashboardはnoindexをクロール可能にする。
4. **4号分の作業記録で自動化の要否を決める。** 状態転記が繰り返されるならAを導入する。PR止まり・本番反映・取得失敗を試し、手書きメモと公開状態を保てることを確認する。

### 半年（2027年6月まで）

1. **週刊と長期使用記事の配分を決める。** 記事別の28日・90日の検索クリック、週刊からの遷移、制作時間を並べ、追記や比較記事に時間を割くテーマを選ぶ。
2. **計測と管理画面への投資を再評価する。** 定例集計を省力化できる場合にE、タスクと状況ノートでは解決できない具体的な操作がある場合にBを進める。それぞれ削減した手作業で評価する。
3. **読者・運営者の負担が測れた箇所だけ拡張する。** 初回表示の再測定と記事を探す操作の確認、CIの工程別時間を見て、動画読み込み・検索・サブシステム分離のうち必要なものを選ぶ。静的配信を継続する。
