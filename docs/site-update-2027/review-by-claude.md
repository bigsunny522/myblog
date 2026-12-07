# Codex の分析へのレビュー(Claude Code)

対象: `docs/site-update-2027/codex-analysis.md`(gpt-6.2-astra / high)。2026-12-07。

## 実物で確かめた Codex の指摘(すべて正しかった)

| 指摘 | 確認結果 |
|---|---|
| `app/template.tsx` が全ページを `opacity: 0` で包む | 正しい。配信 HTML(BenQ 記事)に `style="opacity:0;transform:scale(0.95)"` がある。**JS が動くまで本文が透明** |
| `/reviews` に本文が載る | 正しい。`lib/mdx.ts:51` の `content` をそのまま `FilteredBlogList` に渡している(`app/reviews/page.tsx:56`) |
| BenQ の FAQ が画面に出ていない | 正しい。frontmatter の `faqs` は JSON-LD にだけ出て、`<script>` を除いた HTML に質問文がない。Google の FAQ 構造化データの指針(画面に表示されている内容であること)に反する |
| BenQ 記事で H1 が 2 つ | 正しい。MDX 本文 24 行目の `# BenQ ScreenBar Halo 2 レビュー` が 2 つ目の `h1` になる |
| Xiaomi のネタ帳が「非公開」のまま | 正しい(`content/ideas/xiaomi-18-pro-series.md:16`)。状態の手入力がずれる実例 |

## 指摘

| 該当箇所 | 指摘 | 根拠 | 重要度 |
|---|---|---|---|
| ロードマップ「3か月 ①」 | **速度改善を 3 か月に置いたのは遅すぎる。** `opacity:0` は「JS が届くまで本文が見えない」状態で、Lighthouse のモバイル想定では LCP 27〜28 秒・トップの Performance 36。原因は全ページ共通で、修正は `template.tsx` の削除・`localFont` の置き換えなど数ファイル。計測より先にやっても計測の邪魔にならない(むしろ前後比較の基準は Lighthouse で取れる) | Lighthouse 12.2.1 の結果(`claude-analysis.md` §2)、配信 HTML | 高 |
| B「速度」 | keifont の転送 2.7MB は指摘しているが、**`skyblue.png`(806KB、1667×1667)が favicon・apple-touch-icon として全ページで読まれる**点が抜けている | `app/layout.tsx:44,46`、Lighthouse の転送量上位 2 位 | 中 |
| A-1「週刊タグを連載の定位置に」 | 新しい連載ページを作らずタグページを使う案には賛成(二重管理を避けられる)。ただしタグページの `<title>`・説明文は汎用のままなので、**週刊タグだけ専用の説明・見出しを出せる仕組み**(taxonomy.json にシリーズ説明を持たせる等)が要る。これを書かないと実装で汎用タグページのままになる | `app/tags/[tag]/page.tsx:14-39` | 中 |
| A-3 RSS | 賛成。対象を「公開かつ一覧掲載」にする点も妥当 | — | — |
| C「サイトマップ」 | 「公開かつ `listed: false` はサイトマップに含める」は AGENTS.md の定義(公開・インデックス可だが一覧に出さない)と合っている。Claude 側は「`app/sitemap.ts` を消す」としか書いていなかったので、Codex の条件の明文化を採る | `AGENTS.md` 記事フロントマター節 | — |
| D「制作時間を 4 号分記録」 | 方向は良いが、オーナー 1 人・スマホ中心の運用で手作業の記録は続かない。**`/gadget-weekly` と `/publish` のスキルが開始・終了時刻をノートに自動で書く**形にする | 運用の実態(terminal のセッション記録は自動) | 中 |
| E ダッシュボード | 「terminal のプロジェクト+1 企画 1 タスクで手動から」は、既存機能で始められる点で良い。ただし**公開状態をタスクに手入力すると、Codex 自身が指摘した Xiaomi と同じずれが起きる**。状態(非公開/PR/公開)は myblog 側から機械的に送り、人が入れるのは締切と次の作業だけにすべき | `codex-analysis.md` E 節の Xiaomi の例 | 高 |
| 全体 | **コンテンツ方針(何を書くか)の提案がほぼない。** 週刊は検索では大手に勝ちにくく、1 週間で価値が下がる。長く読まれる記事の種類(その後レビュー・比較・AI を使った運営記)を決めないと、計測しても次の打ち手が出ない | — | 中 |
| 全体 | 抜け: 購入リンクの `rel="sponsored"`、`/dashboard` `/tools` `/portfolio` をブログから分ける話、OG 画像が元画像のまま(BenQ は 4.3MB の PNG)、IndexNow 入りの `build` の罠(PR 検証では除外済みという Codex の確認は正しい) | `components/MDXComponents.tsx:270-281` ほか | 低〜中 |

## Claude 側の分析で直すこと(Codex の指摘を受けて)

- §2 の「最大の問題」に `template.tsx` の `opacity:0` を加え、**LCP の主因はこちら**と書き直す(keifont は転送量の主因、`opacity:0` は表示の主因)
- §3.2 の「連載ページを新設」を「週刊タグページを連載の入口に格上げ」に変える
- §5 に「一覧への本文の受け渡しをやめる」を加える
- §3.1 に「FAQ を画面にも出す」「記事本文の `#` 見出しを禁止(check:posts で検出)」を加える
