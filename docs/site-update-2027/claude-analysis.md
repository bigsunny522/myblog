# ざっくらぼ 1年目の総点検(Claude Code の分析)

作成: 2026-12-07 / Claude Code(Opus 5.5)。Codex の分析(`codex-analysis.md`)とは独立に書き、あとで相互レビューする。

## 0. 前提と確かめた方法

| 確認したもの | 方法 |
|---|---|
| リポジトリの現状 | `main` 相当(2446368)のコードを読んだ。2026-09-08 の `blog-growth-roadmap.md` の課題を1件ずつ照合 |
| 公開サイト | `curl` で `/`・`/sitemap.xml`・`/robots.txt`・`/rss.xml`・記事ページを取得(2026-12-07) |
| 速度 | Lighthouse 12.2.1(ローカルの Chrome、モバイル想定の既定スロットリング)でトップと BenQ 記事を計測。PageSpeed Insights API は日次上限で使えなかった |
| terminal | `/Volumes/SSD/terminal` の docs・API ルートを読んだ(書き込みなし) |

**未確認**: Search Console・GA4・AdSense の実数値(PV・検索クエリ・CTR)、実ユーザーの Core Web Vitals(CrUX)。以下の「効果」はすべて見込みであり、数値の裏付けはない。

## 1. 現状の要約

- 公開記事 15 本(レビュー 6・ニュース 6・イベント 1・お知らせ 1 など)、非公開の書きかけが 9 本
- 投稿ペースは 2026-10 まで月 1〜2 本、2026-11 からの連載「週刊ガジェットニュース」で週 1 本になった
- 2026-09 の課題のうち、サイトマップの 404・「Testing displaying」・英語の説明文・canonical は解消済み。**初回演出・`dateModified` 固定・薄いタグページ・購入リンクの計測なしは残っている**
- 執筆パイプライン(terminal のノート → `/new-post` `/gadget-weekly` → `/publish`)と機械検品(`check:posts`)は整っている。**弱いのは「読まれる側」— 速度、入口、再訪の仕組み、計測**

## 2. 最大の問題: ページが重い(全ページ共通)

Lighthouse(モバイル想定)の結果:

| ページ | Performance | LCP | CLS | 転送量 |
|---|---|---|---|---|
| トップ | 36 | 27.0 秒 | 0.58 | 5.8 MB |
| BenQ 記事 | 58 | 28.0 秒 | 0 | 7.1 MB |

転送量の内訳(上位):

| サイズ | ファイル | 原因 |
|---|---|---|
| 2,695 KiB | `keifont…ttf` | `app/layout.tsx:7` の `localFont`(元ファイル 4.3MB)。既定で preload され**全ページで読み込む**。使っているのはヘッダーのロゴと初回演出だけ |
| 806 KiB | `/images/main/skyblue.png` | 1667×1667 の PNG を favicon・apple-touch-icon・既定 OG 画像に使っている(`app/layout.tsx:27,44,46`)。OG では 1200×630 と申告しているが実際は正方形 |
| 179 KiB | gtag.js | GA4 |
| 168 KiB | AdSense | `<head>` で全ページに読み込み |
| 他 | Google Fonts の LINE Seed JP | `<link rel="stylesheet">` で描画をブロック |

加えて、トップは `OpeningAnimation`(3 秒+0.8 秒)の間ヘッダーを隠し、`h1` が 2 つある。`app/template.tsx` は全ページを framer-motion の遷移で包んでいる。

**効果の見込み**: ロゴを SVG(またはサブセット化した数 KB の WOFF2)にし、favicon を小さな PNG/SVG に替えるだけで、転送量はおおむね 3.5MB 減る。Lighthouse の LCP 値は低速回線の模擬なので実ユーザーより悪く出るが、フォント 2.7MB が全ページの描画を遅らせている事実は変わらない。**最初の1手として最も費用対効果が高い。**

## 3. 集客(人に見つけてもらう)

### 3.1 検索

- レビュー記事は製品名で検索される。現状の構造化データは `itemReviewed.name` が記事タイトルになっており(`app/blog/[slug]/page.tsx:194-205`)、`availability` も常に `InStock`。**製品名を frontmatter に持たせて正しく出す**
- `dateModified` が `date` 固定。追記・価格更新をしても検索エンジンに伝わらない。`updated` フィールドを足し、画面・JSON-LD・sitemap の `lastmod` を揃える
- 記事 1 本だけのタグページが 10 個ある(BenQ・CIO など)。2 本未満のタグページは `noindex` にし、ブランドタグはカテゴリの下位として整理する
- サイトマップの生成元が 2 つ(`app/sitemap.ts` と `scripts/generate-sitemap.mjs`)。後者が上書きしているので前者を消す
- 購入リンクに `rel="sponsored"` がない(`components/MDXComponents.tsx:270-281`)。アフィリエイトリンクには付けるのが Google の指針

