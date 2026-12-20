---
name: gadget-weekly
description: 連載「週刊ガジェットニュース」の1号を作る。terminal のノートの下書きからネタを選び、裏取り・X の投稿の埋め込み・記事化・カバー画像・X 投稿用画像(縦横)の作成までを行う。「今週のガジェットニュースを書いて」「週刊ガジェットニュースを作って」「/gadget-weekly」と言われたら使う。公開は /publish に引き継ぐ。
tools: Read, Write, Edit, Glob, Grep, Bash, WebSearch, WebFetch
---

# /gadget-weekly

連載「週刊ガジェットニュース」の1号を、下書きのノートから記事にする。連載の決まり(スラッグ・タイトル・サブタイトル・タグ)は `docs/writing-guide.md` の「連載「週刊ガジェットニュース」」、記事の構成と書き方の決まりは `templates/gadget-weekly.mdx` の冒頭コメントにある。**このスキルを始めたら、まずその2つを読む。**

引数で号の日付を指定してよい(例: `/gadget-weekly 2026-12-05`)。なければ今日の日付を号の日付にする。対象期間は号の日付までの7日間(例: 11月28日号なら 11月22日〜28日)。

## 成果物

| もの | 置き場所 |
|---|---|
| 記事 | `content/posts/gadget-weekly-YYYY-MM-DD.mdx`(`published: false`) |
| カバー画像 | `public/images/posts/gadget-weekly-YYYY-MM-DD/cover.jpg`(2400x1350) |
| X 投稿用画像(縦・横) | Google ドライブ「AI生成物/YYYY-MM/」に `myblog_週刊ガジェットニュースNN_X投稿画像.png` と `..._横.png` |

**X 投稿用画像を忘れない。** 記事とカバーだけで終わらせない。

## 手順

### 1. 下書きと前号を読む

- 下書き: `~/terminal-data/vault/notes/ブログ/下書き/【下書き】週刊ガジェットニュース YYYY-MM-DD.md`(読むだけで書き換えない)。見つからなければ `ls` で近い日付を探し、なければユーザーに聞く
- 前号: `ls content/posts/gadget-weekly-*.mdx` の最新。号数(`#NN`)を1つ進め、前号で扱った製品は外すか一言触れるだけにする

### 2. ブランチを作る

```bash
git status --porcelain   # 汚れていたら止めて聞く
git fetch origin main
git checkout -b post/gadget-weekly-YYYY-MM-DD origin/main
mkdir -p public/images/posts/gadget-weekly-YYYY-MM-DD
```

### 3. ネタを選ぶ

下書きから 8〜10 件を選ぶ。選び方:

- **国内で発売・発表されたものを優先する**。海外だけの話題は、国内に関係するときだけ入れる
- 分野(スマートフォン / デスク周り / ウェアラブル・オーディオ / XR / セール / 安全情報 など)が偏らないようにする
- 似た製品(同じ週の軽量マウス2機種、同じ機能のスマホ2機種など)は1項目にまとめる
- 目玉を1つ決める(サブタイトルと X 画像の強調カードに使う)

### 4. 裏取りする

下書きの数字はそのまま使わない。1件ずつ確かめる。

- 価格・発売日・主なスペックを、メーカー公式か大手媒体の記事で確かめる。**2つの情報源で食い違って解決できないものは記事から外す**
- 下書きと違っていたら、記事は正しい値で書き、最終報告に「下書きとの差異」として残す
- 出典の記事タイトルは原文のまま書く。ページの `<title>` で確かめる:
  ```bash
  curl -sL -A "Mozilla/5.0" --max-time 15 "<URL>" | grep -o '<title[^>]*>[^<]*\|og:title" content="[^"]*' | head -2
  ```
  文字化けしたら `iconv -f shift_jis -t utf-8` を挟む
- 検索結果のページや個人ブログより、メーカー・大手媒体の記事を出典にする

### 5. X の投稿を集める

各項目に1つ以上、`<XPost id="..." />` で埋め込む投稿を探す。

- メーカー公式・販売店のアカウントを優先する(例: `@ASUSROGJP` `@RazerJP` `@XiaomiJapan` `@sony_jpn`)。なければ大手媒体のアカウント
- 投稿 ID から投稿日を出して、出典の「X の投稿（M月D日）」に使う。推測で日付を書かない:
  ```bash
  node -e 'const id=BigInt(process.argv[1]);console.log(new Date(Number((id>>22n)+1288834974657n)).toLocaleString("ja-JP",{timeZone:"Asia/Tokyo"}))' <投稿ID>
  ```

### 6. 記事を書く

`templates/gadget-weekly.mdx` をコピーして書く。冒頭のコメントブロックは消す。

