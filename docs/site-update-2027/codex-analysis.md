# ざっくらぼ 1年目の総点検

2026年12月7日 ｜ 公開サイトとリポジトリ `2446368` を照合

**今月は、週刊から実機レビューへ読者を案内することと、初めて来た人がすぐに読めることに集中したい。** 週刊ガジェットニュースは4週続き、専用タグから全号を読める。一方、トップの初期表示にある記事リンクは直近の週刊3号で占められ、6本あるレビューは、おすすめタブか一覧を経由して探す構成だ。既存の連載と実機写真を入口で並べれば、毎週訪れる理由と、検索して長く読まれる理由の両方を示せる。[トップ](https://xyzack271.com/)・[記事一覧](https://xyzack271.com/reviews)・[週刊バックナンバー](https://xyzack271.com/tags/週刊ガジェットニュース)

**公開基盤は Next.js の静的エクスポートを継続し、投稿管理には terminal の既存プロジェクト・タスク・ノートを使う案を推す。** 公開サイトマップの21 URLは全件応答し、一覧の通信量や初回演出には今の構成で直せる箇所がある。運営側では「次に何を仕上げるか」と「読者がもう読めるか」の区別が先決だ。公開前後の照合を1企画で試してから管理画面への投資を決めたい。根拠は `next.config.ts:7`、`content/ideas/xiaomi-18-pro-series.md:13`、`content/posts/xiaomi-18-pro.mdx:10`、[公開サイトマップ](https://xyzack271.com/sitemap.xml)。

## 調査範囲と基準値

| 確認済み | 2026年12月7日の結果 |
|---|---|
| 記事の棚卸し | `content/posts/*.mdx` の frontmatter を実装と同じ条件で集計。24本中、公開かつ一覧掲載15本、非公開プレビュー9本、公開かつ一覧非掲載0本。掲載分はニュース7、レビュー6、イベントレポート1、お知らせ1。ニュース7本に週刊4号を含む。タグは20種類、1本だけに付くタグは10種類。判定は `lib/mdx.ts:46`、`lib/mdx.ts:66`。 |
| 発見できるURL | robots.txt は公開領域を許可しサイトマップを明示。XMLは固定6件＋記事15件。全21件を curl の GET でたどり最終HTTP 200を確認。週刊タグも200で4号を掲載している。これは取得できた件数であり、インデックス登録件数は未確認。[robots.txt](https://xyzack271.com/robots.txt)・[サイトマップ](https://xyzack271.com/sitemap.xml) |
| 公開HTML | トップ、一覧、BenQレビュー、12月5日号の4ページはすべて200。代表2記事は自己参照canonical、記事固有の説明・OG画像・大判Xカードを持ち、両カバーURLも200。BenQにはBlogPosting・BreadcrumbList・Review・FAQPage、週刊には前二者を確認。[BenQレビュー](https://xyzack271.com/blog/benq-screenbar-halo2-review)・[12月5日号](https://xyzack271.com/blog/gadget-weekly-2026-12-05) |
| 運用の検品 | `npm run check:posts` は24本を検査して成功、下書きに警告15件。Dell・Edifierのカバー欠落を含む。判定の差は `scripts/validate-posts.mjs:85`、対象例は `content/posts/dell-aw2725q-oled-review.mdx:8`、`content/posts/edifier-w60-review.mdx:11`。 |

**未確認**は Search Console の登録状況・検索クエリ・順位、GA4の管理設定・流入・PV、Xの実際の投稿成績、実機での操作とCore Web Vitals、ビルド時間、1号の制作時間。画面操作やビルドは行わず、HTTP応答、HTML、MDX、実行経路を調べた。以下の効果・工数は提案時の見込みである。

## 過去の改善案はどこまで進んだか

| 過去の指摘 | 現在の判定と根拠 |
|---|---|
| 7月の検品・テンプレート・CI整備 | **主要部分は導入済み。** タグ辞書、テンプレート、書き込み後フック、PRでの検品と画像ビルドがある。旧テスト記事は記事ディレクトリに無く、Affinity原本は `assets-src/cover/` にある。旧計画の下書きフォルダ案は11月に変更されたが、企画READMEに旧リンクが残る。`docs/improvement-plan.md:47`、`scripts/validate-posts.mjs:81`、`content/data/taxonomy.json:11`、`AGENTS.md:162`、`content/ideas/README.md:30`、`.github/workflows/validate.yml:34` |
| 9月のサイトマップとcanonical | **ギア詳細3件の誤掲載と、検査した記事のcanonical欠落は解消。** 旧ギアURL自体は現在も404だが、現行サイトマップに含まれず、一覧ページの `/gear` は200。サイトマップ生成の二重化は残る。`docs/blog-growth-roadmap.md:86`、`app/blog/[slug]/page.tsx:70`、`app/sitemap.ts:9`、`scripts/generate-sitemap.mjs:81`・[公開XML](https://xyzack271.com/sitemap.xml) |
| 初回演出・英語表示・タグの細分化 | **初回の待機は残る。** トップの説明・OG・一覧件数は日本語化済み。一覧はタグをジャンル・メーカー・形式・シリーズ等に分類。9月の「34タグ中28が1記事」から現在は20中10。日本語表示とタグ整理を一からやり直す必要性は低い。`docs/blog-growth-roadmap.md:87`、`components/OpeningAnimation.tsx:36`、`app/page.tsx:12`、`app/reviews/page.tsx:33`、`components/FilteredBlogList.tsx:65` |
| 内部リンク・更新日・計測 | **本文リンクには進展、更新日と導線計測は課題。** 11月21日号にはXiaomi記事の価格・比較・イベントへの3リンクがある。記事の更新日時は公開日固定。サイトコードで確認できたGA4は基本設定まで。管理画面側のイベントは未確認。`docs/blog-growth-roadmap.md:92`、`content/posts/gadget-weekly-2026-11-21.mdx:56`、`app/blog/[slug]/page.tsx:149`、`components/GoogleAnalytics.tsx:14` |

## A. 集客 ｜ 週刊で出会い、実機記事にたどり着く

1. **週刊タグを連載の定位置にする。** 4号分のURLがすでにあり、創刊号だけスラッグの先頭が `desk-gadget-weekly` でもタグなら漏れない。既存タグに「何をいつまとめるか」、最新号の主な話題、バックナンバーを載せ、トップと各号末尾から「週刊ガジェットニュースの全号」へリンクする。検索やXで個別号に直接来た人にも次の行き先ができる。新設の連載ページと同じ号一覧を二重管理する手間も省ける。`app/tags/[tag]/page.tsx:53`、`content/data/taxonomy.json:42`・[既存の週刊タグ](https://xyzack271.com/tags/週刊ガジェットニュース)
2. **既存記事へのリンクは、読者に次の疑問が生まれる段落に置く。** 一覧掲載15本のMDX本文で相対・同一ドメインの `/blog/<slug>` を検索すると、該当は11月21日号からXiaomi記事1本への3箇所。サイト共通の関連記事はカテゴリとタグで上位3本を出す。まず「充電器を持ち歩くときの大きさ」といった疑問が自然に続く箇所で、週刊・使い方記事から実測や写真のあるレビューへ1リンク置く。記事化後に情報が増えた週刊号にも追記する。レビュー自体は、BenQの取り付け写真・比較や、Satrayの比較表の型番・条件を優先して磨く。後者にはいまも「A社」「U社」が残る。`app/blog/[slug]/page.tsx:114`、`content/posts/gadget-weekly-2026-11-21.mdx:56`、`content/posts/benq-screenbar-halo2-review.mdx:109`、`content/posts/satray-mobilebattery-review.mdx:269`
3. **Xには号ごとの入口、再訪にはRSSを用意する。** X共有と縦横の投稿画像を作る手順はすでにある。告知文の先頭を日付だけで終えず、その号の目玉と読んで分かることを1件書く。運営者の告知URLだけに号を識別するUTMを付け、実際の流入を確認する。RSSは `/rss.xml`・`/feed.xml` がともに404で、調べたHTMLに購読用alternate、生成コードにもフィードを見つけなかった。新着全体の静的フィードを1本作り、各項目のURLを固定し、個別記事・連載一覧から購読できるようにする。初期対象は公開かつ一覧掲載の記事。購読人数は配信リクエスト数からは確定できない。`components/ShareMenu.tsx:71`、`.agents/skills/gadget-weekly/SKILL.md:18`、`lib/mdx.ts:66`・[12月5日号](https://xyzack271.com/blog/gadget-weekly-2026-12-05)・[RSS確認先](https://xyzack271.com/rss.xml)
4. **検索向けの記述を本文と整合させる。** BenQ記事のFAQはJSON-LDに4問あるが、その質問文はいずれも取得HTMLの読者向けテキストに現れない。レビュー対象名には記事タイトル、価格があると在庫には一律 `InStock` を出す。購入判断に役立つFAQは実際に読める形で載せ、表示する商品名・価格の確認時点を揃え、確認できない在庫情報は省く。実質的な追記をした記事だけ任意の更新日を記録し、画面・JSON-LD・サイトマップに同じ日を出す。リッチリザルトの表示可否は未確認。`content/posts/benq-screenbar-halo2-review.mdx:9`、`app/blog/[slug]/page.tsx:149`、`app/blog/[slug]/page.tsx:194`、`app/blog/[slug]/page.tsx:213`・[BenQレビュー](https://xyzack271.com/blog/benq-screenbar-halo2-review)

## B. デザインと読者体験 ｜ 最初の1画面と記事本文

| 面 | 実物で確認したこと | 提案と読み手にとっての利点 |
|---|---|---|
| トップ | 初訪問時は全面演出の解除まで3秒、その後0.8秒の終了演出。記事直訪にこの3秒待機はない。モバイル向けHeroは最小1画面、画像は先頭で高さ50vh。新着は日付順3本。`components/OpeningAnimation.tsx:36`、`components/GlobalUIController.tsx:11`、`components/Hero.tsx:27`、`components/Hero.tsx:115`、`app/page.tsx:37` | ロゴと青い配色は活かし、ナビと記事を初期HTMLから読める状態にする。狭い画面では写真より先に「今週のニュース」と「実機レビュー」を置き、各々に具体的な記事名を1本出す。初訪問・再訪とも、待機せずどちらかを選べることを確認する。 |
| 一覧 | 1列から3列に変わるカード、件数、タググループはある。20タグのボタン群がカードより先に並ぶ。絞り込みはコンポーネント内の状態で、選択の違いは主に色・クラスで表現する。`components/BlogList.tsx:26`、`components/FilteredBlogList.tsx:20`、`components/FilteredBlogList.tsx:44` | モバイルは「すべて・レビュー・週刊」を先に、残りは「詳しく絞り込む」に収める。継続的に共有したい条件には既存のタグURLを使う。トグルには選択状態を読み上げられる属性を付ける。戻る操作・キーボード・拡大表示でも同じ号を探せるか試す。 |
| 記事 | 横幅を制限した本文、目次、読了目安、端末幅に応じたカバーがある。現状はカバー・日付・共有の後にタイトル。BenQでは同じH1が2回、週刊では1回。目次は初期展開なので9件の話題を扱う12月5日号では本文前に多数の項目が並ぶ。`app/blog/[slug]/page.tsx:255`、`app/blog/[slug]/page.tsx:290`、`components/TableOfContents.tsx:19`、`content/posts/benq-screenbar-halo2-review.mdx:24`・[12月5日号](https://xyzack271.com/blog/gadget-weekly-2026-12-05) | スマホではタイトル→「誰向けか／何が分かったか」→写真の順を試す。MDX側の重複タイトルを外し、目次には章を優先して詳細を展開可能にする。週刊は既存の「今週のピックアップ」、レビューは取り付け条件や注意点へすぐ移れるかで判断する。 |

**速度で先に扱うのは、画像以外の転送と表示待ち。** 12月5日号のHTMLはローカル書体Keifontをpreloadする。配信されたTTFは展開後4,348,192バイト、同日の `curl --compressed` 取得で転送2,768,081バイト。見出し・ロゴの雰囲気を保ちつつ、先読み解除と必要字形に絞った書体の候補を比較する。また全ページの遷移ラッパーが初期 `opacity: 0` で、同号の配信HTMLにもその値がある。本文は初期表示し、動きを減らす設定で装飾を省けるようにする。実機でのLCP・INP・CLSや、各変更で何秒改善するかは未確認。`app/layout.tsx:7`、`components/Header.tsx:40`、`app/template.tsx:7`・[取得した書体](https://xyzack271.com/_next/static/media/keifont-s.p.377a877e.ttf)

## C. 構築方法 ｜ 静的配信を維持して転送とビルドを軽くする

- **記事は静的、必要な動的処理だけFunctionsへ。** 公開HTMLに本文・canonical・構造化データが入り、閲覧カウンターは別のAPIで動く。記事配信をMac miniの稼働に依存させる必要はない。現時点でSSRやCMSへの全面移行を正当化する配信障害・編集待ち時間は確認できていない。`next.config.ts:7`、`app/blog/[slug]/page.tsx:96`、`public/_routes.json:3`、`functions/api/views/[slug].ts:17`
- **一覧に渡すデータをカードが使う項目に絞る。** `getAllPosts()` は本文を含むオブジェクトを返し、一覧はそのままクライアントに渡す。公開 `/reviews` のHTMLは展開後427,908バイト、同日の圧縮転送110,919バイト。HTML内のクライアント向けデータにBenQ本文の冒頭を確認した。カードにはslug・題名・抜粋・日付・分類・画像などを渡せば足りる。同じ形をホームとタグでも使い、15件、並び順、絞り込みを保ったままHTML・転送量を比較する。`lib/mdx.ts:51`、`app/reviews/page.tsx:56`、`components/BlogList.tsx:40`、`app/tags/[tag]/page.tsx:73`・[公開一覧](https://xyzack271.com/reviews)
- **サイトマップの生成責任を一か所にする。** Next側は一覧掲載記事と固定3ページを集め、後段スクリプトは `published` を正規表現で判定し、固定6ページを含めて同じファイルを上書きする。公開かつ `listed: false` の記事が追加されると両者の結果が分かれる。現行仕様に沿って「一覧・RSS」「検索掲載可」「非公開プレビュー」の条件を明文化し、frontmatterのパーサーを共用する。検索掲載可の一覧非掲載記事はサイトマップに含め、週刊タグは連載の入口として追加。固定ページに毎ビルド当日を付ける方式は、内容に沿った更新日が取れるものに限定する。`app/sitemap.ts:9`、`scripts/generate-sitemap.mjs:24`、`scripts/generate-sitemap.mjs:40`、`scripts/generate-sitemap.mjs:81`、`lib/mdx.ts:49`
- **画像キャッシュとPR検証は活かす。** 元画像の圧縮・コミット済みWEBPの復元・PRでのビルドがある。追跡中の `public/**/*.WEBP` は1,892件。検品は同じベース名のキャッシュが1件あれば通るため、代表画像の実際の `srcset` が参照するファイルまで確認すると取りこぼしを減らせる。PRの検証は既にIndexNowを除外しており、通常のbuildコマンドには通知が含まれる。両方から共用できる検証コマンドを作り、通知は本番公開成功時だけに寄せる。画像の外部ストレージ移行は、CIのコピー・生成時間、1号あたりの増分容量を測ってから判断する。`scripts/optimize-source-images.mjs:12`、`scripts/setup-image-cache.mjs:25`、`scripts/validate-posts.mjs:48`、`package.json:6`、`.github/workflows/validate.yml:37`

## D. 運用 ｜ 週刊を続けながら長く読まれる記事を育てる

**調べる・書く・公開する流れはできている。** terminalの下書き、非公開MDX、公式情報の裏取り、X投稿の埋め込み、カバーと告知画像、校正、検品、PRまで手順がある。12月5日号は9件のX埋め込みを含む。毎週の記事数を増やす前に、1号につき「ネタ選定・裏取り」「本文・画像」「公開・告知」の所要時間を4号分だけ記録したい。繁忙週は主な話題を3件程度に絞る案を試し、出典確認の時間を確保する。`.agents/skills/new-post/SKILL.md:11`、`.agents/skills/gadget-weekly/SKILL.md:45`、`.agents/skills/gadget-weekly/SKILL.md:61`、`.agents/skills/publish/SKILL.md:34`・[12月5日号](https://xyzack271.com/blog/gadget-weekly-2026-12-05)

**月1回、既存レビューを1本選んで追記する。** 初回は実際に約1週間使ったと明記のあるBenQが候補。現在も使っていれば、モニターとの干渉や自動点灯の使い勝手など、初稿の疑問に同じ環境で答えられる。AI・開発は、今回の一覧軽量化が実装されたら「どこに本文が混入し、どれだけ減ったか」を実測付きで1本試せる。掲載の判断材料はオーナー自身の使用記録・写真・変更前後の出力とする。`content/posts/benq-screenbar-halo2-review.mdx:26`、`docs/blog-growth-roadmap.md:53`、`app/reviews/page.tsx:56`

| 毎月の判断 | 測り方の提案 |
|---|---|
| 何を追記するか | Search Consoleで直近28日と前28日の記事別・クエリ別の表示回数、クリック、CTRを確認。週刊とレビューを分け、表示はあるが読者の疑問に答え切れていないレビューを1本選ぶ。低母数の号は複数号をまとめる。 |
| 読者は次の記事に進めたか | GA4の既存イベントを先に確認。足りなければ本文・関連記事・トップからの記事選択を、出発slug・到着slug・位置で区別する。導線を表示したセッションのうちクリックのあったセッションを比較。購入リンクは記事・店舗・位置で分け、購入実績とは別に集計する。`app/blog/[slug]/page.tsx:114`、`components/GoogleAnalytics.tsx:14`、`content/posts/benq-screenbar-halo2-review.mdx:43` |
| どの告知・頻度を続けるか | 週刊は号別UTMからの流入と、その後の別記事への遷移を集計する。公開本数と制作時間を横に置き、翌月に続ける施策を1つ選ぶ。D1の表示値は同じタブのセッション内でslugごとの再加算を抑える設計なので、流入元別の読者数にはGA4を使う。`components/ViewCounter.tsx:11`、`components/ViewCounter.tsx:22` |

## E. 投稿管理ダッシュボード ｜ 推奨はterminalのブログ用プロジェクト

**一番先に解くのは状態の食い違い。** Xiaomiの企画メモは `done` の直後に「非公開」と記し、同名の記事は公開済みでサイトマップに載っている。企画側が本文の状態まで手入力すると、公開後も古い表示が残る。terminalにはフォルダ別ノート一覧、期限付きタスク、プロジェクト別タスク集計、期間指定の予定APIがある。確認範囲はterminalのガイド・運用README・ルート定義までとし、実データ、APIの稼働・認証疎通は未確認。`content/ideas/xiaomi-18-pro-series.md:13`、`content/posts/xiaomi-18-pro.mdx:10`、`/Volumes/SSD/terminal/AGENTS.md:10`、`/Volumes/SSD/terminal/apps/server/src/notes/routes.ts:35`、`/Volumes/SSD/terminal/apps/server/src/app.ts:232`、同 `:391`、同 `:468`・[公開記事](https://xyzack271.com/blog/xiaomi-18-pro)

| 選択肢 | 編集の流れとの相性 | 維持費・弱点 |
|---|---|---|
| **terminalの既存プロジェクト＋ブログ状態の読み取り（推奨）** | 普段のノート・予定から「次の締切」「素材待ち」「確認待ち」へ進める。記事化後はslugとPRを参照する。 | 初回は手動のリンクで試せる。自動表示にはMac miniが読めるcheckoutと、どのブランチ・デプロイを見ているかの区別が要る。 |
| GitHub Issues／Projects | 企画をIssue、レビュー・公開作業をPRに結び付けやすく、共同編集者が増えた時に向く。 | 現在のノート・予定と二つの場所を開く。個人の素材や締切をどちらで更新するか決める必要がある。 |
| リポジトリの企画MD＋PRだけ | 既存の運用ですぐ始められ、差分が読める。少数の企画・PC中心なら軽い。 | 次の締切や素材待ちをファイル横断で拾う必要があり、現に公開表記の食い違いがある。`content/ideas/README.md:21` |
| ブログ内の既存 `/dashboard` を拡張 | ウィジェットのUIは既にある。 | 現状は端末側に設定を保存する個人用画面。共有の進行状態や非公開ノートを扱うには認証・サーバー側のデータ経路を追加することになり、既存のterminalと機能が重なる。`lib/dashboard/store.ts:73`、`lib/dashboard/store.ts:140`、`public/_routes.json:3` |

**最小構成。** terminalの「ブログ」プロジェクトに1企画1タスクを置き、次の作業、締切、下書きノートを持たせる。記事化時にslugとPRを一度ひも付ける。企画・締切はterminal、入稿後の本文と公開フラグはGit、公開完了は本番への反映を根拠にする。自動化する場合も、terminal側から必要なメタデータだけを読む。公開サイトから個人用APIに接続する経路は不要。既存のセッション記録用トークンはノート一覧の取得には使えない。`AGENTS.md:162`、`lib/mdx.ts:49`、`/Volumes/SSD/terminal/apps/server/src/app.ts:798`、`/Volumes/SSD/terminal/ops/README.md:5`

**受け入れ条件。** 次号1件を「下書き→入稿→PR確認待ち→公開済み」まで追い、別の端末からも次の作業と締切が分かること。非公開プレビューもHTTP 200になり得るので、URLが開けたことだけで公開扱いにしない。対象slugの本番反映と、公開フラグに対応するnoindex・プレビューバナーの解除を確かめる。Mac miniの停止・SSD未マウント・取得失敗時は前回の確認時刻と「未確認」を表示し、公開判定や元の本文を書き換えない。`app/blog/[slug]/page.tsx:70`、`app/blog/[slug]/page.tsx:240`、`/Volumes/SSD/terminal/AGENTS.md:55`

## 優先順位つきロードマップ

工数はオーナー1人での概算。各期間は上から優先し、集客効果は公開後に確かめる。3か月は2027年3月まで、半年は同年6月までを目安とする。

| 期限・順番 | やること | 効果の見込み | 工数の目安 | 確認方法 |
|---|---|---|---|---|
| 今月 ① | Search Console・GA4の基準値を取り、次号のX告知と本文リンク1本に計測を入れる | 次の改修を流入元と回遊で判断できる | 半日〜1日 | テストクリックが1回だけ記録され、号・位置・遷移先と分母を取り出せる |
| 今月 ② | トップの全面待機を外し、最新号・実機レビューへの2つの入口を常時表示する | 初訪問者の選択を早め、週刊以外の記事も発見しやすくする | 1〜2日 | スマホ幅・初回・再訪・動きを減らす設定で、待機なしで両記事に進める。変更前後のトップ経由の遷移を比較 |
| 今月 ③ | 既存の週刊タグを全号への入口にし、関連するレビューを1本追記。terminalで次号1件を手動管理する | 再訪導線を作り、編集負荷と管理の重複を把握できる | 1〜2日＋号ごと約10分の記録 | 創刊号を含む全号へ到達。本文リンクのクリック、作業時間、公開状態と本番の一致を確認 |
| 3か月 ① | 一覧の本文転送を外し、書体の先読みと全ページの初期透明表示を改善する | 携帯回線で本文・カードが早く使える見込み | 1〜3日 | 同じページ・圧縮条件でHTMLと書体の転送量を再測定。実機の初回表示を比較し、取得可能ならモバイルのCWVも記録 |
| 3か月 ② | サイトマップ生成を一本化し、更新日・FAQ・在庫を整合。RSSを静的生成する | 検索向け記述を正確に保ち、次号を購読できる | 2〜4日 | 公開・一覧非掲載・非公開の各条件でXMLを検査。RSSリーダーに新号が1回だけ現れ、代表レビューの可視FAQとJSON-LDが一致する |
| 3か月 ③ | 4号分の制作時間を見て通常号と短い号の配分を決め、必要ならterminalに読み取り一覧を追加する | 締切・素材待ちの確認と二重入力に費やす時間を減らす | 振り返り1時間、一覧追加は1〜3日 | 次の締切と作業を一画面で選べる。プレビューと本番を区別し、データ取得失敗でも状態を誤更新しない |
| 半年 ① | 反応のあるテーマで長期使用レビューまたは改善記録を積み上げ、週刊から相互に案内する | 速報の翌週以降も検索・再訪の入口が残る | 月1本、1本半日〜2日 | 追記後28日・90日の記事別検索クリック、週刊からの遷移、1本あたり工数を比較。母数が小さい場合は判断を保留 |
| 半年 ② | CI時間・画像増分・編集工数を棚卸しし、次の基盤投資を決める | 効果の小さい移行を避け、時間を記事制作へ戻せる | 半日 | 直近数号でビルドの遅い工程と編集の待ち工程を特定。現構成の継続・画像配信の変更・管理画面拡張から、実測上の課題に合うものを選ぶ |