### 3.2 フィード・SNS・再訪

- **RSS がない**(`/rss.xml` `/feed.xml` とも 404)。週刊連載を始めたなら、Feedly などで追える入口は必須。静的エクスポートでもビルド時に `out/feed.xml` を書き出せる
- **連載のページがない**。週刊ガジェットニュースはタグページでしか見られず、#01 だけスラッグの形が違う(`desk-gadget-weekly-2026-11-14`)。`/series/gadget-weekly` を作り、記事内に「前の号/次の号」を連載内で出す
- OG 画像は元画像をそのまま使っている(BenQ 記事は 4.3MB の PNG)。X のカードで読み込みに失敗しやすい。記事ごとの OG 画像を 1200×630 の JPEG で用意する(`/gadget-weekly` は X 用画像を既に作っているので、それを OG にも使う)
- Google Discover を狙うなら `max-image-preview:large` の robots メタと 1200px 以上の画像が要る。ガジェットニュースは Discover と相性が良い

### 3.3 コンテンツの配分

週刊ニュースは「続ける習慣」と SNS には効くが、検索では大手メディアに勝ちにくく、1 週間で価値が下がる。検索から長く読まれるのは次の 3 種類:

1. **実機レビューとその後レビュー**(ScreenBar・MOONDROP など手元の製品の長期使用記)
2. **比較・選び方**(「〇〇円以下のモバイルバッテリー」など、手持ちのレビューを束ねる)
3. **AI・開発ノート** — このブログ自体が「Claude Code と Codex で設計・実装・レビューを分担して運営している」珍しい実例。2026-09 のロードマップで挙がった AI 分野は、**この運営の仕組みそのものを書くのが一番強い**(他人に書けない一次情報)

提案する配分: 週刊ニュース(毎週)+ 月 2 本の長く読まれる記事(レビュー/比較/AI 運営記)。非公開の 9 本は「仕上げる / 捨てる」をはっきり決める(`dell-aw2725q-oled-review` は `recommended: true` のまま非公開)。

## 4. デザイン・読者体験

- **トップ**: 演出をやめ、最初の画面で「最新号の週刊ニュース」「人気のレビュー」「カテゴリ(レビュー/ニュース/AI・開発)」に入れるようにする。今は Hero → 最新3件/おすすめ3件 → ギアだけで、記事が増えるほど埋もれる
- **記事ページ**: 画面上のパンくず、著者ボックス(誰がどう使って書いたか。E-E-A-T)、連載内の前後リンク、レビュー冒頭の「向く人・向かない人」の要約ボックス
- **一覧**: タグの絞り込みだけで検索がない。15 本の今は不要だが、50 本を超えたら Pagefind(静的サイト向け全文検索、ビルド時に索引を作る)を入れる
- **アクセシビリティ**: BenQ 記事で `color-contrast`・`definition-list`・`label-content-name-mismatch` が不合格(Lighthouse)

デザインの方向性そのもの(配色・フォント)は `brand-design` の仕様に合わせて維持し、作り直しはしない。変えるのは「重さ」と「入口の数」。

## 5. 構築方法

**Next.js の静的エクスポート + Cloudflare Pages は続けてよい。** 記事数・更新頻度に対して十分で、乗り換えの利益がない。直すのは次の点:

- **ブログと無関係なものを分ける**: `/dashboard`(react-grid-layout・swapy)、`/tools/image-editor`(exifr)、`/portfolio` は依存とビルド時間を増やし、`/dashboard` は robots.txt で止めているだけで noindex がない。別リポジトリ(または別の Pages プロジェクト)に移すか、少なくとも noindex を付ける
- **クライアント JS を減らす**: `app/template.tsx` の全ページ遷移アニメーション、ヘッダーの framer-motion。Lighthouse で未使用 JS 約 250KB
- **IndexNow が `npm run build` に入っている罠**: ローカル検証で走らせてはいけないビルドは事故の元。`build`(CI 用)と `build:local`(IndexNow なし)に分け、`/publish` は後者を使う
- **元画像の重さ**: `public/images` 99MB。mp4 2 本(8.4MB・6.1MB)と PNG カバーが大きい。動画は H.264 の低ビットレート版+ポスター画像に、カバーは JPEG に

## 6. 運用