- 構成・書き方の決まりはテンプレートの冒頭コメントに従う(導入 → 今週のピックアップの表 → 分野ごとの節 → 今後の予定 → 今週のまとめ)
- 各項目は「本文 → XPost → 感想 → **価格** / **発売日** → `<BuyLinks>` → **出典**」
- 購入先リンク(`<BuyLinks title="製品名">`)は、発売済み・予約受付中・先行販売中の製品に付ける。基準は Amazon・楽天・公式ストア(Makuake・キャリアなど公式の販売先を含む)。見つからない販売先は載せない
  - Amazon は `https://www.amazon.co.jp/dp/<ASIN>?tag=xyzack2710d-22`(既存記事と同じアソシエイトタグ)。ASIN はメーカーの発表や検索で確かめ、別モデル・海外版(英語配列など)と取り違えない
  - 楽天は、オーナーのブラウザ(Claude in Chrome)で楽天アフィリエイトの「URLを入力してリンクを作成」に商品ページの URL を入れて作る。店ごとに ID が変わるので、既存リンクの ID を使い回さない。定価より大きく高い転売の出品や、サイズ違いなど特定の型にしか合わない出品は載せない
  - Claude in Chrome では amazon.co.jp を開けず、Web 検索でも新製品の ASIN は見つかりにくい。`curl`(ブラウザの User-Agent と `Accept-Language: ja-JP` を付ける)で `https://www.amazon.co.jp/s?k=<製品名>` を取得し、結果の `data-asin` と商品名から探す。候補は `/dp/<ASIN>` のページで商品名・価格・販売元を確かめる(Amazon Global Store の海外版は載せない)
- タグは `content/data/taxonomy.json` にある値だけを使う(ジャンル + `ニュース` + `週刊ガジェットニュース`)
- 太字を閉じ括弧で終わらせない。`()` の補足を1文に2つ以上入れない(`docs/writing-guide.md`)

### 7. カバー画像を作る

`brand-design` スキル(`~/.claude/skills/brand-design/SKILL.md`)を読んでから作る。`templates/gadget-weekly-cover.html` を scratchpad にコピーし、`.issue-no` / `.issue-date` / `.period` / `.topics` の3行を書き換え、テンプレート冒頭のコメントのコマンドで書き出す。出力は `public/images/posts/gadget-weekly-YYYY-MM-DD/cover.jpg`。書き出した画像を開き、はみ出しがないか見る。

### 8. X 投稿用画像を作る

`templates/gadget-weekly-x.html` を scratchpad にコピーし、`<script id="issue">` の JSON だけを書き換える。

- `items` は 8 件まで。1件目が目玉で、強調表示になる
- `chip` は英大文字の分野ラベル(`PHONE` `MONITOR` `MOUSE` `KEYBOARD` `WEARABLE` `AUDIO` `XR` `SALE` `SAFETY` など)
- `name` は製品名、`note` は特徴を一言、`meta` は価格・発売日(無ければ空文字)

テンプレート冒頭のコマンドで、縦(`#v`、1080x1350)と横(`#h`、1200x675)の2枚を2倍で書き出す。両方を開いて確かめてから、Drive の「AI生成物/YYYY-MM/」に置く。Drive の検索で上がったことを確かめ、リンクを最終報告に書く。

### 9. 確認してコミットする

```bash
npm run check:posts   # この時点では「WEBP キャッシュが見当たりません」の警告だけが出るのが正常
```

`npm run dev` で `http://localhost:3000/blog/gadget-weekly-YYYY-MM-DD` を開き、XPost の数だけ埋め込みが表示されていることを確かめる:

```bash
curl -s localhost:3000/blog/gadget-weekly-YYYY-MM-DD | grep -o 'tweet-container-module__[A-Za-z0-9_]*__root"' | wc -l
```

```bash
git add content/posts/gadget-weekly-YYYY-MM-DD.mdx public/images/posts/gadget-weekly-YYYY-MM-DD/cover.jpg
git commit -m "post: 週刊ガジェットニュース #NN(YYYY-MM-DD)を書く"
```

### 10. 報告する

日本語で、次をまとめる:

- 記事のパス、ローカルの確認 URL(`npm run dev` 中なら同じ Wi-Fi のスマホ用に `Network:` の URL も)
- カバー画像・X 投稿用画像(縦・横)の Drive のリンク
- 選んだネタの一覧と、外したネタとその理由
- 下書きとの差異(訂正した数字など)
- 次にやること(確認後に `/publish`)

公開(`published: true`・PR・マージ)はこのスキルではしない。ユーザーの指示を待って `/publish` を使う。

## 注意

- 「サーバーを公開して」「Server の公開」は、ローカルの開発サーバー(`npm run dev`)を起動して確認できるようにすること。記事の公開(`/publish`)と取り違えない
- `/publish` の `npx next-image-export-optimizer` は、この号と関係ない記事の WEBP を消すことがある。コミットするのは、この号の WEBP と `next-image-export-optimizer-hashes.json` のこの号の行だけにする
- push が 403 で失敗したら、`gh auth status` の有効アカウントがリポジトリの持ち主と違っていないか確かめる
