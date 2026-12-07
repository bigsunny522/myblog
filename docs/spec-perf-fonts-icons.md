# ページを軽くする(表示の待ちと、書体・アイコンの転送量)

関連: `docs/site-update-2027/plan.md` の今月 ②。2026-12-07 作成。

## 背景

Lighthouse(モバイル想定)でトップの Performance が 36、1 ページの転送量が 5.8〜7.1MB。原因は次の 2 系統で、どちらも全ページ共通。

1. **表示の待ち** — JS が動くまで中身が見えない
   - `app/template.tsx` が全ページを `framer-motion` の `initial={{ opacity: 0, scale: 0.95 }}` で包んでいる。配信 HTML に `style="opacity:0;transform:scale(0.95)"` が入り、JS が動くまで本文が透明
   - `components/Header.tsx:21` が `isHeaderVisible` が false の間 `opacity-0` にする。初期値は false(`lib/store/ui-store.ts:10`)で、`GlobalUIController` の `useEffect` が true にするまでヘッダーも透明
2. **転送量** — ロゴのためだけの書体と、大きすぎるアイコン
   - `app/layout.tsx:7` が `keifont.ttf`(4.3MB、転送 2.7MB)を全ページで先読み。使っているのはヘッダーのロゴ文字「ざっくらぼ」と、トップの初回演出だけ
   - `app/layout.tsx:44,46` が favicon・apple-touch-icon に `skyblue.png`(806KB、1667×1667)を使っている

効果を分けて測るため、**段階 A(表示の待ち)と段階 B(転送量)を別々に実装する。** 段階 A が終わったら止まって報告し、Claude Code が差分を確かめて計測してから段階 B の指示を出す。

## 変更対象

### 段階 A

- `app/template.tsx` — **削除する**(ページ遷移アニメーションをやめる)
- `components/Header.tsx` — `isHeaderVisible` による `opacity-0 pointer-events-none` を外し、常に表示する。`useUIStore` の import と参照も外す

### 段階 B

- `app/layout.tsx` — `localFont` の import と `keifont` の定義、`body` の className の `${keifont.variable}` を消す。`icons` を下記に差し替える。Google Fonts の LINE Seed JP の読み込みから weight 300 を外す(`wght@400;700`)
- `app/globals.css` — `--font-keifont: var(--font-keifont);`(51 行目付近)と `.font-keifont { ... }`(66〜68 行目付近)を消す
- `app/fonts/keifont.ttf` — **削除する**
- `components/Header.tsx` — ロゴ文字「ざっくらぼ」を、書体ではなく SVG で表示する(下記)
- `components/OpeningAnimation.tsx` — `font-keifont` を使っている 3 か所だけを置き換える(下記)。それ以外は触らない(演出の作り直しは `spec-home-entry.md` で行う)

### Claude Code が用意済みのファイル(作らない・変えない)

- `public/images/main/wordmark.svg` — keifont の「ざっくらぼ」を輪郭にした SVG(2,976 バイト)。`fill="currentColor"` なので、表示する場所の文字色で色が決まる。CSS の太字(擬似ボールド)に合わせて同色の `stroke-width="3"` を付けてある
- `public/images/main/apple-touch-icon.png` — 180×180
- `public/images/main/icon-48.png` — 48×48

### 触らないファイル

- `public/images/main/skyblue.png` — OG 画像や JSON-LD のロゴとして他のページから参照されている。消さない
- `lib/store/ui-store.ts`、`components/GlobalUIController.tsx` — 段階 A のあとは使われなくなるが、片付けは `spec-home-entry.md` で行う
- `app/portfolio/page.tsx` の「keifont(ターミナル演出)」の文言 — 今回は直さない
- OG 画像(`openGraph.images` / `twitter.images`)の設定 — 別の仕様書で扱う

## 仕様

### ヘッダーのロゴ(段階 B)

`components/Header.tsx` の

```tsx
<span className="font-keifont text-[clamp(1.25rem,4vw,1.5rem)] font-bold text-primary tracking-tight hover:opacity-90 transition-opacity">
  <BudouxText>ざっくらぼ</BudouxText>
</span>
```

を、SVG を CSS マスクで塗る形に置き換える。隣のロゴマーク(`logo.svg` をマスクにしている `div`)と同じやり方にそろえる。

