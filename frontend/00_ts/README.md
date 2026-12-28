# 00. モダン JavaScript と TypeScript の基礎

Astro・Vue・React・Next.js のどれを書くときも、土台は JavaScript と TypeScript です。
ここが曖昧なままフレームワークに進むと、問題が起きたときに「フレームワークの問題なのか、言語の問題なのか」を切り分けられません。
このテーマでは、Go の経験を手がかりに、**レビューで指摘されやすい言語の挙動**を押さえます。

キーワードは **「実行時には型がない。型は、確かめた分だけ信じられる」** です。

> この教材は TypeScript 6.0 / Node.js 22 / Vitest 5 / tsx 4 で、サンプルの型チェックとテストを確認しています。
> 言語の細かい仕様は [MDN](https://developer.mozilla.org/ja/docs/Web/JavaScript) と [TypeScript 公式ドキュメント](https://www.typescriptlang.org/docs/) が正です。

## 進め方

このテーマは 5 つの段階のうち、段階 0〜2 で進めます（段階 3・4 は後で足します）。

| 段階 | やること | ファイル |
| --- | --- | --- |
| 0. 読んで動かす | この解説を読み、各節の「動かしてみよう」で `sample/src/try/` のファイルを実行する。最後に確認クイズ | この README、[exercises.md](exercises.md) |
| 1. なぞって書く | `sample/src/step1/` の `TODO` を、ヒントに沿って埋める | [exercises.md](exercises.md) |
| 2. 仕様だけで書く | `sample/src/step2/` の空の関数を、仕様とテストだけを見て実装し、`/review-me` でレビューを受ける | [exercises.md](exercises.md) |

準備（最初に 1 回だけ）:

```bash
# リポジトリのルートで実行する。sample/ を自分の作業場所にコピーする
mkdir -p workbook/frontend/00_ts && cp -R frontend/00_ts/sample/. workbook/frontend/00_ts/
```

```bash
cd workbook/frontend/00_ts && npm install
```

以降の「動かしてみよう」のコマンドは、`workbook/frontend/00_ts/` で実行します。

## 1. 値と比較

### `const` は「再代入できない」だけ

```ts
const plan = { name: 'ライト', price: 1500 }
plan.price = 1800 // OK: 中身は変えられる
plan = { name: 'X', price: 0 } // 型エラー: 再代入はできない
```

Go の `const` はコンパイル時の定数ですが、JavaScript の `const` は**変数の付け替えを禁止するだけ**です。オブジェクトや配列の中身は変えられます。
変数は基本的に `const` で宣言し、再代入が必要なときだけ `let` を使います（`var` は使いません）。

### `===` を使う

`==` は型を変換してから比べるので、`0 == ''` が `true` になります。**比較は `===` と `!==` を使う**のが基本です。
例外は `value == null` で、`null` と `undefined` の両方をまとめて判定できるので、意図して使われることがあります。

### `null` と `undefined`

Go のゼロ値に相当するものはなく、「値がない」を表す値が 2 つあります。

| 値 | 意味 | よく出会う場面 |
| --- | --- | --- |
| `undefined` | まだ値が入っていない | 存在しないプロパティ、引数の省略、戻り値のない関数 |
| `null` | 「値がない」と明示した | API や CMS が「未設定」を返すとき |

### truthy と falsy

`if (x)` の条件で `false` 扱いになる値（falsy）は、`false`・`0`・`''`・`null`・`undefined`・`NaN` です。それ以外はすべて truthy です（`'0'`、`[]`、`{}` も truthy）。

**落とし穴:** `if (!price)` と書くと、`price` が `null` のときだけでなく **0 のときも**当てはまります。「値がない」と「0 / 空文字」を区別したいときは `price == null` で判定します。

> **動かしてみよう:** `npm run try -- src/try/01_values.ts`
> `values` の配列に値を足して、truthy か falsy かを予想してから実行してみましょう。

## 2. モジュール

1 ファイルが 1 つのモジュールです。`export` したものだけが、他のファイルから `import` できます。

```ts
// lib/price.ts
export const TAX_RATE = 0.1 // 名前付きエクスポート
export function withTax(price: number): number {
  return Math.round(price * (1 + TAX_RATE))
}

// pages/index.ts
import { withTax, TAX_RATE } from './lib/price' // 名前付きは {} で受け取る
import type { Product } from './types' // 型だけを import するときは import type
```

`export default` もありますが、import する側が好きな名前を付けられるので、名前がそろわず検索しにくくなります。
フレームワークがデフォルトエクスポートを求める場所（Next.js のページなど）以外は、**名前付きエクスポートにそろえる**プロジェクトが多いです。

Go との違い: Go はパッケージ（ディレクトリ）単位で公開範囲が決まり、大文字で始まる名前が公開されます。JavaScript は**ファイル単位**で、`export` を付けたものだけが公開されます。

## 3. よく使う書き方

### 分割代入とスプレッド

```ts
const { name, price } = plan // プロパティを取り出す
const [first, ...others] = plans // 配列の先頭と残り
const copy = { ...plan, price: 2000 } // コピーして一部を上書き
```

**落とし穴:** スプレッドのコピーは**浅い**コピーです。ネストしたオブジェクトは元と共有されるので、コピー側で `copy.options.trial = false` とすると、元のオブジェクトも変わります。

### `?.`（オプショナルチェーン）

`plan.options?.trial` は、`options` が `null` か `undefined` なら、エラーにせず `undefined` を返します。

### `??` と `||` の違い

どちらも「左が使えなければ右を使う」演算子ですが、「使えない」の基準が違います。

| 書き方 | 右を使う条件 | `price` が 0 のとき |
| --- | --- | --- |
| `price \|\| 'お問い合わせ'` | 左が falsy（0、`''` も含む） | `'お問い合わせ'` になってしまう |
| `price ?? 'お問い合わせ'` | 左が `null` か `undefined` | `0` のまま |

**既定値を入れるときは、基本は `??` を使います。** `||` は「空文字も 0 も、まとめて無効として扱いたい」と決めたときだけ使います。

### `map` と `filter`

```ts
const labels = plans
  .filter((p) => p.price != null) // 条件に合うものだけ残す
  .map((p) => `${p.name}: ${p.price} 円`) // 1 つずつ変換する
```

Go の `for` ループで書いていた処理の多くは、`map` / `filter` で書かれます。元の配列は変わりません。

> **動かしてみよう:** `npm run try -- src/try/02_syntax.ts`
> `||` と `??` の行で、フリープラン（0 円）の表示がどう違うかを確かめましょう。

## 4. 非同期

### Promise と `async` / `await`

JavaScript はシングルスレッドで動き、待ち時間のある処理（API の呼び出しなど）は **Promise**（「あとで結果が入る箱」）を返します。
`async` 関数の中で `await` を付けると、結果が入るまで待ってから次の行に進みます。

```ts
async function fetchPlan(id: string): Promise<Plan> {
  const res = await fetch(`https://api.example.com/plans/${id}`)
  return await res.json()
}
```

Go との違い: Go は goroutine を起動しない限り、呼び出しは終わるまで待ちます。JavaScript は**逆**で、`async` 関数を呼んだ時点で処理が始まり、`await` を付けたときだけ待ちます。

### 直列と並列

```ts
// 直列: 1 件ずつ待つ。3 件で 3 倍の時間がかかる
for (const id of ids) {
  results.push(await fetchPlan(id))
}

