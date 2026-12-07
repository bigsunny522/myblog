# トップの入口と初回演出の作り直し

関連: `docs/site-update-2027/plan.md` の今月 ③。2026-12-07 作成。`spec-perf-fonts-icons.md` が終わってから着手する(その段階 B で入る `public/images/main/wordmark.svg` を使う)。

## 背景

初めてトップに来た人が、待たされたうえに記事を選べない。

- 初回演出(`components/OpeningAnimation.tsx`)が 3 秒待ってから 0.8 秒かけて消える。合わせて約 3.8 秒、何も操作できない
- 演出はサーバーで描かれてから JS で消すので、JS が動かないと演出の画面のまま止まる
- スマホでは Hero が `min-h-screen` で、上半分がスライドショー。最初の画面に記事への入口が「記事を読む」ボタンしかない
- Hero の見出し(`width: 0%` から広げる)と、スライドショーの 1 枚目(`opacity: 0` から)が JS が動くまで見えない
- 新着 3 枠がすべて週刊ガジェットニュースで埋まり、実機レビューがトップから見えない

オーナーの決定(2026-12-07): 演出は消さず、**短く、印象に残るトランジション**にする。

## 変更対象

- `components/OpeningAnimation.tsx` — 作り直す(下記「初回演出」)。framer-motion をやめ、CSS のアニメーションだけで動かす
- `app/globals.css` — 初回演出と Hero 見出しの `@keyframes` を足す
- `app/page.tsx` — 最新の週刊号を求めて Hero に渡す。新着の 3 件から週刊号を外す
- `components/Hero.tsx` — 入口の 2 枚を足す、スマホでの高さを詰める、見出しとスライドショー 1 枚目を JS なしで見えるようにする
- `app/layout.tsx` — `GlobalUIController` の import と使用を外す
- `components/GlobalUIController.tsx` — **削除する**
- `lib/store/ui-store.ts` — **削除する**(`spec-perf-fonts-icons.md` の段階 A のあとはヘッダーが参照していない。削除前に `grep -rn "ui-store\|useUIStore" app components lib` で参照が残っていないことを確かめる)

触らないファイル:

- `components/Header.tsx`、`components/HomePostTabs.tsx`、`components/BlogList.tsx`
- `components/ui/ScrollReveal.tsx`(新着一覧のふわっと出る動きは今回そのまま)
- `package.json`(依存の追加・削除はしない。framer-motion はほかで使っている)

## 仕様

### 初回演出(`OpeningAnimation`)

**全体の長さは 1.0 秒以内**(消えきるまで)。同じタブのセッションで 2 回目以降のトップ表示では出さない。

動き(ブランドの「斜めのリボン」をモチーフにする):

| 時間 | 動き |
|---|---|
| 0〜0.35 秒 | 背景(`var(--background)`、40px 方眼の薄い線は今のまま)の中央に、ロゴマーク(`logo.svg` のマスク)が `scale(0.85)`→`1` で出て、続けて `wordmark.svg` のマスクが左から右へ `clip-path` で現れる |
| 0.35〜0.55 秒 | 静止 |
| 0.55〜0.95 秒 | テーマカラー(`#7BABFF`)の帯が `skewX(-14deg)` の平行四辺形で左から右へ画面を横切り、通り過ぎたところから演出の幕が消えて下のページが見える(幕は `clip-path` で右へ縮める) |
| 0.95 秒〜 | 幕を `visibility: hidden` にし、`pointer-events: none` |

作り方:

- **サーバーで描いて、CSS のアニメーションだけで消す。** JS が動かなくても 1 秒以内に必ず消えること。`useState` / `useEffect` / `setTimeout` / framer-motion で表示を切り替えない。`'use client'` も要らない(サーバーコンポーネントにする)
- **2 回目以降を出さない仕組み**: 演出の要素の直前に、同期実行のインラインスクリプトを置く。`sessionStorage` に `zl-intro-seen` があれば `document.documentElement.dataset.introSeen = '1'`、なければ `sessionStorage` に書く。CSS で `:root[data-intro-seen] .zl-intro { display: none; }`。`sessionStorage` が使えない(例外が出る)ときは毎回出してよいが、スクリプトは例外で止まらないよう `try/catch` で包む
  - 今の `sessionStorage` のキー `hasVisited` は使わない
  - **初回も、演出が終わったあと(1000ms 後)に `data-intro-seen` を付ける。** インラインスクリプトはページを読み込んだときにしか動かないので、初回表示のあとサイト内のリンク(クライアント側の遷移)で別ページへ行ってトップに戻ると、属性がないまま演出の要素がもう一度描かれ、演出が再生される(2026-12-07 のレビューで確認)。インラインスクリプトの `else` 側で `sessionStorage` に書いたあと、`setTimeout(function(){ document.documentElement.dataset.introSeen = '1'; }, 1000)` を予約する。演出が消えるのは CSS だけで決まり、このタイマーは「戻ったときに出さない」ためだけに使う(JS が動かなくても演出は 1 秒で消える)
- `@media (prefers-reduced-motion: reduce)` では演出を出さない(`display: none`)
- 幕は `position: fixed; inset: 0; z-index: 9999`。ヘッダーより上に重なる
- 演出の要素には `aria-hidden="true"` を付ける。見出し(`h1`〜`h6`)を使わない(トップの H1 は Hero の 1 つだけにする)
- 「LOADING」「100%」「SYSTEM INITIALIZED」、回転する円の SVG はやめる
- ダークモードでは背景が `var(--background)` で暗くなり、ロゴの色(`#7BABFF`)はそのまま
- クラス名は `zl-intro` で始める(ほかの CSS とぶつからないように)

