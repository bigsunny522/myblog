# ヒーローの入口ボタンと初回演出の手直し

関連: `docs/spec-home-entry.md` の続き。2026-12-07 作成。

## 背景

`spec-home-entry.md` で入れたものに、オーナーから次の指摘があった(2026-12-07、プレビューを見て)。

1. **ヒーローの入口 2 つがサイトのほかの部分と合っていない。** 今は角丸 10px の四角い箱で、文字が小さく(ラベル 12px、本文 14px)、影がない。フォームの入力欄のように見える。サイトのほかのボタンは**完全なピル型**で、主ボタンには青い影がある(以前のヒーローの「記事を読む」、新着の Latest / Recommended のタブ)。「すべて見る →」のようなテキストリンクは `text-primary font-bold`(`components/GearSection.tsx`)。今の「すべての記事 →」は灰色の小さな文字で、これとも合っていない
2. **初回演出が短すぎて、ロゴが見えない。** ロゴが出そろうのが 0.35 秒、帯が通り始めるのが 0.55 秒なので、ロゴとワードマークが全部見えている時間は約 0.2 秒しかない。ロゴの大きさも 48px と小さい

オーナーの方針: 演出は短いままでよいが、**短い演出でもロゴが目に残る**作りにする。

## 変更対象

- `components/Hero.tsx` — 入口 2 つと「すべての記事 →」の見た目だけを変える
- `app/globals.css` — `.zl-intro*` と `@keyframes zl-intro-*` の値だけを変える
- `components/OpeningAnimation.tsx` — インラインスクリプトの `setTimeout` の時間だけを変える(1000 → 1400)。要素の構成は変えない

触らないファイル:

- `app/page.tsx`(`latestWeekly` の渡し方はそのまま)
- `components/Header.tsx`、`components/HomePostTabs.tsx`、`components/GearSection.tsx` ほか
- `package.json`

## 仕様

### 1. 入口のボタン(`components/Hero.tsx`)

以前のヒーローのボタン(`git show 7e41fa3:components/Hero.tsx` の「記事を読む」「サイトについて」)と同じ見た目の言葉にそろえる。

**最新号(主ボタン)**

- 形: 以前の「記事を読む」とクラスを合わせる。`rounded-full bg-primary text-primary-foreground font-bold shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all relative overflow-hidden whitespace-nowrap`。ホバーで下から白が上がる重ね(`absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300`)も同じに付ける
- 中身: 「最新号を読む」+ 右に日付の小さなピル
  - 日付は `MM.DD`(例 `12.05`)。`font-outfit text-xs font-semibold`、`rounded-full bg-black/10 px-2 py-0.5`、文字の色はボタンの文字色のまま
  - 日付は `<time dateTime={latestWeekly.date}>` にする
  - 週刊号のタイトルはボタンに出さない。リンクに `aria-label={\`最新号を読む: ${latestWeekly.title}\`}` を付ける
- リンク先は今のまま `/blog/<slug>`

**実機レビュー(副ボタン)**

- 形: 以前の「サイトについて」と同じ。`rounded-full bg-secondary text-secondary-foreground font-bold border border-border/50 hover:bg-secondary/80 transition-all whitespace-nowrap`
- 中身: 「実機レビュー」だけ(英字ラベル「Reviews」はやめる)
- リンク先は今のまま(タグ「レビュー」のタグページ)

**2 つに共通**

- 余白と文字の大きさ: `px-lk-md sm:px-lk-lg py-lk-md text-sm sm:text-base`(スマホの横幅に 2 つ並べるため、横の余白だけスマホで詰める)
- 高さ 44px 以上(タップ領域)
- 並べ方: `flex flex-wrap items-center gap-lk-sm sm:gap-lk-md`。左寄せ(見出しと説明文が左寄せなので合わせる)
- 最新号がない(`latestWeekly` が `null`)ときは、副ボタンだけを出す

**すべての記事 →**

- `components/GearSection.tsx` の「すべて見る →」と同じ見た目にする: `text-primary font-bold hover:underline inline-flex items-center gap-1 group text-sm`、矢印は `<span className="group-hover:translate-x-1 transition-transform">→</span>`
- ボタンの行の下に置く(今のまま)。リンク先 `/reviews` は今のまま

### 2. 初回演出(`app/globals.css`、`components/OpeningAnimation.tsx`)

**全体の長さを 1.0 秒から 1.35 秒に延ばし、そのうち約 0.5 秒はロゴとワードマークが止まって全部見えている時間にする。**