- **計測を回す**: Search Console と GA4 を週 1 回見る。見る数字を固定する — 検索クリック数(記事別)、表示回数の伸び、購入リンクのクリック数(GA4 イベントを足す)、X からの流入
- **公開後の手順を `/publish` に足す**: X 投稿文の用意、OG 画像の確認、(一覧に載るまでの)インデックス確認
- **四半期ごとのリライト**: 検索クリック上位 3 本に価格・後日談を追記し、`updated` を更新する
- **連載のスラッグを固定**: `gadget-weekly-YYYY-MM-DD` に統一(#01 はリダイレクトを `_redirects` で張るか、そのまま残す)

## 7. 投稿管理ダッシュボード

### 選択肢の比較

| 案 | 中身 | 良い点 | 弱い点 |
|---|---|---|---|
| A. terminal に状況ノートを送る | myblog 側のスクリプトが frontmatter・`gh pr list` を読み、`ブログ/状況` ノートを `/api/notes/upsert` で上書き | terminal のコード変更ゼロ。今日から作れる。スマホで読める | 表示はただの Markdown。グラフや操作はできない |
| B. terminal にブログ画面を作る | terminal に読み取り専用 API と画面(ネタ→下書き→非公開→PR→公開のボード)を追加。同じ Mac mini なので myblog のファイルを直接読める | 一番使いやすい。連載の起動(`/gadget-weekly` のルーチン)とも同じ場所 | terminal 側の仕様書・実装が要る。検索データの取り込みは認証の準備が要る |
| C. GitHub Projects/Issues | 記事 1 本 = Issue でカンバン管理 | 無料・PR と自動で結び付く | 下書きは terminal にあるので置き場所が二重になる |
| D. Git ベースの CMS(Keystatic・TinaCMS・Decap) | ブラウザから MDX を編集する管理画面 | 手で書く人には便利 | 執筆は Claude Code が担当しているので出番がない。依存が増える |
| E. 分析は Looker Studio | Search Console と GA4 を無料でつないだレポート | コードなしで今日から。スマホで見られる | 投稿の状況とは別の場所 |

### 推奨

**「投稿の状況は terminal、数字は当面 Looker Studio」の 2 段構え。**

1. **今すぐ(A + E)**: myblog に `scripts/push-status.mjs` を作り、`/publish` と `/gadget-weekly` の最後で実行して `ブログ/状況` ノートを更新する。ノートには、非公開の記事一覧(書きかけの日数つき)、開いている PR、今週の連載の状態、公開済み記事の `updated` が古い順を載せる。数字は Looker Studio のレポートを作り、そのリンクをノートに貼る
2. **使ってみて足りなければ(B)**: terminal 側に「ブログ」画面を仕様化する。中身は A のノートで実際に見ていた項目だけにする(先に作り込まない)。Search Console の数字は、Mac mini 上のサービスアカウントで週 1 回取り込む

C・D は採らない(置き場所が二重になる/使う人がいない)。ブログ内の `/dashboard` は投稿管理とは無関係のウィジェットボードで、公開サイトに管理機能を置くのは避けたいので、これを流用しない。

## 8. ロードマップ(優先順)

| 時期 | 項目 | 効果の見込み | 工数感 | 確かめ方 |
|---|---|---|---|---|
| 今月 | ① 重さの解消(keifont 撤去・favicon 縮小・初回演出の撤去・Google Fonts の読み込み方) | 大(全ページ) | 小 | Lighthouse で転送量 < 1.5MB、トップの CLS < 0.1 |
| 今月 | ② RSS と連載ページ、OG 画像の軽量化 | 中(SNS・再訪) | 小 | `/feed.xml` が 200、X のカード表示 |
| 今月 | ③ 計測の準備(購入リンクの GA4 イベント・`rel="sponsored"`・Looker Studio) | 中(判断材料) | 小 | GA4 のリアルタイムでイベントが出る |
| 今月 | ④ `ブログ/状況` ノートの自動更新 | 運用 | 小 | terminal でノートが更新される |
| 3 か月 | ⑤ SEO の整理(`updated`・Review の製品名・薄いタグの noindex・サイトマップ一本化) | 中 | 中 | リッチリザルトテストが通る、Search Console のエラー 0 |
| 3 か月 | ⑥ トップと記事ページの導線(カテゴリ入口・パンくず・著者ボックス・連載内の前後) | 中 | 中 | 回遊率(GA4)を前後で比べる |
| 3 か月 | ⑦ 長く読まれる記事を月 2 本(その後レビュー・比較・AI 運営記)。書きかけ 9 本の仕分け | 大(検索) | 継続 | Search Console の記事別クリック |
| 半年 | ⑧ ブログ外の機能(dashboard・画像エディタ・portfolio)を分離、ページ遷移アニメの撤去 | 小〜中 | 中 | ビルド時間・依存数 |
| 半年 | ⑨ terminal のブログ画面(④で足りなければ) | 運用 | 中〜大 | — |
| 半年 | ⑩ 記事が 50 本を超えたら全文検索(Pagefind) | 小 | 小 | — |