// 並列: 全部を同時に始めて、まとめて待つ
const results = await Promise.all(ids.map((id) => fetchPlan(id)))
```

`Promise.all` は、渡した順番どおりに結果を返し、**1 つでも失敗したら全体が失敗**します（Go の `errgroup` に近い動きです）。
ただし、何百件も同時に投げると API の制限に引っかかることがあるので、相手の制限に合わせて直列にする判断もあります。

### エラー処理

`await` した Promise が失敗すると、例外として投げられます。`try` / `catch` で受け取ります。

```ts
try {
  const plan = await fetchPlan('a')
} catch (e) {
  // catch した値の型は unknown。Error だと確かめてから使う
  console.error(e instanceof Error ? e.message : e)
}
```

Go のように「戻り値でエラーを返す」のではないので、**どこで失敗が受け止められるのか**を意識してコードを読みます。

> **動かしてみよう:** `npm run try -- src/try/03_async.ts`
> 直列と並列の時間の差、`forEach` の直後に結果が空になることを確かめましょう。

## 5. 型の付け方

### 型推論に任せる

```ts
const count = 3 // number と推論される。: number は書かなくてよい
function total(prices: number[]): number { // 引数と、公開する関数の戻り値には型を書く
  return prices.reduce((sum, p) => sum + p, 0)
}
```

### union とリテラル型

```ts
type Status = 'draft' | 'published' | 'archived' // この 3 つの文字列だけ
type Price = number | null // 数値か null
```

Go の `iota` で作る列挙の代わりに、**文字列のリテラル型の union** がよく使われます。

### 省略可能なプロパティ

```ts
type NewsItem = {
  id: string
  title: string
  url?: string // ないこともある（型は string | undefined）
}
```

### `type` と `interface`

オブジェクトの形はどちらでも書けます。union を書けるのは `type` だけなので、**プロジェクトの方針に合わせる**のが一番です（迷ったら `type` で困ることはほとんどありません）。

## 6. `unknown` と型の絞り込み

### 実行時には型がない

TypeScript の型は、ビルド時のチェックにしか使われず、**実行時には消えます**。
API や CMS から来たデータ、`JSON.parse` の結果、`catch` した値は、実際に何が入っているか分かりません。こうした値は `unknown` 型で受け取ります。

### `as` と `any` は「確かめずに信じる」

```ts
const plan = JSON.parse(text) as Plan // 型を言い張るだけ。中身は確かめていない
```

`price` が文字列の `"1500"` で返ってきても、`as Plan` はエラーになりません。`plan.price + 100` は足し算ではなく、文字列の連結になって `"1500100"` になります。
`any` はさらに強く、型チェックそのものを止めます。**レビューで `as` と `any` を見たら、「なぜ確かめずに信じてよいのか」を確認します。**

### 絞り込み（ナローイング）

`if` で確かめると、その中では TypeScript が型を絞り込んでくれます。

```ts
function describe(value: unknown) {
  if (typeof value === 'string') {
    value.length // ここでは string
  }
  if (typeof value === 'object' && value !== null && 'price' in value) {
    value.price // ここでは price を持つオブジェクト（price の型は unknown）
  }
}
```

`typeof null` は `'object'` になるので、`value !== null` も一緒に確かめます。配列も `'object'` なので、配列を除きたいときは `Array.isArray(value)` も確かめます。

### 型ガード

確かめた結果を、関数の外に伝えたいときは**型ガード**を書きます。戻り値の型を `value is Plan` にすると、`true` を返したときに呼び出し側で `Plan` として扱えます。

```ts
function isPlan(value: unknown): value is Plan {
  return (
    typeof value === 'object' && value !== null &&
    'name' in value && typeof value.name === 'string' &&
    'price' in value && typeof value.price === 'number'
  )
}

