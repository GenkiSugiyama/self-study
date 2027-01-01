# 01. Astro の基本

Astro はビルド時に HTML を生成し、ブラウザで動かす必要がある部品にだけ JavaScript を送れるフレームワークです。
CMS のデータをもとに大量のページを作るマーケティングサイトやメディアに向いています。
この章の目標はコードを読んで、いつ、どこで実行されるかを判断できるようになることです。

ビルド時に実行されるコードと、ブラウザで実行されるコードを分けて考えましょう。

> この教材は Astro 7.4 / `@astrojs/vue` 7.1 / Vue 3.5 で、サンプルのビルドと型チェック（`astro check`）を確認しています。
> API の詳しい仕様は [Astro 公式ドキュメント](https://docs.astro.build/ja/) を参照してください。

## 1. SSG（静的サイト生成）とは

バックエンドの処理にたとえると、SSG はバッチ処理に近い仕組みです。リクエストを受けるたびに HTML を生成する代わりに、ビルド時にまとめて生成しておきます。

```
            ┌──────────── ビルド時（yarn build / npm run build）────────────┐
CMS の API ─┤  ページのコードを実行 → データを取得 → HTML を書き出す（dist/）   │
            └────────────────────────────────────────────────────────────┘
                                         │ dist/ をそのまま配信（Netlify など）
                                         ▼
ブラウザ ── HTML を受け取って表示（必要な部品だけ JS で動かす）
```

データを取得して HTML を生成するタイミングに注目すると、SSG の特徴が分かります。

| 性質 | 理由 |
| --- | --- |
| 表示が速い・サーバーが落ちにくい | 配信するのは作り置きの HTML だけだから |
| CMS を更新しても、**再ビルドするまでサイトは変わらない** | データの取得はビルド時の 1 回だけだから |
| frontmatter で `window` や `document` は使えない | ビルド時にコードを実行するのはブラウザではなく Node.js だから |
| ビルド時だけ使う API トークンは、ブラウザには送られない | トークンを使ったコードはビルド時に実行される。ただし、HTML に書き出した値は誰でも読める |

> **注意:** Astro はサーバーで動かす（SSR）こともできますが、この教材は SSG を前提にします。

## 2. `.astro` ファイルの構造

`.astro` ファイルは frontmatter（`---` で囲んだ部分）、テンプレート、スタイルの 3 つの部分から成ります。

```astro
---
// ① frontmatter: ビルド時に Node.js で 1 回だけ実行される TypeScript
import BaseLayout from '../layouts/BaseLayout.astro'
import { getEntries } from '../lib/cms'

const { items } = await getEntries({ contentType: 'news' }) // await をそのまま書ける
const title = 'お知らせ'
---

<!-- ② テンプレート: HTML + JSX 風の式。ビルド時に HTML に変換される -->
<BaseLayout title={title}>
  <h1>{title}</h1>
  <ul>
    {items.map((item) => <li>{String(item.fields.title)}</li>)}
  </ul>
  {items.length === 0 && <p>お知らせはありません</p>}
</BaseLayout>

<!-- ③ スタイル: 既定でこのファイルの中だけに効く（スコープ付き） -->
<style>
  h1 {
    font-size: 2rem;
  }
</style>
```

それぞれの役割を確認しましょう。

- frontmatter のコードはブラウザに送られません。ここに `console.log` を書くと、ビルドを実行したターミナルにログが出ます
- テンプレートの `{ }` の中は JavaScript の式です。条件分岐は `&&` や三項演算子、繰り返しは `map` で書きます
- `<style>` で指定したスタイルは既定でそのコンポーネントだけに適用されます。全体に適用したいときは `<style is:global>` やグローバルな CSS ファイルを使います

### ブラウザで動かしたいときは `<script>`

`.astro` ファイルの `<script>` タグに書いたコードは、Astro がまとめてバンドルし、ブラウザが実行します。
同じファイルに書いていても、frontmatter のコードはビルド時に実行される点に注意してください。

```astro
---
console.log('これはビルド時にターミナルに出る')
---
<button id="hello">押す</button>
<script>
  console.log('これはブラウザのコンソールに出る')
  document.getElementById('hello')?.addEventListener('click', () => alert('hello'))
</script>
```

## 3. コンポーネントと props

`.astro` ファイルは、そのまま**コンポーネント**として別のファイルから使えます。
コンポーネントは `Astro.props` で props を受け取ります。`interface Props` で型を定義しておくと、呼び出し側で入力補完と型チェックを利用できます。

```astro
---
// src/components/PriceCard.astro
interface Props {
  name: string
  price: number
  note?: string // 省略可能
}

const { name, price, note = '税込' } = Astro.props // 既定値は分割代入で
---

<div class="card">
  <h3>{name}</h3>
  <p>{price.toLocaleString()}円（{note}）</p>
</div>
```

```astro
---
import PriceCard from '../components/PriceCard.astro'
---
<PriceCard name="ライト" price={1000} />
```

## 4. レイアウトとスロット

ページ共通の `<html>`・`<head>`・ヘッダー・フッターは**レイアウト**にまとめます。
レイアウトも普通の `.astro` コンポーネントで、中身を差し込む場所に `<slot />` を置きます。

```astro
---
// src/layouts/BaseLayout.astro
interface Props {
  title: string
  description?: string
}
const { title, description = '既定の説明文' } = Astro.props
---

<!doctype html>
<html lang="ja">
  <head>
    <meta charset="UTF-8" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <slot name="head" /> <!-- 名前付きスロット: ページごとに head に足したいもの -->
  </head>
  <body>
    <slot /> <!-- 既定のスロット: ページの本文が入る -->
  </body>
</html>
```

```astro
---
import BaseLayout from '../layouts/BaseLayout.astro'
---
<BaseLayout title="トップ">
  <link rel="preload" as="image" href="/hero.avif" slot="head" />
  <h1>ようこそ</h1>
</BaseLayout>
```

`slot="head"` を付けた要素は名前付きスロットに、それ以外は既定のスロットに入ります。
「ページごとに FV（ファーストビュー）の画像だけ preload したい」のような場面で、名前付きスロットがよく使われます（05 で詳しく扱います）。

## 5. ファイルベースのルーティング

`src/pages/` からファイルまでのパスによって、ページの URL が決まります。

| ファイル | URL |
| --- | --- |
| `src/pages/index.astro` | `/` |
| `src/pages/about.astro` | `/about` |
| `src/pages/news/index.astro` | `/news` |
| `src/pages/news/[slug].astro` | `/news/xxx`（**動的ルート**。次の節） |
| `src/pages/[category]/[slug].astro` | `/aaa/bbb`（パラメータは複数でもよい） |

### 出力形式の設定（`build.format` と `trailingSlash`）

同じ `/about` でも、ビルド後のファイルの置き方は設定で変わります。

| `build.format` | `src/pages/about.astro` の出力 | `Astro.url.pathname`（ビルド時） |
| --- | --- | --- |
| `'directory'`（既定） | `dist/about/index.html` | `/about/` |
| `'file'` | `dist/about.html` | `/about.html` |

`'file'` のとき、ビルド時の `Astro.url.pathname` に **`.html` が付く**ことに注意してください。
canonical URL やパンくずのように、現在の URL から別の URL を作るコードでは `.html` を取り除く処理が必要になることがあります。

公式ドキュメントでは、開発サーバーとビルドで挙動をそろえるために、`'file'` なら `trailingSlash: 'never'`、`'directory'` なら `'always'` を組み合わせることが勧められています。
**URL の末尾スラッシュは SEO（canonical・重複 URL）に関わる**ので、プロジェクトの設定を必ず確認しましょう。

## 6. 動的ルートと `getStaticPaths`

SSG で `[slug].astro` のような動的ルートを使う場合は、ビルド時に生成するページの URL をすべて指定する必要があります。
どのページを生成するかを決めるのが `getStaticPaths` です。ここで返さなかった URL のページは生成されないので、アクセスすると 404 になります。

```astro
---
// src/pages/news/[slug].astro
import BaseLayout from '../../layouts/BaseLayout.astro'
import { getEntries } from '../../lib/cms'

export async function getStaticPaths() {
  const { items } = await getEntries({ contentType: 'news' })

  return items
    .filter((item) => typeof item.fields.slug === 'string') // slug がないものはページを作れない
    .map((item) => ({
      params: { slug: item.fields.slug as string }, // URL の [slug] の部分
      props: { item },                              // ページに渡すデータ
    }))
}

// ここから下は、上で返したページの数だけ（1 ページずつ）実行される
const { item } = Astro.props
---

<BaseLayout title={String(item.fields.title)}>
  <h1>{String(item.fields.title)}</h1>
</BaseLayout>
```

バックエンドのバッチ処理と比べてみましょう。

- `getStaticPaths` で生成するページの一覧を作り、その下のコードで 1 件ずつ HTML を生成します
- `params` は URL を決める値で、主キーに相当します。`props` はそのページに表示するデータで、取得済みのレコードに相当します
- `params` の値には文字列を使います。`params` が重複すると同じ URL のページを 2 回生成することになるので、CMS 側で slug が重複しないようにしているか確認しましょう

### よくある落とし穴: 取得件数の上限

CMS の API では通常、1 回に取得できる件数に上限があります。たとえば、件数を指定しなければ 100 件、指定しても最大 1000 件という場合があります。
`limit` に固定の値を指定して 1 回しか取得しないと、記事数が上限を超えたときに古い記事のページが生成されなくなります。
ページが欠けてもビルドは成功するので、見落としやすい問題です。

全件を取得するには、バックエンドでも使うページネーションでデータを何回かに分けて取得します。

```ts
// 全件取得する（skip / limit でページを送る）
async function getAllEntries(contentType: string) {
  const limit = 100
  const all = []
  for (let skip = 0; ; skip += limit) {
    const { items, total } = await getEntries({ contentType, limit, skip })
    all.push(...items)
    if (skip + limit >= total) break
  }
  return all
}
```

> **改善のタネ:** 固定の `limit` で全件取得しているコードがあれば、件数が増えたときにページが欠けるリスクがあります。
> 今の件数と上限の差を調べると、改善提案の根拠になります。

## 7. CMS のデータに型を付ける

ヘッドレス CMS の SDK では、戻り値の `fields` に `unknown` に近い型を使っていることがよくあります。
テンプレートのあちこちで `as string` や `String(...)` を使って型を合わせるだけでは、必要なフィールドが欠けていたり、値の型が違っていたりしても気づけません。

バックエンドで外部 API のレスポンスをドメインモデルに変換するのと同じように、CMS のデータを受け取ったところで一度だけ変換しましょう。

```ts
// src/lib/news.ts
import type { CmsEntry } from './cms'

// ページで使う形（ドメインモデル）
export interface News {
  slug: string
  title: string
  publishedAt: Date
}

// CMS の生データ → News。必須フィールドがなければ null を返す
export function toNews(entry: CmsEntry): News | null {
  const { slug, title, publishedAt } = entry.fields
  if (typeof slug !== 'string' || typeof title !== 'string' || typeof publishedAt !== 'string') {
    console.warn(`[news] 必須フィールドが欠けています: ${entry.sys.id}`) // ビルドログで気づけるように
    return null
  }
  return { slug, title, publishedAt: new Date(publishedAt) }
}
```

```ts
// 使う側: null を取り除くと、以降は News[] として安全に扱える
const newsList = items.map(toNews).filter((n): n is News => n !== null)
```

データを変換するときは、次の点を確認します。

- `(n): n is News => ...` は **型ガード**（型の述語）です。`filter` の後の型が `News[]` に絞り込まれます
- 必須項目が欠けたデータをそのまま除外するか、ビルドを失敗させるかは設計時に決めます。たとえば、お知らせが 1 件欠けたときにサイト全体のリリースを止めるべきか、考えてみましょう
- 公式 SDK によってはコンテンツモデルから型を生成する仕組みもあります。チームで採用しているかを確認しましょう

## 8. アイランド（Islands）と `client:*` ディレクティブ

Astro で最も大切なのは、どの部品をブラウザで動かすかを判断することです。

Astro のページに Vue や React のコンポーネントを置くと、既定では HTML だけが出力されます。コンポーネントの JavaScript はブラウザに送られません。
そのため、ボタンが表示されても、クリックしたときに実行するように書いた処理は動きません。

```astro
---
import Accordion from '../components/Accordion.vue'
---
<Accordion />              <!-- HTML だけ。開閉しない -->
<Accordion client:load />  <!-- HTML + JS。ブラウザで Vue が動き、開閉する -->
```

`client:*` を付けた部品だけが、ブラウザで Vue コンポーネントとして動き始めます。このように、出力済みの HTML にブラウザで動作を加えることをハイドレーションと呼びます。
静的なページの中で、こうして独立して動く部品をアイランド（島）と呼びます。

| ディレクティブ | いつ JS を読み込んで動かすか | 向いている部品 |
| --- | --- | --- |
| （なし） | 動かさない（HTML だけ） | 見た目だけの部品。**基本はこれ** |
| `client:load` | ページを読み込んだらすぐ | FV にあり、すぐ操作されるもの（ヘッダーのメニューなど） |
| `client:idle` | ブラウザの手が空いたら | すぐでなくてよいもの（チャットボタンなど） |
| `client:visible` | 画面に入ったら | ページ下部のもの（FAQ のアコーディオン、カルーセルなど） |
| `client:media="(query)"` | メディアクエリに合ったら | 特定の画面幅でだけ動くもの（SP のハンバーガーメニューなど） |
| `client:only="vue"` | ブラウザでだけ描画（HTML は出さない） | ブラウザの情報がないと描画できないもの。**HTML に中身が出ないので SEO に注意** |

### ハイドレーションが必要かの判断

`client:*` を付けるかどうかは、そのコンポーネントの処理をブラウザで実行する必要があるかで判断します。

| コンポーネントの中身 | ハイドレーション |
| --- | --- |
| props を受け取って表示するだけ | **不要** |
| `@click` などのイベントで状態が変わる | 必要 |
| `mounted()` で `window` の幅を見る、`IntersectionObserver` を使う | 必要（`mounted()` はブラウザでしか動かないため） |
| ストア（Nanostores など）の値を読んで表示を変える | 必要 |
| 子コンポーネントが動くだけ | その子だけハイドレートできないか検討する |

ハイドレーションには、必ず次の処理が伴います。

- その部品のコードと Vue 本体の JS をダウンロードする
- ブラウザで Vue を起動して、HTML と仮想 DOM を突き合わせる（メインスレッドを使う）

動きのない部品まで `client:load` にしていると、JS が大きくなり、表示の速さや操作への反応（05 で扱う LCP・INP）が悪くなります。

> **改善のタネ:** 既存のコードに `client:load` が大量にあるなら、「本当に動く必要があるか」を 1 つずつ見直すだけで JS を減らせます。
> ビルド前後で `dist/` の JS のサイズを比べると、効果を数字で示せます（課題 2 でやります）。

### ハイドレーションと SSR の関係（Vue コンポーネントの場合）

`client:*` を付けた Vue コンポーネントも、`client:only` を除いて、まずビルド時に HTML として描画されます（SSR）。その後、ブラウザで Vue が動き始めます。
Vue のライフサイクルのうち、どの処理がどこで実行されるかを見てみましょう。

| フック | ビルド時（SSR） | ブラウザ |
| --- | --- | --- |
| `data()` / `computed` / `created()` | 動く | 動く |
| `mounted()` | **動かない** | 動く |

たとえば、`mounted()` で画面幅を調べて `isPc` を true にし、`v-if="isPc"` で PC 用の内容を表示する場合を考えます。
ビルド時は `isPc` が false のままなので、生成された HTML に PC 用の内容は含まれません。
このため、検索エンジンが最初の HTML だけを読むと、PC 用の内容を取得できません。また、JS が動き始めたときにレイアウトがずれることがあります（CLS）。

画面幅で見た目を変えるだけなら、**JS ではなく CSS のメディアクエリ**で切り替えるのが基本です（03 で扱います）。

### props は「シリアライズできる値」だけ

ハイドレートする部品に渡した props は、ブラウザで Vue を起動するために **HTML の中に埋め込まれます**。
そのため、次の点に気をつけます。

- 関数は渡せない。渡せるのは文字列・数値・配列・オブジェクト・`Date` など
- CMS のエントリーなど、大きなオブジェクトを丸ごと渡すと、その分だけ HTML のサイズが増える。渡す値は必要なフィールドに絞る
- 渡した値は HTML のソースから誰でも読めるので、公開してはいけない値を渡さない

## 9. Astro で書くか、Vue で書くか

| 部品の性質 | 書き方 |
| --- | --- |
| ページ、レイアウト、データの取得 | `.astro` |
| 見た目だけの部品（見出し、カード、静的なセクション） | `.astro` が基本。チームで Vue に統一している場合は Vue でもよいが、`client:*` は付けない |
| 状態を持つ・イベントに反応する部品 | Vue（`client:*` を付ける） |

チームの既存コードがすべて Vue で書かれていることもあります。その場合、**新しく作る部品は方針に合わせつつ、`client:*` を付けるかどうかだけは毎回判断する**のが現実的です。

## 問題

問題文は [exercises.md](exercises.md) にあります。

| # | 種類 | 内容 | 目安 |
| --- | --- | --- | --- |
| Q1〜Q6 | コードを読む | 実行される場所、ハイドレーションの要否、`getStaticPaths`、取得件数の上限、出力形式 | 1h |
| 課題 1 | 手を動かす | 商品詳細ページを `getStaticPaths` で生成する（型付けとページネーションつき） | 1.5h |
| 課題 2 | 手を動かす | トップページのハイドレーションを見直し、JS の量を比べる | 1h |

Astro 7 のサンプルを起動するには Node 22.23.4 以上が必要です。古いバージョンを使っている場合は、fnm などで 24 系に切り替えてから次のコマンドを実行してください。

```bash
cd frontend/01_astro/sample
npm install
npm run dev      # http://localhost:4321
```

```bash
npm run build    # dist/ に出力される。ビルドログも確認する
```

## 説明できるようにしておくこと

レビューや設計の相談で、次のように言えれば十分です。

- 「SSG なので、frontmatter と `getStaticPaths` はビルド時に 1 回だけ動きます。CMS を更新したら再ビルドが必要です」
- 「このコンポーネントは props を表示しているだけなので、`client:load` は外して HTML だけにできます。JS が○KB 減ります」
- 「`mounted()` で画面幅を判定しているので、ビルド時の HTML には PC 用の中身が出ません。CSS のメディアクエリで切り替えれば、JS なしで済みます」
- 「`limit` が固定なので、件数が上限を超えるとページが生成されません。`skip` で全件取得するようにしましょう」
