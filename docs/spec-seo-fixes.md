# spec: SEO の修正(更新日・sitemap の一本化・運営者の構造化データ)

## 背景

2026-12-02 に SEO の現状を調べた。基本(title / description / canonical / OGP / BlogPosting・BreadcrumbList の JSON-LD / noindex / robots.txt / IndexNow)は揃っているが、次の3点が弱い。

1. **記事の更新日が出せない** — `app/blog/[slug]/page.tsx:151` で `dateModified: post.date` と公開日をそのまま入れている。frontmatter に更新日の項目がなく、記事を直しても Google に更新が伝わらない
2. **sitemap の生成元が2つある** — `app/sitemap.ts`(next build が `out/sitemap.xml` を出す)と `scripts/generate-sitemap.mjs`(postbuild で同じファイルを上書き)。実際に使われているのは後者だけで、`app/sitemap.ts` はデッドコード。さらに後者は
   - 固定ページの `lastmod` が毎回ビルド日になる(中身が変わっていなくても「更新された」と伝わる)
   - タグページ `/tags/<tag>` が入っていない
   - 記事の `lastmod` が公開日のまま
3. **運営者の情報が弱い** — BlogPosting の `author.url` がサイトのトップで、`sameAs`(X・YouTube)がない。publisher のロゴが SVG(Google はラスター画像を推奨)。サイト全体の `WebSite` / `Organization` の JSON-LD がない

## 変更対象

触るファイル:

- `lib/mdx.ts` — `BlogPost` に `updated?: string` を足し、frontmatter から読む
- `app/blog/[slug]/page.tsx` — `dateModified` と OGP の `modifiedTime` に更新日を使う。author / publisher を直す
- `app/page.tsx` — `WebSite` と `Organization` の JSON-LD を出す
- `lib/site.ts`(新規)— 運営者・サイトの共通情報(下記)
- `scripts/generate-sitemap.mjs` — lastmod の決め方を直し、タグページを足す
- `app/sitemap.ts` — **削除する**
- `scripts/validate-posts.mjs` — `updated` の形式チェックを足す

触らないファイル:

- `scripts/ping-indexnow.mjs` — `out/sitemap.xml` の `<loc>` をそのまま読むので、変更不要(タグページも自動で送信対象になる)
- `public/robots.txt` / robots.txt の生成部分 — 今回は変えない
- `content/posts/**` — 既存記事に `updated` を足すのは今回やらない
- `app/tags/[tag]/page.tsx` ほか各ページの metadata — 今回は変えない
- 記事ページの見た目(更新日の表示)— 対象外(下記)

## 仕様

### 1. 更新日 `updated`

frontmatter に任意の `updated: "YYYY-MM-DD"` を足せるようにする。

- `lib/mdx.ts`
  - `BlogPost` に `updated?: string` を追加
  - `getMdxPostBySlug` で `updated: normalizeDate(data.updated)` のように読む
  - gray-matter は引用符なしの `2026-12-02` を **Date オブジェクト**にするので、Date なら `toISOString().slice(0, 10)` で `YYYY-MM-DD` の文字列に直す。文字列ならそのまま。未設定なら `undefined`
- `app/blog/[slug]/page.tsx`
  - BlogPosting の `dateModified` を `post.updated ?? post.date` にする
  - `generateMetadata` の `openGraph` に `modifiedTime: post.updated ?? post.date` を足す
- `scripts/validate-posts.mjs`
  - `updated` があるとき、`YYYY-MM-DD` 形式でなければ報告(Date オブジェクトで来た場合も上と同じく文字列に直してから判定する)
  - `updated` が `date` より前なら報告(「updated が date より前です」)
  - 報告先は既存と同じく `list`(非公開記事は warning、公開記事は error)

### 2. sitemap の一本化

**`scripts/generate-sitemap.mjs` を唯一の生成元にし、`app/sitemap.ts` を削除する。**

`generate-sitemap.mjs` を次のように直す。frontmatter の読み取りは正規表現をやめて `gray-matter`(既存の依存。`validate-posts.mjs` でも使っている)に置き換えてよい。

- **記事**: 対象は今まで通り `published: false` 以外の全記事(`listed: false` も含める。インデックス可のため)。`lastmod` は `updated ?? date`
- **固定ページ**: `lastmod` の決め方を変える
  - `/`(ホーム)と `/reviews`: 一覧に出る記事(`published !== false` かつ `listed !== false`)の `updated ?? date` の最大値
  - `/gear` / `/about` / `/contact` / `/privacy-policy`: **`<lastmod>` を出さない**(ビルド日を入れない)
- **タグページ**: 追加する
  - 対象タグは `app/tags/[tag]/page.tsx` の `generateStaticParams` と同じ規則 — 一覧に出る記事(`published !== false` かつ `listed !== false`)の `tags` の和集合(空文字は除く)
  - URL は `${baseUrl}/tags/${encodeURIComponent(tag)}`
  - `lastmod` はそのタグが付いた記事(上と同じ対象)の `updated ?? date` の最大値
  - `changefreq` は `weekly`、`priority` は `0.5`
- `<loc>` に入る文字列は XML エスケープする(`&` `<` `>` `"` `'`)。タグに `&` などが入っても壊れないようにするため
- 最後のログ出力に、タグページの件数も出す(例: `✓ sitemap.xml generated: 6 static + 20 posts + 15 tags = 41 URLs`)
- robots.txt の書き出し部分は変えない