if (isPlan(data)) {
  data.price + 100 // Plan として使える
}
```

外部から来たデータは、**受け取った場所（境界）で一度だけ確かめて**、そこから内側では型を信じる、という形にすると、確かめる場所が散らばりません。

> **動かしてみよう:** `npm run try -- src/try/04_narrowing.ts`
> `JSON.parse` に渡す文字列の `price` を数値に変えると、型ガードの結果が変わることを確かめましょう。

## 7. よくある落とし穴

### `forEach` の中の `await` は待ってくれない

```ts
ids.forEach(async (id) => {
  results.push(await fetchPlan(id))
})
console.log(results) // まだ空
```

`forEach` は、渡した関数が返す Promise を待ちません。直列にしたいなら `for...of`、並列にしたいなら `Promise.all` を使います。

### `await` の付け忘れ

```ts
async function save() {
  saveToCms(data) // await がない。失敗しても誰も気づかない
  showMessage('保存しました')
}
```

Promise を `await` も `return` もしないと、失敗が誰にも受け止められません（浮いた Promise）。Go でエラーの戻り値を捨てるのと同じ問題です。
ESLint の `@typescript-eslint/no-floating-promises` ルールで機械的に見つけられます。

### 型を合わせるだけの変換

```ts
const price = Number(fields.price) // "1,500" なら NaN、undefined なら NaN
const slug = String(fields.slug) // undefined なら "undefined" という文字列
```

`Number()` や `String()` は、どんな値も**エラーにせず**変換してしまいます。不正なデータを隠すので、外部データは変換する前に確かめます（6 節）。

## 問題

| 段階 | # | 内容 | 目安 |
| --- | --- | --- | --- |
| 0 | 確認クイズ | 6 問 | 30 分 |
| 1 | 1-1 | `formatPrice`: `null` と 0 を区別して表示する | 15 分 |
| 1 | 1-2 | `loadAll`: 直列の `await` を並列にする | 15 分 |
| 1 | 1-3 | `isNewsItem`: `unknown` を受け取る型ガード | 30 分 |
| 2 | 2-1 | `parseProducts`: CMS のレスポンスを検証して `Product[]` にする | 45 分 |
| 2 | 2-2 | `getAllEntries`: ページネーションで全件を取得する | 45 分 |

問題文は [exercises.md](exercises.md)、解答は [answers.md](answers.md) にあります。

## レビュー観点チェックリスト

`/review-me` はこのチェックリストを基準にレビューします。人のコードを読むときにも使います。

**正しさ**

- [ ] 「値がない」と「0 / 空文字」を区別している（`if (!x)` や `||` で 0 や `''` を消していない）
- [ ] 比較に `===` / `!==` を使っている（`== null` は意図して使っている）
- [ ] `await` の付け忘れがない（Promise を `await` も `return` もせずに捨てていない）
- [ ] `forEach` の中で `await` していない
- [ ] `catch` した値を、`Error` だと確かめてから使っている
- [ ] スプレッドの浅いコピーで、元のオブジェクトを書き換えていない

**型と外部データ**

- [ ] 外部から来たデータ（API、CMS、`JSON.parse`）を `unknown` で受け取り、境界で確かめている
- [ ] `as` と `any` で型をごまかしていない。使うなら、確かめずに信じてよい理由がある
- [ ] `Number()` / `String()` で型を合わせるだけにして、不正なデータを隠していない
- [ ] `filter` で絞り込んだあとの型が正しい（`(p): p is Product => ...`）

**パフォーマンス**

- [ ] 互いに関係のない非同期処理を、直列で待っていない（`Promise.all` にできないか）
- [ ] 逆に、相手の API 制限を超える数の処理を同時に投げていない

**保守性**

- [ ] 変数は `const` が基本で、再代入が必要なときだけ `let` を使っている
- [ ] 名前付きエクスポートにそろっている（フレームワークが求める場所を除く）
- [ ] 公開する関数の引数と戻り値に型が書いてある

## 改善のタネ

- 価格が 0 円のプランだけ「お問い合わせください」と表示される（`||` や `if (!price)` による 0 の取りこぼし）
- 記事が一定数を超えると、古い記事のページが生成されなくなる（取得件数の上限とページネーションの不足）
- 一覧ページのデータ取得を 1 件ずつ直列で待っていて、ビルドが遅い

## 説明できるようにしておくこと

- 「`||` だと 0 円も既定値に置き換わってしまうので、`null` と `undefined` だけを置き換える `??` にしましょう」
- 「`as` は型を言い張るだけで、実行時には何も確かめません。CMS のデータは `unknown` で受け取って、型ガードで確かめてから使いましょう」
- 「この 3 つの取得は互いに依存していないので、`Promise.all` で並列にすると、待ち時間が一番遅いもの 1 つ分になります」
- 「`forEach` は `async` 関数の完了を待たないので、`for...of` か `Promise.all` に書き換えましょう」
