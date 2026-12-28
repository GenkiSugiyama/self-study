# 00. モダン JavaScript と TypeScript の基礎: 解答

## 段階 0: 確認クイズ

### Q1. 出力は？

```
- 0
1500 1500
- -
```

- `0 || '-'` は、0 が falsy なので `'-'` になります。`0 ?? '-'` は、0 は `null` でも `undefined` でもないので `0` のままです
- `null` は falsy で、かつ `null` なので、どちらも `'-'` になります

**0 円のプランが「-」と表示される**のは、実務でもよく見つかるバグです。既定値は `??` で入れるのが基本です。

### Q2. どれが当てはまる？

`0`、`''`、`null`、`undefined`、`NaN` の 5 つです。

`'0'`（文字列）、`[]`（空の配列）、`{}`（空のオブジェクト）は truthy です。
「配列が空なら」と書きたいときは `if (items.length === 0)` と書きます。`if (!items)` では空の配列を判定できません。

### Q3. 何ミリ秒かかる？

- `a()`: 約 300ms。1 つ目の `await` が終わってから 2 つ目が始まる（直列）ので、100 + 200 です
- `b()`: 約 200ms。2 つを同時に始めて両方を待つ（並列）ので、一番遅い 200ms で終わります

### Q4. 何が起きる？

1. 型エラーにはなりません。`JSON.parse` の戻り値は `any` で、さらに `as` で型を言い張っているので、TypeScript は確かめようがありません
2. `1201` と表示されます。実行時の `views` は文字列の `"120"` なので、`+ 1` は足し算ではなく文字列の連結になります

`as` は「型を変換する」のではなく「この型だと信じて」と TypeScript に伝えるだけで、**実行時には何もしません**。外部のデータは `unknown` で受け取り、確かめてから使います。

### Q5. 型はどこで絞り込まれる？

| 時点 | `value` の型 | 理由 |
| --- | --- | --- |
| A | `object` | `typeof value === 'object'` で object か null に絞られ、`value !== null` で null が除かれる |
| B | `object & Record<"title", unknown>` | `'title' in value` で、`title` というプロパティを持つことが分かる。中身の型はまだ分からない |
| C | `value.title` は `string` | `typeof value.title === 'string'` で絞り込まれる |

B の時点で `value.title.length` と書くと、`title` の型が `unknown` なので型エラーになります。**確かめた分だけ、型が分かる**ことが分かります。

### Q6. このコードの問題点は？

1. **`forEach` の中の `await` を、誰も待っていない。** `forEach` は渡した `async` 関数の完了を待たないので、公開が終わる前に「すべて公開しました」と表示されます。`publishAll` を呼んだ側も、完了を待てません
2. **`publish` の Promise を `await` していない。** 公開に失敗しても、誰にも気づかれません（浮いた Promise）
3. **`any` で型チェックを止めている。** `getEntry` が `null` を返したり、`sys` がない形で返ったりしても、型エラーにならず、実行時に初めて落ちます
4. （設計の観点）失敗したときにどうするか（1 件の失敗で止めるのか、続けるのか、失敗した id を返すのか）が決まっていない

直した例（1 件ずつ順番に公開し、失敗したら止める場合）:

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
- `if (!price)` にすると「0 円も「月額 0 円」と表示する」のテストが失敗します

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

考え方:

1. 「オブジェクトかどうか」「空でない文字列かどうか」を確かめる小さな型ガード（`isRecord`、`isNonEmptyString`）を作る
2. 要素 1 つを `Product | null` に変換する `toProduct` を作る。不正なら `null` を返す
3. `items.map(toProduct).filter((p): p is Product => p !== null)` で、不正なものを除く

押さえどころ:

- `price` は「`null` / `undefined`」→ `null`、「0 以上の有限の数値」→ そのまま、「それ以外」→ 除外、の 3 通りに分けます。`if (!price)` で判定すると、0 円が `null` になり、`NaN` も `null` として通ってしまいます
- `Number.isFinite(price)` は `NaN` と `Infinity` を `false` にします。`typeof price === 'number'` だけでは `NaN` が通ります（`typeof NaN` は `'number'`）
- `"1500"` を `Number()` で変換して受け入れたくなりますが、仕様は「不正として除外」です。**変換して受け入れるかどうかは仕様で決める**ことで、黙ってデータを直してしまうのを防ぎます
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

押さえどころ:

- 終わる条件を `skip >= page.total` だけにすると、CMS が `total` より少ない件数しか返さないときに、同じ `skip` で呼び続ける**無限ループ**になります。`items.length === 0` でも抜けるようにします
- `skip` は `PAGE_LIMIT` ではなく、**実際に返ってきた件数**だけ増やします。CMS が 100 件より少なく返したときに、データを飛ばさないためです
- 失敗の扱いは、`try` / `catch` を書かないことで満たしています。`await` した `fetchPage` が失敗すると、そのまま `getAllEntries` の失敗になります。**`catch` して空の配列を返すと、CMS の障害で「記事が 0 件のサイト」がビルドされてしまいます**

「考えてみること」の答え: 2 ページ目以降の `skip` は 1 ページ目の結果（`total` と返ってきた件数）が分かるまで決まらないことと、CMS の API には同時リクエスト数や回数の制限があることが多いからです。1-2 の `loadAll` のように、互いに関係がなく件数も少ない取得なら並列にします。**並列にするかどうかは、依存関係と相手の制限で決めます。**
