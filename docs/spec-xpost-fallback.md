# XPost の取得失敗時に X 公式の埋め込みへ切り替える

## 背景

`<XPost id>`(`components/XPost.tsx`)は react-tweet の `<Tweet>` で、ビルド時・SSR 時に `https://cdn.syndication.twimg.com/tweet-result` から投稿を取得して静的 HTML にしている。

2026-12-19 以降、この取得が **403 Forbidden** になる(Mac mini のローカルから、どの投稿 ID でも 403。ブラウザから同じ URL を叩いても 403)。X 公式の埋め込みページ(`platform.twitter.com/embed/Tweet.html`)は同じ回線のブラウザで正常に表示できる。公式側は追加の難読化パラメータを付けて取得しており、react-tweet 3.3.1(最新)はそれに対応していない。

結果として、記事の埋め込みはすべて react-tweet の「Tweet not found」になる。本番ビルド(Cloudflare Pages の CI)でも同じ 403 になれば、次に公開する記事から埋め込みが消える(#05 までは以前のビルドなので表示されている)。

取得の難読化パラメータを再現して回避することはしない。取得に失敗した投稿だけ、X 公式の埋め込み(widgets.js)をブラウザ側で読み込んで表示する。

## 変更対象

触るファイル:

- `components/XPost.tsx` — react-tweet の取得に失敗したとき、「Tweet not found」の代わりに新しいフォールバックを出す
- `components/XPostEmbedFallback.tsx`(新規)— X 公式の埋め込みを表示するクライアントコンポーネント
- `docs/components.md` — `<XPost>` の説明(「投稿はビルド時に取得され…」の段落)を、フォールバックの動きに合わせて直す

触らないファイル:

- `components/MDXComponents.tsx` — `XPost` の公開名・props は変えないので不要
- `content/posts/**` — 記事側の書き方は変えない
- `package.json` — 依存は追加しない(widgets.js は `<script>` で読み込む)

## 仕様

### XPost.tsx

- props(`id: string`、`caption?: string`)と、`id` が数字でないときに `null` を返す既存の動きはそのまま
- `<Tweet>` に `components={{ TweetNotFound: () => <XPostEmbedFallback id={id} /> }}` を渡し、取得失敗・削除済みのときにフォールバックを出す
- 現在の `onError`(エラーを文字列にして `console.warn` し、`undefined` を返す)は残す。エラーオブジェクトをそのまま `console.error` に渡すと、Next 16 の開発サーバーがブラウザへログを転送する際に失敗し、ページ全体が「Application error」になるため
- `<figure>`・幅 550px の枠・`figcaption` の見た目は変えない

### XPostEmbedFallback.tsx(新規)

- 先頭に `'use client'`。props は `{ id: string }`
- 描画する HTML(JS が動かない環境でもリンクとして読める形):
  ```html
  <blockquote class="twitter-tweet" data-dnt="true" data-lang="ja" data-theme="light|dark">
    <a href="https://twitter.com/i/status/<id>">X でこの投稿を見る</a>
  </blockquote>
  ```
  - `data-theme` はマウント後に `window.matchMedia('(prefers-color-scheme: dark)')` で決める(サイトのダークモードは `prefers-color-scheme`)。SSR では `light` を出し、ハイドレーション不一致を避けるため、変更は `useEffect` の中で行う
  - リンクは `target="_blank" rel="noopener noreferrer"`
  - 読み込み前のリンクの見た目は、記事本文のリンクと同程度の控えめなもの(Tailwind で `text-sm` 程度・中央寄せ)。高さ確保のための固定 height は付けない
- `useEffect` で widgets.js を読み込み、要素を描画させる:
  - `https://platform.twitter.com/widgets.js` を `<script async charset="utf-8">` で **1ページに1回だけ** 追加する(`id="twitter-wjs"` で重複を確かめる)。`next/script` は使わない(静的エクスポートと記事内の複数インスタンスで扱いがややこしいため)
  - スクリプトがすでに読み込み済み(`window.twttr?.widgets` がある)なら、すぐに `window.twttr.widgets.load(<この blockquote の親要素>)` を呼ぶ。未読み込みなら、スクリプトの `load` イベント後に同じことをする。同じ記事に 10 件あっても、スクリプトは1本・各インスタンスが自分の親要素だけを `load` する
  - `app/template.tsx` のページ遷移(クライアント遷移)で記事を開いた場合も描画されること(マウントごとに `load` を呼ぶので満たせるはず)
  - `window.twttr` の型は、このファイル内で最小限の `declare global` を書く(`any` を避ける)
- 読み込みに失敗した場合(広告ブロッカーなど)はリンクがそのまま残るだけでよい。エラー表示は出さない

## 受け入れ条件

- [ ] `npx tsc --noEmit` が通る
- [ ] `npx eslint components/XPost.tsx components/XPostEmbedFallback.tsx` が通る(リポジトリ全体の `npm run lint` は既知のエラーで exit 1 になるので、変更したファイルだけ)
- [ ] `npm run check:posts` が通る
- 以下は Claude Code 側で確かめる(実装担当のサンドボックスでは dev サーバー・ブラウザが動かないため):
  - [ ] `npm run dev` で `http://localhost:3000/blog/gadget-weekly-2026-12-19` を開くと「Application error」も「Tweet not found」も出ず、10 件の投稿が X 公式の埋め込みとして表示される
  - [ ] SSR の HTML(`curl`)に `blockquote class="twitter-tweet"` と `https://twitter.com/i/status/<id>` のリンクが 10 件ある
  - [ ] `widgets.js` の `<script>` は1本だけ
  - [ ] 取得が成功する環境では、従来どおり react-tweet の静的な埋め込みになる(コード上で、成功時の経路を変えていないことを差分で確かめる)

## 対象外

- syndication API の難読化パラメータを再現して react-tweet の取得を直すこと(X の取得制限の回避になるのでやらない)
- 投稿データを JSON でリポジトリにキャッシュする仕組み
- react-tweet の更新・置き換え
- 本番ビルド(`npm run build`)の実行。IndexNow に送信してしまうため

## 想定される落とし穴

- `XPost` はサーバーコンポーネントとして MDX(`next-mdx-remote/rsc`)から使われている。`XPost.tsx` に `'use client'` を付けない。クライアント部分は新しいファイルに分ける
- `components` に渡す関数はサーバー側で呼ばれるだけなので、クライアントへのシリアライズは起きない。`XPostEmbedFallback` 自体は `id`(文字列)だけを受け取る
- widgets.js は blockquote を iframe に置き換える。React が管理する DOM を外部スクリプトが書き換えるので、`blockquote` は親の `div`(ref を付ける)の中に置き、親 `div` 自体は React が再描画しない作りにする(props が変わらない限り再描画されないので、通常は問題にならない)
- React の StrictMode(開発時)で `useEffect` が2回走っても、スクリプトが2本にならず、同じ要素が二重に描画されないこと(widgets.js は処理済みの blockquote を置き換えるので2回目の `load` は無害なはずだが、スクリプトの追加は必ず重複を確かめる)
