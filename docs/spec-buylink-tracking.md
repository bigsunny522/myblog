# 購入リンクの rel="sponsored" とクリック計測

関連: `docs/site-update-2027/plan.md` の今月 ⑤。2026-12-07 作成。ほかの 2 本(`spec-perf-fonts-icons.md`・`spec-home-entry.md`)と触るファイルが重ならないので、順番は問わない。

## 背景

- 記事の購入リンク(`components/MDXComponents.tsx` の `BuyLink`)と、愛用ガジェットのリンク(`components/GearDetails.tsx`)の Amazon・楽天リンクは、アフィリエイトのリンクだが `rel="noopener noreferrer"` だけで `sponsored` がない。Google は広告・アフィリエイトのリンクに `rel="sponsored"` を付けるよう求めている
- どの記事のどのリンクが押されたかを測っていない。レビュー記事の効果(読まれた先で買われているか)を判断する材料がない

記事中のアフィリエイトリンクは、2026-12-07 の時点ですべて `BuyLink` / `BuyLinks` 経由(Markdown の素のリンクで Amazon・楽天を張っている箇所はない)。

## 変更対象

- `components/MDXComponents.tsx` — `BuyLink` の `rel` と `data-` 属性
- `components/GearDetails.tsx` — Amazon・楽天・公式ストアのリンクの `rel` と `data-` 属性
- `components/BuyLinkTracker.tsx` — **新規**。クリックを GA4 に送るクライアントコンポーネント
- `app/layout.tsx` — `<GoogleAnalytics />` の直後に `<BuyLinkTracker />` を置く

触らないファイル:

- `components/GoogleAnalytics.tsx` — 測定 ID や `gtag('config')` は変えない
- `content/posts/**` — 記事本文は変えない
- `components/Footer.tsx` の SNS・ほしい物リストのリンク — 計測対象外

## 仕様

### リンクの属性

| リンク | `rel` | `data-buy-link` |
|---|---|---|
| `BuyLink` の `type="amazon"` | `sponsored noopener noreferrer` | `amazon` |
| `BuyLink` の `type="rakuten"` | `sponsored noopener noreferrer` | `rakuten` |
| `BuyLink` の `type="official"`(と、それ以外の値) | `noopener noreferrer`(今のまま) | `official` |
| `GearDetails` の `link_amazon` | `sponsored noopener noreferrer` | `amazon` |
| `GearDetails` の `link_rakuten` | `sponsored noopener noreferrer` | `rakuten` |
| `GearDetails` の `link_official` | `noopener noreferrer`(今のまま) | `official` |

`GearDetails` のスペック欄にある URL のリンク(`value.startsWith('http')`)は対象外。

`BuyLink` はサーバーコンポーネントのまま変えない(`'use client'` を付けない)。属性を足すだけにする。

### クリック計測(`components/BuyLinkTracker.tsx`)

- `'use client'`。何も描画しない(`return null`)
- `useEffect` で `document` に `click` と `auxclick`(中クリック)のリスナーを 1 つずつ登録し、アンマウントで外す。キャプチャ段階(`{ capture: true }`)で登録する
- イベントの `target` から `closest('a[data-buy-link]')` でリンクを探し、見つかったときだけ次を送る

  ```ts
  window.gtag?.('event', 'buy_link_click', {
    link_type: a.dataset.buyLink,              // 'amazon' | 'rakuten' | 'official'
    link_domain: new URL(a.href).hostname,
    page_path: window.location.pathname,
    transport_type: 'beacon',
  });
  ```

- `auxclick` は `button === 1`(中クリック)のときだけ送る
- `window.gtag` がない(広告ブロックなどで GA が読めない)ときは何もしない。例外を出さない
- `window.gtag` の型は、このファイル内で `declare global { interface Window { gtag?: (...args: unknown[]) => void } }` とする。プロジェクト内にすでに同じ宣言があればそれを使う
- リンクの遷移を止めない(`preventDefault` しない)

## 受け入れ条件

- [ ] `npx tsc --noEmit` が通る
- [ ] `npm run lint` で、変更・追加したファイルに新しい指摘がない(既存分と分けて報告する)
- [ ] `grep -n "sponsored" components/MDXComponents.tsx components/GearDetails.tsx` で、上の表の Amazon・楽天の 4 か所が出る
- [ ] 以下は Claude Code が確認する
  - [ ] `next build` 後、`out/blog/benq-screenbar-halo2-review.html` の Amazon・楽天のリンクに `rel="sponsored noopener noreferrer"` と `data-buy-link` が付いている
  - [ ] `next dev` でレビュー記事の購入リンクを押すと、`window.dataLayer` に `buy_link_click` のイベントが 1 回だけ積まれる(`link_type`・`link_domain`・`page_path` が入っている)
  - [ ] 公式ストアのリンクには `sponsored` が付かない

## 対象外

- GA4 の管理画面での設定(カスタムディメンション `link_type` の登録、キーイベント化)— オーナーが GA4 で行う
- Footer のリンク、記事本文中の通常のリンク
- アフィリエイトの表記(PR 表記)の見直し

## 想定される落とし穴

- `BuyLink` は `BuyLinks` の `links` 配列からも呼ばれる。両方の経路で属性が付くこと(`BuyLink` 本体に付ければ両方に効く)
- `click` と `auxclick` の両方を聞くので、左クリックで 2 回送らないこと(`auxclick` は左クリックでは発火しないが、`button` を確かめる)
- `next build` はネットワークが要る。サンドボックスで失敗したら tsc と lint までで止めて報告する。`npm run build` は実行しない(IndexNow へ送信する)
