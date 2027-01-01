# 00. モダン JavaScript と TypeScript の基礎: 解答

## 段階 0: 確認クイズ

### Q1. 出力は？

```
- 0
1500 1500
- -
```

- `0 || '-'` の結果は `'-'` です。0 は falsy なので `||` は右辺を使います。一方、0 は `null` でも `undefined` でもないので、`0 ?? '-'` の結果は `0` のままです
- `null` を渡すと、`||` と `??` のどちらも右辺の `'-'` を使います

**0 円のプランが「-」と表示される**のは、実務でもよく見つかるバグです。既定値は `??` で入れるのが基本です。

### Q2. どれが当てはまる？

`0`、`''`、`null`、`undefined`、`NaN` の 5 つです。

`'0'`（文字列）、`[]`（空の配列）、`{}`（空のオブジェクト）は truthy です。
「配列が空なら」と書きたいときは `if (items.length === 0)` と書きます。`if (!items)` では空の配列を判定できません。

### Q3. 何ミリ秒かかる？

- `a()`: 約 300ms。1 つ目の `await` が終わってから 2 つ目が始まる（直列）ので、100 + 200 です
- `b()`: 約 200ms。2 つを同時に始めて両方を待つ（並列）ので、一番遅い 200ms で終わります

### Q4. 何が起きる？

1. 型エラーにはなりません。`JSON.parse` の戻り値は `any` です。さらに `as` で型を指定しているため、TypeScript は実際の値と指定した型が一致するかを確認しません
2. `1201` と表示されます。実行時の `views` は文字列の `"120"` なので、`+ 1` は足し算ではなく文字列の連結になります

`as` は、値をどの型として扱うかを TypeScript に伝えます。実行時に値を変換したり、型を確かめたりする働きはありません。外部のデータは `unknown` で受け取り、確かめてから使います。

### Q5. 型はどこで絞り込まれる？

| 時点 | `value` の型 | 理由 |
| --- | --- | --- |
| A | `object` | `typeof value === 'object'` で object か null に絞られ、`value !== null` で null が除かれる |
| B | `object & Record<"title", unknown>` | `'title' in value` で、`title` というプロパティを持つことが分かる。中身の型はまだ分からない |
| C | `value.title` は `string` | `typeof value.title === 'string'` で絞り込まれる |

B の時点では `title` の型はまだ `unknown` です。ここで `value.title.length` と書くと型エラーになります。どこまで型を絞り込めるかは、それまでにどの条件を確かめたかで決まります。

### Q6. このコードの問題点は？

1. `forEach` は引数の `async` 関数が完了するのを待ちません。そのため、公開が終わる前に「すべて公開しました」と表示されます。`publishAll` の呼び出し側でも公開の完了を待てません
2. `publish` が返す Promise に `await` が付いていません。公開に失敗しても、このコードでは失敗を検出できません（浮いた Promise）
3. `any` を使うと型チェックが働きません。`getEntry` が `null` や `sys` のない値を返しても、実行するまでエラーに気づけません
4. （設計の観点）失敗したときにどうするか（1 件の失敗で止めるのか、続けるのか、失敗した id を返すのか）が決まっていない

次の例では 1 件ずつ順番に公開し、失敗した時点で処理を止めます。

```ts
async function publishAll(ids: string[]): Promise<void> {
  for (const id of ids) {
    const entry = await getEntry(id) // getEntry の戻り値に正しい型を付けておく
    await publish(entry.sys.id)
  }
  console.log('すべて公開しました')
}
```

並列にするなら `await Promise.all(ids.map(async (id) => { ... }))` です。どちらにするかは、公開の順番に意味があるか、API の同時実行の制限があるかで決めます。

## 段階 1: なぞって書く

模範解答: [`solutions/src/step1/`](solutions/src/step1/)

### 1-1. `formatPrice`

```ts
if (price == null) {
  return '価格はお問い合わせください'
}
return `月額 ${price} 円`
```

- `price == null` は、`null` と `undefined` の両方に当てはまり、0 には当てはまりません。`==` を意図して使う、数少ない場面です
- `price === null || price === undefined` と書いても同じです。プロジェクトの ESLint の設定（`eqeqeq` ルール）で `== null` が禁止されていることもあるので、方針に合わせます
- `if (!price)` に変えると、0 円のときに「月額 0 円」と表示されることを確かめるテストが失敗します

### 1-2. `loadAll`