| 時間 | 動き |
|---|---|
| 0〜0.3 秒 | ロゴマークが `scale(0.85)`・`opacity: 0` → `scale(1)`・`opacity: 1`(0.3 秒、`cubic-bezier(0.2, 0.8, 0.2, 1)`) |
| 0.1〜0.4 秒 | ワードマークが左から右へ `clip-path` で現れる(遅延 0.1 秒、0.3 秒、同じイージング)。ロゴと重ねて動かす |
| 0.35〜0.75 秒 | ワードマークの下に、テーマカラーの細い帯(高さ 4px、幅はブランドの組と同じ、`skewX(-14deg)`)が左から右へ伸びる(`transform: scaleX(0)`→`scaleX(1)`、`transform-origin: left`、0.4 秒、同じイージング)。小さな「斜めのリボン」として、このあと画面を横切る大きな帯の予告にする |
| 0.4〜0.85 秒 | 静止(ロゴ・ワードマーク・細い帯がすべて見えている) |
| 0.85〜1.3 秒 | 今と同じ、テーマカラーの斜めの帯が画面を横切り、通ったところから幕が消える。帯と幕は同じ時間(0.45 秒)・同じ遅延(0.85 秒)・同じイージング `cubic-bezier(0.7, 0, 0.3, 1)`。動く距離は今のまま(帯 `translateX(-50%)`→`550%`、幕 `inset(0 0 0 0)`→`inset(0 0 0 120vw)`) |
| 1.35 秒〜 | `zl-intro-hide`(`visibility: hidden; pointer-events: none`)。今の 0.95 秒を 1.35 秒にする |

大きさと背景:

- ロゴマーク: `width/height: clamp(56px, 14vw, 80px)`(今は 48px)
- ワードマーク: 高さ `clamp(44px, 11vw, 64px)`、幅は高さ × 4.25(今の 170×40 の比)
- ロゴとワードマークの間隔: `clamp(12px, 3vw, 20px)`
- 細い帯は `.zl-intro-brand` の中に新しい要素を足さず、`.zl-intro-brand::after`(`position: absolute`、ブランドの組の下 `bottom: -14px`、`left: 0; right: 0`)で作る。`.zl-intro-brand` に `position: relative` を付ける
- 方眼の線を `#7BABFF08` から `#7BABFF21` に濃くする(`brand-design` の `--grid` の値)。ライト・ダーク共通

インラインスクリプト:

- `setTimeout(..., 1000)` を `setTimeout(..., 1400)` にする。ほかは変えない(演出が消えるのは CSS だけで決まる。このタイマーは同じタブで戻ったときに出さないためだけのもの)

変えないこと:

- `prefers-reduced-motion: reduce` では演出を出さない
- `:root[data-intro-seen] .zl-intro { display: none; }`
- 要素の構成・`aria-hidden`・クラス名の付け方

## 受け入れ条件

- [ ] `npx tsc --noEmit` が通る
- [ ] `npm run lint` で、変更したファイルに新しい指摘がない(既存分と分けて報告する)
- [ ] `grep -n "use client\|framer-motion\|useEffect\|useState" components/OpeningAnimation.tsx` が何も返さない
- [ ] `grep -n "1400" components/OpeningAnimation.tsx` が 1 行返す
- [ ] `grep -n "rounded-\[10px\]\|Reviews" components/Hero.tsx` が何も返さない
- [ ] 以下は Claude Code が `next build` とブラウザで確認する
  - [ ] 幅 390×844 で、2 つのボタンがスクロールせずに見え、`document.documentElement.scrollWidth` が 390
  - [ ] 幅 1440 で、ボタンが以前の「記事を読む」「サイトについて」と同じ形(ピル型・主ボタンに青い影)
  - [ ] 演出で、0.45〜0.8 秒の間はロゴ・ワードマーク・細い帯が全部見えている(途中のフレームを撮って確かめる)
  - [ ] 演出が 1.35 秒で消え、JS を切っても消える
  - [ ] 同じタブで別ページからトップに戻ったとき、演出が出ない

## 対象外

- ヘッダー・新着・ギアのセクションの見た目
- スライドショーの画像
- ヒーローの見出しの動き(`hero-heading-reveal`)

## 想定される落とし穴

- **スマホで 2 つが 1 行に入らないことがある。** `flex-wrap` なので折り返しても受け入れ条件は満たすが、`whitespace-nowrap` のボタン自体が 390px からはみ出さないこと(はみ出すと `scrollWidth` が 390 を超える)
- **`::after` の `skewX` と `scaleX` は同じ `transform` に書く。** `@keyframes` で `transform` を上書きすると、片方が消える。`from { transform: skewX(-14deg) scaleX(0); } to { transform: skewX(-14deg) scaleX(1); }` のように両方を書く
- ワードマークは `mask-size: contain` なので、幅と高さの比が SVG と違うと左右に余白ができ、細い帯の幅とずれる。比は 170:40 を保つ
- `next build` / `npm run build` は実行しない(ビルドと画面の確認は Claude Code が行う)