### 最新の週刊号と新着(`app/page.tsx`)

- 週刊号 = `tags` に `週刊ガジェットニュース` を含む記事。`getAllPosts()`(公開かつ一覧掲載、日付の新しい順)の中で最初に見つかったものを最新号とする
- Hero に `latestWeekly={{ slug, title, date }}` を渡す。週刊号が 1 本もないときは `null` を渡し、Hero はその入口を出さない
- 新着(`latestPosts`)は**週刊号を除いた**記事の新しい順 3 件にする。おすすめ(`recommendedPosts`)は今のまま

### Hero(`components/Hero.tsx`)

1. **入口を 2 つ置く。** 今の「記事を読む」「サイトについて」の 2 つのボタンを、次の 2 つに置き換える
   - **最新の週刊号**: 小さなラベル「最新号」+ 記事タイトル + 日付(`YYYY.MM.DD`)。リンク先 `/blog/<slug>`
   - **実機レビュー**: 小さなラベル「Reviews」+「実機レビューを読む」。リンク先はタグ「レビュー」のタグページ。URL の組み立て方は、既存のタグへのリンク(`components/BlogList.tsx` などにある)と同じにする
   - その下に小さく「すべての記事 →」(`/reviews`)のテキストリンク
   - 2 つの入口は角丸 10px 前後のカード状。最新号は `bg-primary text-primary-foreground`、レビューは `bg-secondary` + 細い枠。タップ領域は高さ 44px 以上
   - 「サイトについて」はヘッダーの About から行けるので Hero からは外す
2. **スマホで最初の画面に入口が入ること。** 幅 390px・高さ 844px で、スクロールせずに 2 つの入口が全部見える。`min-h-screen`(スマホ)をやめ、スライドショーの高さを `h-[32vh] min-h-[200px]` 程度に詰める。デスクトップ(`lg:`)の見た目は今のまま
3. **見出しを JS なしで見えるようにする。** 「Smart Tech, / Richer Life.」の `motion.span` の `width: 0%`→`100%` をやめ、CSS の `@keyframes`(`clip-path: inset(0 100% 0 0)`→`inset(0 0 0 0)`、0.6 秒、2 行目は 0.15 秒遅らせる)に置き換える。`prefers-reduced-motion: reduce` では動かさない
4. **スライドショーの 1 枚目を最初から見せる。** `AnimatePresence` に `initial={false}` を付け、最初の 1 枚は `opacity: 0` から始めない。2 枚目以降の切り替えは今のまま
5. 説明文と入口の `motion.p` / `motion.div` の `opacity: 0` 始まりもやめ、最初から見える状態にする(動きを付けるなら CSS で、0.3 秒以内)

## 受け入れ条件

- [ ] `npx tsc --noEmit` が通る
- [ ] `npm run lint` で、変更・追加したファイルに新しい指摘がない(既存分と分けて報告する)
- [ ] `grep -rn "GlobalUIController\|ui-store\|useUIStore" app components lib` が何も返さない
- [ ] `grep -n "use client\|framer-motion\|useEffect\|useState" components/OpeningAnimation.tsx` が何も返さない(`setTimeout` はインラインスクリプトの文字列の中にだけある)
- [ ] 以下は Claude Code が `next build` / `next dev` で確認する
  - [ ] `out/index.html` の `<h1` が 1 つ
  - [ ] `out/index.html` に、最新の週刊号(現時点では `/blog/gadget-weekly-2026-12-05`)へのリンクと、レビューのタグページへのリンクがある
  - [ ] 新着 3 件に週刊号が入っていない
  - [ ] JS を切ったブラウザで、トップの演出が 1 秒以内に消え、見出し・スライドショー 1 枚目・入口が見える
  - [ ] 390×844 で、スクロールせずに 2 つの入口が見える
  - [ ] 同じタブで別ページからトップに戻ったとき、演出が出ない

## 対象外

- 新着・おすすめのタブ(`HomePostTabs`)の作り直し、`ScrollReveal` の見直し
- ギアのセクション
- 週刊タグページを連載の入口に格上げすること(`spec-feed-series`、3 か月枠)
- スライドショーの画像そのものの差し替え・圧縮

## 想定される落とし穴

- **インラインスクリプトの置き場所**: 静的エクスポートなので、`<script dangerouslySetInnerHTML>` を演出の要素の直前に置けば、HTML の解析中に同期で実行され、演出が描かれる前に `data-intro-seen` が付く。`next/script` の `afterInteractive` などを使うと間に合わず、2 回目でも一瞬演出が出る
- `document.documentElement` に属性を足すので、React の hydration 警告が出る場合がある。`<html>` は `app/layout.tsx` にあり、属性は React の管理外で付く。警告が出たら止めて報告する(`suppressHydrationWarning` を付けるかは Claude Code が判断する)
- 削除する `GlobalUIController` は、トップ以外ではヘッダーを表示に切り替える役だった。`spec-perf-fonts-icons.md` の段階 A でヘッダーが常に表示になっていることを前提にしている。段階 A が入っていなければ止めて報告する
- `next build` はネットワークが要る。サンドボックスで失敗したら tsc と lint までで止めて報告する。`npm run build` は実行しない(IndexNow へ送信する)
