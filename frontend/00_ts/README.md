# 00. モダン JavaScript と TypeScript の基礎

Astro・Vue・React・Next.js のどれを使う場合も、JavaScript と TypeScript の知識が必要です。
言語の仕組みが曖昧なままフレームワークを学び始めると、問題が起きたときに、原因がフレームワークにあるのか言語の挙動にあるのかを切り分けられません。
この章では Go と比較しながら、コードレビューでよく指摘される JavaScript と TypeScript の挙動を学びます。

特に注目するのは、TypeScript の型が実行時には消えることと、外部から受け取った値が想定した型に合うかを確かめる方法です。

> この教材は TypeScript 6.0 / Node.js 22 / Vitest 5 / tsx 4 で、サンプルの型チェックとテストを確認しています。
> 言語の詳しい仕様は [MDN](https://developer.mozilla.org/ja/docs/Web/JavaScript) と [TypeScript 公式ドキュメント](https://www.typescriptlang.org/docs/) を参照してください。

## 進め方

このテーマは 5 つの段階のうち、段階 0〜2 で進めます（段階 3・4 は後で足します）。

| 段階 | やること | ファイル |
| --- | --- | --- |
| 0. 読んで動かす | この解説を読み、各節の「動かしてみよう」で `sample/src/try/` のファイルを実行する。最後に確認クイズ | この README、[exercises.md](exercises.md) |
| 1. なぞって書く | `sample/src/step1/` の `TODO` を、ヒントに沿って埋める | [exercises.md](exercises.md) |
| 2. 仕様だけで書く | `sample/src/step2/` の空の関数を、仕様とテストだけを見て実装し、`/review-me` でレビューを受ける | [exercises.md](exercises.md) |

最初に 1 回だけ、次の手順で準備します。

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

Go の `const` はコンパイル時の定数です。JavaScript の `const` が禁止するのは変数への再代入だけなので、オブジェクトのプロパティや配列の要素は変更できます。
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

たとえば `if (!price)` の条件は、`price` が `null` のときも 0 のときも成立します。0 や空文字と区別して、値がない場合だけを判定するには `price == null` を使います。

> **動かしてみよう:** `npm run try -- src/try/01_values.ts`
> `values` の配列に値を足して、truthy か falsy かを予想してから実行してみましょう。

## 2. モジュール

1 ファイルが 1 つのモジュールです。ほかのファイルから `import` できるのは、モジュールが `export` したものだけです。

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

スプレッドで作れるのは浅いコピーです。コピー元とコピー先が同じ `options` オブジェクトを参照するので、`copy.options.trial = false` と書くと元のオブジェクトの値も変わります。

### `?.`（オプショナルチェーン）

`plan.options?.trial` は、`options` が `null` か `undefined` なら、エラーにせず `undefined` を返します。

### `??` と `||` の違い

`||` と `??` はどちらも左辺の値に応じて右辺を使います。どんな値のときに右辺を使うかを比べてみましょう。

| 書き方 | 右を使う条件 | `price` が 0 のとき |
| --- | --- | --- |
| `price \|\| 'お問い合わせ'` | 左が falsy（0、`''` も含む） | `'お問い合わせ'` になってしまう |
| `price ?? 'お問い合わせ'` | 左が `null` か `undefined` | `0` のまま |

既定値を指定するときは `??` を基本にします。空文字や 0 も無効な値として扱いたいときだけ `||` を使います。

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

JavaScript はシングルスレッドで動きます。API の呼び出しなど、完了までに時間がかかる処理では、後から結果を受け取るために Promise を返します。
`async` 関数の中で Promise に `await` を付けると、処理が完了するまで待ってから次の行に進みます。

```ts
async function fetchPlan(id: string): Promise<Plan> {
  const res = await fetch(`https://api.example.com/plans/${id}`)
  return await res.json()
}
```

Go では、goroutine を起動しない限り、呼び出した関数が終了するまで待ちます。JavaScript の `async` 関数は呼び出すと処理を始めます。呼び出し側で完了を待つときに `await` を付けます。

### 直列と並列

```ts
// 直列: 1 件ずつ待つ。3 件で 3 倍の時間がかかる
for (const id of ids) {
  results.push(await fetchPlan(id))
}

// 並列: 全部を同時に始めて、まとめて待つ
const results = await Promise.all(ids.map((id) => fetchPlan(id)))
```

`Promise.all` の結果は、処理が終わった順ではなく、Promise を渡した順に並びます。1 つでも失敗すると全体が失敗します。この点は Go の `errgroup` に似ています。
ただし、何百件ものリクエストを同時に送ると API の制限を超えることがあります。制限に合わせて 1 件ずつ処理する方法もあります。

### エラー処理

`await` した Promise が失敗すると、その箇所で例外が発生します。例外は `try` / `catch` で処理します。

```ts
try {
  const plan = await fetchPlan('a')
} catch (e) {
  // catch した値の型は unknown。Error だと確かめてから使う
  console.error(e instanceof Error ? e.message : e)
}
```

Go では戻り値でエラーを受け取ります。JavaScript のコードを読むときは、どこで例外を処理しているかを確認しましょう。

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

TypeScript の型はビルド時のチェックに使われ、実行時には消えます。
API や CMS から来たデータ、`JSON.parse` の結果、`catch` した値は、実際に何が入っているか分かりません。こうした値は `unknown` 型で受け取ります。

### `as` と `any` は「確かめずに信じる」

```ts
const plan = JSON.parse(text) as Plan // 型を言い張るだけ。中身は確かめていない
```

`price` が文字列の `"1500"` で返ってきても、`as Plan` はエラーになりません。`plan.price + 100` は足し算ではなく、文字列の連結になって `"1500100"` になります。
`any` を使うと、その値に対する型チェック自体が無効になります。レビューで `as` や `any` を見つけたら、実際の値を調べずに型を判断できる根拠を確認します。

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

関数の中で確認した型を呼び出し側でも使うには、型ガードを書きます。戻り値の型を `value is Plan` と書くと、関数が `true` を返した場合に呼び出し側で `value` を `Plan` として扱えます。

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

外部データは受け取った場所（境界）で一度だけ検証します。以降は確認済みの型を使えるので、同じ検証を何か所にも書かずに済みます。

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

Promise を `await` も `return` もせずに処理を終えると、失敗したときの例外を処理できません。こうした Promise を「浮いた Promise」と呼びます。Go でエラーの戻り値を捨てるのと同じ問題です。
ESLint の `@typescript-eslint/no-floating-promises` ルールで機械的に見つけられます。

### 型を合わせるだけの変換

```ts
const price = Number(fields.price) // "1,500" なら NaN、undefined なら NaN
const slug = String(fields.slug) // undefined なら "undefined" という文字列
```

`Number()` や `String()` で変換すると、不正な値でもエラーにならず、誤りに気づけないことがあります。外部データは変換する前に確かめます（6 節）。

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
- [ ] `as` や `any` を使っている場合、値を検証せずに型を判断できる根拠がある
- [ ] `Number()` / `String()` で型を合わせるだけにして、不正なデータを隠していない
- [ ] `filter` で絞り込んだあとの型が正しい（`(p): p is Product => ...`）

**パフォーマンス**

- [ ] 互いに関係のない非同期処理を、直列で待っていない（`Promise.all` にできないか）
- [ ] 同時に送るリクエストの数が API の制限を超えていない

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
