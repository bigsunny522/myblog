# AGENTS.md

ブログ「ざっくらぼ」(https://xyzack271.com)のリポジトリ。ガジェットのレビュー・ニュース記事を MDX で書き、Next.js の静的エクスポートで Cloudflare Pages に公開する。

このファイルは Claude Code と実装担当(実装を受け持つコーディングエージェント)の共通ガイド。リポジトリの事実(構成・コマンド・規約)はここに書き、Claude Code 固有の指示は `CLAUDE.md` に書く。同じことを2か所に書かない。

## プロジェクト

- 絶対パス: `/Volumes/SSD/project/myblog`(Orca の worktree は `~/orca/workspaces/myblog/<名前>`)
- スタック: Next.js 16 App Router / TypeScript / MDX(next-mdx-remote)/ Tailwind v4 / Cloudflare Pages(静的エクスポート)

## 役割分担

設計とレビューは Claude Code、実装と修正は実装担当が担当する(`~/.claude/CLAUDE.md` のとおり)。

1. Claude Code が `docs/spec-<機能名>.md` を書く
2. 実装担当が仕様書のとおりに実装し、「確認コマンド」を通す
3. Claude Code が `git diff` を読んでレビューし、指摘を `ファイル:行` / 事象 / 再現条件 / 根拠 の形で返す
4. 実装担当が指摘を直す。2〜4 を繰り返す
5. Claude Code がコミットする

仕様書にない判断が要るときは、実装で決めずに止めて聞く。

記事本文(`content/posts/**`)の執筆は例外で、Claude Code が `/new-post` `/publish` のパイプラインで担当する(下記「記事執筆ガイド」)。

## 守ること

- コミット・push・デプロイはしない(レビュー後に Claude Code が行う)
- ファイルは UTF-8 のまま保つ。ソース編集は `apply_patch` を優先し、Windows では PowerShell のテキスト入出力で書き戻さない
- 依存の追加が要るときは、実装を止めて聞く(ネットワークが要るので Claude Code 側で入れる)
- `npm run build` を最後まで走らせない(IndexNow へ送信してしまう。下記「確認コマンド」)
- `next build` / `next dev` は Google Fonts(`next/font`)の取得にネットワークが要る。ネットワークに出られない環境では実行せず、`npx tsc --noEmit` までで止めて報告する。ビルドと成果物の確認は Claude Code 側で行う
- シークレットは `.env.local` にだけ置く(下記「環境変数」)

## サイト改善・記事テーマの引き継ぎ

サイト改善、記事企画、運営方針を扱う際は [docs/blog-growth-roadmap.md](docs/blog-growth-roadmap.md) を参照する。2026-09-08のユーザーとの相談内容、調査結果、優先順位、AI・プログラミング分野への展開案をまとめている。提案は一括実装の指示ではないため、現在の依頼範囲に合わせて使い、着手時に現状を再確認する。

## コマンド

```bash
npm run dev              # 開発サーバー(next dev、localhost:3000)
npm run build            # 本番ビルド(下記パイプライン参照)
npm run build:images     # next-image-export-optimizer で WEBP を生成(out/ が必要)
npm run optimize:images  # 元画像の圧縮(例: npm run optimize:images -- posts/<slug>)
npm run check:posts      # 記事の機械検品(scripts/validate-posts.mjs)
npm run lint             # ESLint CLI (eslint .)
```

`npm run build` の実際のパイプライン:
**next build** → **setup-image-cache.mjs**(コミット済み WEBP をキャッシュ位置へ復元)→ **next-image-export-optimizer**(WEBP 生成)→ **generate-sitemap.mjs** → **ping-indexnow.mjs**(IndexNow へ URL 送信。ローカル検証では実行しないこと)

### 確認コマンド

コードを変更したら、最低限この順で確認してから完了とする(2026-11-14 に、tsc・check:posts・`next build` が通り、lint が既知の 14 エラー・19 警告で止まることを確認済み)。通っていないものを「動作確認済み」と書かない。Mac では `npm` / `npx` をそのまま、Windows の PowerShell では `npm.cmd` / `npx.cmd` を使う。

```bash
npx tsc --noEmit
npm run lint             # 下記の通り、リポジトリ全体では exit 1 になる
npm run check:posts      # content/ を触った場合
npm run build            # ビルド構成・画像・sitemap に影響する変更の場合
```

`npm run build` は最後に IndexNow へ URL を送信するため、**ローカル検証目的では最後まで走らせない**(検証だけなら `next build` 単体で止める)。

> **lint 設定は 2026-09-09 に復旧した**(`eslint.config.mjs` + `eslint .`)。ただし**導入時点で既存コードにエラー14件・警告19件があり、リポジトリ全体では exit 1 になる**。したがって「`npm run lint` が通ること」を完了条件にしない。**自分が変更したファイルの指摘だけを見て、既存の指摘と区別して報告する**。既存分の解消は別タスク。

## アーキテクチャ

**Next.js 16 App Router + 静的エクスポート**。本番ビルドのみ `output: 'export'`(`next.config.ts`)。全ページ `generateStaticParams()` による静的生成で、サーバーレンダリングのルートは無い。デプロイ先は Cloudflare Pages。

### ルート一覧

| ルート | 内容 |
|---|---|
| `/` | ホーム(`HomePostTabs`、おすすめタブあり) |
| `/blog/[slug]` | 記事ページ(MDX レンダリング、JSON-LD、目次、関連記事) |
| `/reviews` | 記事一覧(`FilteredBlogList`) |
| `/gear` | 愛用ガジェット一覧 |
| `/tags/[tag]` | タグ別アーカイブ |
| `/about`, `/privacy-policy` | 固定ページ |
| `/contact` | お問い合わせフォーム(Web3Forms 経由でメール送信) |
| `/portfolio` | ポートフォリオ(noindex) |
| `/dashboard` | ウィジェットダッシュボード(独立サブシステム) |
| `/tools/image-editor` | ブラウザ画像エディタ(noindex) |

`app/template.tsx` が framer-motion のページ遷移を提供。404 はターミナル風のインタラクティブページ。

### コンテンツパイプライン

コンテンツソースは **ローカル MDX のみ**(Notion 連携は削除済み)。

- **記事**: `content/posts/*.mdx` → `lib/mdx.ts` が gray-matter でパース。エントリポイントは `getAllPosts()` / `getPostBySlug(slug)` / `getPostSlugs()`。`getAllPosts()` は `published: false` と `listed: false` を除外し日付降順にソート
- **ギア**: `content/my-gear/*.mdx` → `lib/gear-data.ts` の `getAllGearItems()`

### MDX レンダリング

`app/blog/[slug]/page.tsx` がサーバーサイドで MDX をレンダリング(`next-mdx-remote/rsc` + rehype-slug + remark-gfm + remark-breaks)。カスタムコンポーネントのマッピングは `components/MDXComponents.tsx` — 記事内の見出し・コードブロック・リンク等の見た目を変えるにはこのファイルを編集する。

記事本文で使えるカスタムコンポーネントの一覧・実例は [docs/components.md](docs/components.md) を参照。

## 画像の運用ルール(重要)

静的エクスポートのため `next-image-export-optimizer` のカスタムローダーを使用(`next.config.ts`)。**素の `<img>` タグは最適化を素通りするので使わない** — `ExportedImage`(next-image-export-optimizer)か、MDX 内なら Markdown 画像記法を使う。

1. **元画像はコミット前に圧縮する**: `npm run optimize:images -- posts/<slug>`(長辺 2560px・quality 82 に再圧縮)。カメラ直出しの 7〜10MB の JPG をそのままコミットしない(リポジトリ肥大とビルド時間悪化の原因)
2. **WEBP キャッシュをコミットする**: 新しい画像を追加したらローカルで `npm run build`(または `next build` 後に `npm run build:images`)を実行し、生成された `public/images/**/nextImageExportOptimizer/*.WEBP` をコミットする。**これを怠ると CI が毎回全サイズの WEBP を再生成し、Cloudflare Pages のビルドが数分余計にかかる**(`scripts/setup-image-cache.mjs` がコミット済み WEBP を CI のキャッシュ位置に復元して再生成をスキップさせる仕組み)
3. 記事画像は `public/images/posts/<slug>/` に置き、`/images/posts/<slug>/...` で参照する
4. **カバー画像は `/images/posts/<slug>/cover.jpg` に統一する**(新規記事)。`/images/cover/`・`/images/main/`・Unsplash 等の外部 URL は使わない — 外部 URL は `next-image-export-optimizer` の最適化パイプラインを素通りするため非推奨。既存記事の移行は必須ではない

## 記事フロントマター

### 記事 (`content/posts/*.mdx`)

```yaml
---
title: ""
subtitle: ""          # 任意
excerpt: ""           # 一覧・OG メタ・JSON-LD の説明文に使用
date: "YYYY-MM-DD"
updated: "YYYY-MM-DD" # 任意: 公開後に内容を直した日。JSON-LD の dateModified・article:modified_time・sitemap の lastmod に使う
category: ""
tags: []
coverImage: "/images/posts/<slug>/cover.jpg"
recommended: false    # ホームの「おすすめ」タブに表示
published: false      # false = 全一覧から非表示(URL 直アクセスは可、noindex)。公開時のみ true
listed: true          # false = 公開(インデックス可)だが一覧に出さない
# ↓ レビュー記事のみ(構造化データを生成)
rating: 4.5           # 任意: Review JSON-LD(5点満点)
price: "6980"         # 任意: Offer JSON-LD(円、数字のみ)
faqs:                 # 任意: FAQPage JSON-LD
  - question: ""
    answer: ""
---
```

`rating` / `price` / `faqs` を設定すると `app/blog/[slug]/page.tsx` が Review / FAQPage の JSON-LD を出力する(BlogPosting と BreadcrumbList は常時出力)。レビュー記事では設定を推奨。

### ギア (`content/my-gear/*.mdx`)

```yaml
---
name: ""
category: ""          # Keyboard / Monitor / Camera など
image: "/images/Gear/filename.jpg"
manufacturer: ""
specs:
  "キー": "値"
link_official: ""
link_amazon: ""
link_rakuten: ""
published: true       # 省略時は true 扱い
---
```

## 記事執筆ガイド

新規記事は `templates/review-post.mdx`(レビュー記事)・`templates/news-post.mdx`(ニュース・レポート記事)をコピーして書き始める。標準構成・公開前チェックリスト・文章表現の注意点(太字閉じ括弧崩れなど)は [docs/writing-guide.md](docs/writing-guide.md) を参照。

### 執筆パイプライン

- `content/ideas/`: 記事ネタのバックログ(1ネタ1ファイル)。ビルド対象外
- **下書き**: terminal のノート(`~/terminal-data/vault/notes/ブログ/下書き/`)で書く。リポジトリの `content/drafts/` は 2026-11-14 に廃止した(使わない)
- **記事化**: 下書きを記事にするときは、最初から `content/posts/<slug>.mdx` に `published: false` で置く。非公開の記事は一覧・sitemap に出ず、URL 直アクセスでだけ表示される(noindex・上部に非公開バナー)。デザインと文章は `npm run dev` のローカルサーバー(`http://localhost:3000/blog/<slug>`)で確認しながら仕上げる。**公開 = `published: true` にすること**
- `/new-post`: ネタ・ノート選定 → `post/<slug>` ブランチ作成 → テンプレートから `content/posts/` に非公開の雛形生成 → 画像フォルダ作成
- `/gadget-weekly`: 連載「週刊ガジェットニュース」の1号を作る。下書きのノートからネタ選定 → 裏取り・X の投稿の埋め込み → 記事化(非公開)→ カバー画像と X 投稿用画像(縦横)まで。公開は `/publish`
- `/publish`: frontmatter 更新(date / `published: true`)→ `proofreader` で校正 → ローカルで最終確認 → `npm run check:posts` → `npm run build` で WEBP キャッシュ生成 → コミット → PR 作成 → チェックが通ったらマージ(本番公開まで)
- `proofreader`: 読み取り専用。誤字脱字・文章表現のNGパターンを校正する。`/publish` から呼ばれる
- `fact-checker`: Web 検索可。レビュー記事のスペック・価格を公式ソースと突き合わせる。PR提供品レビューで随時使う

### エージェント別の設定ファイルの場所

同じ役割のスキル・サブエージェント・フックを両側に置いている。片方だけ直すと挙動がずれるので、**内容を変えるときは必ず両方を更新する**。

| | Claude Code | Codex |
|---|---|---|
| スキル | `.claude/skills/{new-post,publish,gadget-weekly}/SKILL.md` | `.agents/skills/{new-post,publish,gadget-weekly,seo-audit}/SKILL.md` |
| サブエージェント | `.claude/agents/{proofreader,fact-checker}.md` | `.codex/agents/{proofreader,fact-checker}.toml` |
| 書き込み後フック | `.claude/settings.json` → `.claude/hooks/validate-on-write.mjs` | `.codex/hooks.json` → `.codex/hooks/validate-on-write.mjs` |

`seo-audit` スキルは現状 Codex 側(`.agents/skills/`)にのみ存在する。

`content/posts/**.mdx` への編集後は、上記フックが `scripts/validate-posts.mjs` を自動実行し違反を即フィードバックする(ブロッキングはしない)。

## Git ワークフロー

- **必ずブランチで作業する** — 記事や機能ごとに新しいブランチを作る。`main` に直接コミットしない
- **ブランチ命名**: 記事は `post/<slug>`(例: `post/minecraft-fabric-mod-guide`)、機能は `feat/<name>`、修正は `fix/<name>`
- **main への push は明示的な指示があった時のみ**(`/publish` の PR のマージは、`/publish` の実行が指示にあたる) — フィーチャーブランチへのコミット・push は自由

## 規約

- **パスエイリアス**: `@/` はリポジトリルート**と** `./src/` の両方に解決される(`tsconfig.json`)
- **`src/` = LiftKit**: `@chainlift/liftkit` の golden-ratio ベース CSS デザインシステム。`app/globals.css` が import しており、`lk-*` 系のスペーシング/radius トークンを提供。`npm run add` で LiftKit コンポーネントを追加
- **スタイリング**: Tailwind v4。テーマカラー(`--primary`, `--accent`, `--background` など)は `app/globals.css` の CSS カスタムプロパティで定義(tailwind.config.js ではない)。ダークモードは `prefers-color-scheme`
- **日本語の改行**: 自然な折り返しが必要な箇所は `<BudouxText>` を使う
- **cn() ヘルパー**: `lib/utils.ts` の `cn()`(clsx + tailwind-merge)を条件付き className に使う

## 環境変数

```
NEXT_PUBLIC_SITE_URL          # サイトのベース URL(OG メタ・sitemap・IndexNow)
NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY  # 任意: /contact お問い合わせフォーム(Web3Forms、未設定なら準備中表示)
```

閲覧数カウンターは環境変数を使わない。Cloudflare Pages の D1 バインド `DB` を `functions/api/views/[slug].ts` が参照する(設定手順は [docs/setup-view-counter-d1.md](docs/setup-view-counter-d1.md))。

`lib/utils.ts` の `getBaseUrl()` は `NEXT_PUBLIC_SITE_URL` → `VERCEL_PROJECT_PRODUCTION_URL` → `VERCEL_URL` → `https://xyzack271.com`(ハードコードのフォールバック)の順で解決する。

シークレットは `.env.local` にのみ置く。設定ファイルやドキュメント、コミットメッセージにトークンを直書きしない。

## 周辺サブシステム(記事作業では触らない)

- **ダッシュボード** (`app/dashboard/`, `components/dashboard/`, `lib/dashboard/`): zustand + react-grid-layout のウィジェットボード。ブログ本体とは独立
- **画像エディタ** (`app/tools/image-editor/`, `components/ImageEditor.tsx`): ブラウザ内の透かし・編集ツール
- **アナリティクス/広告**: `GoogleAnalytics` / `GoogleAdsense` コンポーネント(AdSense クライアント ID は `app/layout.tsx` にハードコード)
- **閲覧数カウンター** (`components/ViewCounter.tsx` → `functions/api/views/[slug].ts` → D1): Next.js とは別に Cloudflare Pages Functions として動く。`public/_routes.json` で `/api/*` だけを Functions に回している。ローカルの `next dev` には `/api` が無いので、カウンターは表示されないのが正常