```ts
return Promise.all(ids.map((id) => fetchOne(id)))
```

- `ids.map(...)` で `fetchOne` を呼んだ時点で、すべての取得が始まります。`Promise.all` は全部が終わるのを待ちます
- 終わる順番がばらばらでも、結果は**渡した順番どおり**に並びます。順番のテストで確かめられます
- 1 つでも失敗すると `Promise.all` 全体が失敗するので、「1 件でも失敗したら全体を失敗させる」という仕様をそのまま満たします。失敗したものも含めて全部の結果が欲しいときは `Promise.allSettled` を使います

### 1-3. `isNewsItem`

```ts
if (typeof value !== 'object' || value === null || Array.isArray(value)) {
  return false
}
return (
  'id' in value && typeof value.id === 'string' &&
  'title' in value && typeof value.title === 'string' &&
  'publishedAt' in value && typeof value.publishedAt === 'string' &&
  (!('url' in value) || typeof value.url === 'string')
)
```

- 最初に「オブジェクトでなければ false」と早めに返すと、その後の `value` が `object` 型に絞り込まれます
- `typeof null === 'object'` なので、`value === null` を忘れると `isNewsItem(null)` で `'id' in null` が実行され、例外になります
- 戻り値の型を `boolean` にすると、テストの最後（`value.title` を使う）で型エラーになります。`value is NewsItem` が「確かめた結果」を呼び出し側に伝えています

## 段階 2: 仕様だけで書く

模範解答: [`solutions/src/step2/`](solutions/src/step2/)

### 2-1. `parseProducts`

次の順で実装します。

1. 「オブジェクトかどうか」「空でない文字列かどうか」を確かめる小さな型ガード（`isRecord`、`isNonEmptyString`）を作る
2. 要素 1 つを `Product | null` に変換する `toProduct` を作る。不正なら `null` を返す
3. `items.map(toProduct).filter((p): p is Product => p !== null)` で、不正なものを除く

価格を検証するときの注意点

- `price` が `null` か `undefined` なら価格を `null` にし、0 以上の有限の数値ならそのまま使います。それ以外の場合は商品を除外します。`if (!price)` で判定すると、0 円も `NaN` も `null` として扱ってしまいます
- `Number.isFinite(price)` は `NaN` と `Infinity` を `false` にします。`typeof price === 'number'` だけでは `NaN` が通ります（`typeof NaN` は `'number'`）
- 今回の仕様では、文字列の `"1500"` は不正な値なので除外します。`Number()` で変換して受け入れるかどうかは仕様で決め、意図しないデータの変更を防ぎます
- `filter` に `(p): p is Product` を付けないと、戻り値が `(Product | null)[]` のままになり、型エラーになります

発展: 不正なデータを見つけたとき、黙って除外するだけでよいでしょうか？ 実務では、`console.warn` でどのエントリーが除外されたかを出したり、重要なデータならビルドを失敗させたりします（01 Astro の課題 1 で扱います）。

### 2-2. `getAllEntries`

```ts
const all: T[] = []
let skip = 0
while (true) {
  const page = await fetchPage({ skip, limit: PAGE_LIMIT })
  all.push(...page.items)
  skip += page.items.length
  if (page.items.length === 0 || skip >= page.total) break
}
return all
```

ページの取得を終える条件と、エラーの扱いを確認しましょう。

- `skip >= page.total` だけを終了条件にすると、`total` に達する前に空のページが返ってきたときに `skip` が増えません。同じページを何度も取得する無限ループを防ぐため、`items.length === 0` のときにもループを終了します
- `skip` は `PAGE_LIMIT` ではなく、**実際に返ってきた件数**だけ増やします。CMS が 100 件より少なく返したときに、データを飛ばさないためです
- `try` / `catch` を書かなければ、`await` した `fetchPage` の失敗はそのまま `getAllEntries` の失敗として呼び出し側に伝わります。ここで `catch` して空の配列を返すと、CMS の障害が起きたときに記事が 0 件のサイトをビルドしてしまいます

「考えてみること」の解答です。1 ページ目の `total` と実際に返ってきた件数が分かるまで、次のページの `skip` を決められません。また、CMS の API では同時に送れるリクエストの数やリクエストの回数に制限があることも多いため、ここでは 1 ページずつ取得します。1-2 の `loadAll` のように各処理が互いに独立していて件数も少ない場合は、並列に取得します。
