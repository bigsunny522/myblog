# spec: SEO の続き(更新日の表示・OG 画像の URL・一覧ページの説明文)

`docs/spec-seo-fixes.md` の続き。同じブランチ `feat/seo-fixes`(PR #27)に積む。

## 背景

1. **更新日が画面に出ていない** — `spec-seo-fixes` で frontmatter の `updated` を構造化データ(`dateModified`)に使うようにしたが、記事ページには公開日しか表示していない(`app/blog/[slug]/page.tsx:285` の `<time>{post.date}</time>`)。Google は、構造化データの日付と画面に見える日付がそろっていることを推奨している。`<time>` に `dateTime` 属性もない
2. **外部 URL のカバー画像で OG 画像が壊れる** — `app/blog/[slug]/page.tsx:65` と `:143` が `${baseUrl}${post.coverImage}` と連結しているため、`coverImage` が `https://images.unsplash.com/...` だと `https://xyzack271.comhttps://images.unsplash.com/...` になる。該当する3記事は今は非公開だが、公開すると OGP と JSON-LD の画像が壊れる。また、存在しないパスが書かれていても画面側(`resolveCover`)はフォールバックするが、OG 画像はそのまま壊れた URL を出す
3. **一覧ページの説明文が短い** — `/reviews` は「最新のガジェットレビューとニュース一覧」、タグページは「「◯◯」に関する記事の一覧です。」だけで、検索結果に出る文として情報が少ない

## 変更対象

触るファイル:

- `app/blog/[slug]/page.tsx` — 更新日の表示、OG 画像 URL の作り方
- `app/reviews/page.tsx` — description の文言
- `app/tags/[tag]/page.tsx` — description の文言

触らないファイル:

- `lib/mdx.ts` / `lib/site.ts` / scripts — 前回の変更で足りている
- `content/posts/**` — 外部 URL のカバー画像をローカルに移す作業はしない(対象外)
- `app/gear/page.tsx` ほか — 説明文は今のままでよい

## 仕様

### 1. 更新日の表示(`app/blog/[slug]/page.tsx`)

285 行目付近のメタ情報の行を次のようにする:

- 公開日: `<time dateTime={post.date}>{post.date}</time>`
- `post.updated` があり、かつ `post.updated !== post.date` のときだけ、公開日の直後に
  `<span className="mx-2">•</span>` と `<span>更新 <time dateTime={post.updated}>{post.updated}</time></span>` を足す
- 日付の書式(`YYYY-MM-DD`)・色・サイズは今のまま。新しいクラスやスタイルは足さない
- `updated` がない記事の見た目は、変更前と完全に同じ(`dateTime` 属性が増えるだけ)

### 2. OG 画像の URL(`app/blog/[slug]/page.tsx`)

ファイル内に関数を1つ足し、65 行目と 143 行目の `ogImage` をこれで作る:

```ts
// OGP・JSON-LD 用の絶対 URL。外部 URL はそのまま、ローカルは存在確認してから baseUrl を付ける
function resolveOgImage(src: string | undefined, baseUrl: string): string {
  const trimmed = src?.trim();
  if (trimmed && /^https?:\/\//.test(trimmed)) return trimmed;
  return `${baseUrl}${resolveCover(trimmed)}`;
}
```

- `resolveCover` は既存の関数(24〜33 行目)をそのまま使う。中身は変えない
- 65 行目と 143 行目の `'/images/main/skyblue.png'` の直書きはこれでなくなる(`FALLBACK_COVER` に寄る)

### 3. 一覧ページの説明文

`description` は `metadata` 本体・`openGraph`・`twitter` の3か所とも同じ文にする。

- `app/reviews/page.tsx`:
  `ざっくらぼの記事一覧。イヤホン・充電器・モニターなどのガジェットレビュー、週刊ガジェットニュース、イベントレポートを新しい順に掲載しています。`
- `app/tags/[tag]/page.tsx`: タグの記事数を入れる
  - `generateMetadata` の中で `getAllPosts()` を呼び、`post.tags?.includes(decodedTag)` の件数を数える(ページ本体の絞り込みと同じ条件にする。本体の条件が違えばそちらに合わせる)
  - 文: `「${decodedTag}」タグの記事一覧(${count}件)。ざっくらぼで公開しているガジェットのレビューやニュースを新しい順に紹介しています。`
  - 丸括弧は全角ではなく半角 `()` で、前後にスペースを入れない(例: `一覧(3件)。`)

## 受け入れ条件

実装担当が確かめるもの:

- [ ] `npx tsc --noEmit` が通る
- [ ] 変更した3ファイルに `npx eslint` の新しい指摘がない(`npx eslint app/reviews/page.tsx "app/tags/[tag]/page.tsx" "app/blog/[slug]/page.tsx"`。変更前から出ている指摘があれば、それと区別して報告する)
- [ ] `grep -n "skyblue.png" "app/blog/[slug]/page.tsx"` の結果が `FALLBACK_COVER` の定義の1行だけ

Claude Code 側で確かめるもの(ネットワークが要るため):

- [ ] `npx next build` が通る
- [ ] 公開記事(`updated` なし)の HTML で、`<time dateTime="YYYY-MM-DD">` があり、「更新」の表示がない
- [ ] 一時的に `updated` を足した記事で「更新 YYYY-MM-DD」が出る(確認後に戻す)
- [ ] 一時的に `published: true` にした Unsplash カバーの記事で、`og:image` と JSON-LD の `image` が `https://images.unsplash.com/...` のまま出る(確認後に戻す)
- [ ] `out/reviews.html` と `out/tags/<タグ>.html` の `<meta name="description">` が新しい文で、タグは件数が入っている

## 対象外

- 外部 URL・`/images/cover/` のカバー画像を `/images/posts/<slug>/cover.jpg` に移す作業(記事側の作業)
- OG 画像の `width: 1200, height: 630` の宣言を実寸に合わせること
- `/gear` など他ページの説明文
- 日付の書式を「2026年12月2日」形式などに変えること

## 想定される落とし穴

- `resolveCover` は `fs.existsSync` を使う。サーバーコンポーネント(ビルド時)でしか動かないので、`generateMetadata` とページ本体から呼ぶのは問題ないが、クライアントコンポーネントには持ち込まない
- `decodeURIComponent` はすでに `resolveCover` の中にある。`resolveOgImage` 側で二重にデコードしない
- タグページの `tag` パラメータはエンコード済みで来ることがある。件数は `decodedTag` で数える