### 3. 運営者の構造化データ

`lib/site.ts` を新規作成し、共通情報をまとめる:

```ts
export const SITE_NAME = 'ざっくらぼ';
export const AUTHOR_NAME = 'ざいざっく';
export const SAME_AS = [
  'https://x.com/xyzack271',
  'https://www.youtube.com/@xyzack271',
];
export const LOGO_PATH = '/images/main/skyblue.png'; // 1667x1667 の PNG
```

- `app/blog/[slug]/page.tsx` の BlogPosting
  - `author`: `{ '@type': 'Person', name: AUTHOR_NAME, url: `${baseUrl}/about`, sameAs: SAME_AS }`
  - `publisher`: `{ '@type': 'Organization', name: SITE_NAME, url: baseUrl, logo: { '@type': 'ImageObject', url: `${baseUrl}${LOGO_PATH}`, width: 1667, height: 1667 } }`
  - Review JSON-LD の `author`(190 行目付近)も同じく `url: `${baseUrl}/about`` を持つ形にそろえる
- `app/page.tsx` に JSON-LD を2つ出す(記事ページと同じく `<script type="application/ld+json" dangerouslySetInnerHTML=...>`)
  - `WebSite`: `{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: baseUrl, inLanguage: 'ja-JP', publisher: { '@id': `${baseUrl}/#organization` } }`
  - `Organization`: `{ '@context': 'https://schema.org', '@type': 'Organization', '@id': `${baseUrl}/#organization`, name: SITE_NAME, url: baseUrl, logo: `${baseUrl}${LOGO_PATH}`, sameAs: SAME_AS }`
  - `SearchAction` は付けない(サイト内検索ページがないため)
- `baseUrl` は既存どおり `getBaseUrl()`(`lib/utils.ts`)から取る

## 受け入れ条件

実装担当が確かめるもの:

- [ ] `npx tsc --noEmit` が通る
- [ ] `npm run lint` で、**変更したファイルに新しい指摘が出ていない**(リポジトリ全体は既知の 14 エラー・19 警告で exit 1 になる。それと区別して報告する)
- [ ] `npm run check:posts` が通る(既存記事に `updated` はないので、結果は変更前と同じ)
- [ ] `node scripts/validate-posts.mjs` に、一時的に `updated: "2000-01-01"` を足した記事を渡すと「updated が date より前」が報告される(確認後に元へ戻す。コミットに含めない)
- [ ] `app/sitemap.ts` が存在しない

Claude Code 側で確かめるもの(ネットワークが要るため):

- [ ] `npx next build && node scripts/setup-image-cache.mjs && npx next-image-export-optimizer && node scripts/generate-sitemap.mjs` が通る(`ping-indexnow.mjs` は実行しない)
- [ ] `out/sitemap.xml` で
  - 固定ページ `/gear` `/about` `/contact` `/privacy-policy` に `<lastmod>` がない
  - `/` と `/reviews` の `lastmod` が最新記事の日付になっている
  - `/tags/...` の URL があり、各 URL に対応する `out/tags/<タグ>.html` が存在する(`/tags/` で 404 になる URL がない)
  - `published: false` の記事が入っていない
- [ ] `out/blog/<任意の公開記事>.html` の JSON-LD で `author.url` が `/about`、`sameAs` があり、`publisher.logo.url` が PNG
- [ ] `out/index.html` に `WebSite` と `Organization` の JSON-LD がある
- [ ] 一時的に記事へ `updated` を足してビルドすると、その記事の `dateModified` と `article:modified_time` と sitemap の `lastmod` が `updated` になる(確認後に戻す)

## 対象外

- 記事ページに「更新日」を表示する UI(Google は見える日付との一致を推奨するので、次の作業で扱う)
- 既存記事への `updated` の追記
- 外部 URL のカバー画像で OG 画像の URL が壊れる問題(該当記事はすべて非公開。別タスク)
- 一覧ページ(`/reviews` など)の description の書き直し
- テンプレート(`templates/*.mdx`)と `AGENTS.md` のフロントマター説明への `updated` の追記 — Claude Code 側でやる

## 想定される落とし穴

- **gray-matter の日付**: 引用符なしの `YYYY-MM-DD` は Date になる。`lib/mdx.ts` と 2 つのスクリプトの3か所で同じ扱いにすること。Date のまま JSON-LD や比較に使うと、`2026-12-02T00:00:00.000Z` のような文字列が出たり比較を誤ったりする
- **タグの URL エンコード**: 日本語タグがある。`out/tags/` の下のファイル名は Next の静的エクスポートが決める(デコード済みの名前で出るはず。未確認)。sitemap の URL は `encodeURIComponent` で、Cloudflare Pages はそれをデコードしてファイルを探す。受け入れ条件の「対応する html が存在する」で確かめる
- **`app/sitemap.ts` を消すと `out/sitemap.xml` が next build 時点では作られない**。`generate-sitemap.mjs` は `out/` があれば書き出すので問題ないが、`ping-indexnow.mjs` は `out/sitemap.xml` を前提にしている。実行順(generate → ping)は `package.json` のとおりで変わらない
- **静的エクスポート**: `app/page.tsx` に足す JSON-LD はビルド時に決まる値だけで作る。`headers()` などリクエスト時の API を使わない
- **`npm run build` を最後まで走らせない**(IndexNow に送信してしまう)