- 文字色は `bg-primary`(今と同じ `#7BABFF`)
- 高さは今の文字と同じ大きさに見えること。目安: `h-[clamp(1.25rem,4vw,1.5rem)]`、幅は SVG の縦横比 447.8:105.4(約 4.25:1)に合わせて `aspect-[4.25/1]`
- マスクの `div` には `role="img"` と `aria-label="ざっくらぼ"` を付ける。`<Link>` の読み上げ名が「ざっくらぼ」になること
- `BudouxText` の import がほかで使われていなければ外す

`ExportedImage` や `<img>` で SVG を読み込む形にはしない(色を CSS で決められないため)。

### 初回演出の 3 か所(段階 B)

`components/OpeningAnimation.tsx` の `font-keifont` の 3 か所:

- 153 行目付近の `motion.h1` の「ざっくらぼ」 — 中身を、ヘッダーと同じマスクの `div`(`bg-[#7BABFF]`、高さ `h-[clamp(1.875rem,5vw,3.75rem)]`)に置き換える。`motion.h1` は `motion.div` に変える(トップの H1 を 1 つにするため)
- 164・174 行目付近の「LOADING」「100%」 — `font-keifont` を `font-outfit` に変える

### アイコン(段階 B)

`app/layout.tsx` の `metadata.icons` を次にする。

```ts
icons: {
  icon: [
    { url: '/images/main/logo.svg', type: 'image/svg+xml' },
    { url: '/images/main/icon-48.png', type: 'image/png', sizes: '48x48' },
  ],
  apple: { url: '/images/main/apple-touch-icon.png', sizes: '180x180' },
  shortcut: '/images/main/logo.svg',
},
```

## 受け入れ条件

段階 A:

- [ ] `npx tsc --noEmit` が通る
- [ ] `npm run lint` で、変更したファイルに新しい指摘がない(既存の 14 エラー・19 警告とは分けて報告する)
- [ ] `grep -rn "opacity:0" out/blog/benq-screenbar-halo2-review.html` で、ページ全体を包む要素の `opacity:0` が出ない(Claude Code が `next build` 後に確認)
- [ ] `grep -rn "useUIStore" components/Header.tsx` が何も返さない

段階 B:

- [ ] `npx tsc --noEmit` が通る
- [ ] `npm run lint` で、変更したファイルに新しい指摘がない
- [ ] `grep -rn "keifont" app components lib` が `app/portfolio/page.tsx` の文言 1 件だけを返す
- [ ] `ls app/fonts/keifont.ttf` がファイルなしで失敗する
- [ ] `next build` 後の `out/` に `.ttf` と、keifont 由来の `.woff2`(4MB 級)がない(Claude Code が確認)
- [ ] 配信 HTML の `<link rel="icon">` / `<link rel="apple-touch-icon">` に `skyblue.png` が出ない(Claude Code が確認)
- [ ] ヘッダーのロゴが、ライト・ダークの両方で今と同じ色・ほぼ同じ大きさで出る(Claude Code が画面で確認)

## 対象外

- 初回演出の作り直し、トップの構成(`spec-home-entry.md`)
- Outfit(`next/font/google`)と LINE Seed JP の読み込み方の変更(weight 300 を外す以外)
- OG 画像の作り直し、`skyblue.png` の削除
- Hero・`ScrollReveal` など、ほかの `opacity: 0` 始まりのアニメーション

## 想定される落とし穴

- `next build` は `next/font/google` の取得でネットワークが要る。サンドボックスで失敗したら、`npx tsc --noEmit` と lint までで止めて報告する。ビルドは Claude Code が行う
- `npm run build` は最後に IndexNow へ送信するので実行しない
- `app/template.tsx` を消すと、ページ遷移時にスクロール位置やフォーカスの扱いが変わる可能性がある。`template.tsx` 以外で遷移アニメーションを足して埋め合わせない
- `font-bold` を keifont に付けていたのは擬似ボールド。SVG 側は `stroke` で太さを再現してあるので、マスクの `div` に `font-bold` を付けても意味はない
- `wordmark.svg` は Claude Code が `opentype.js` で作った生成物。中身を手で書き換えない
