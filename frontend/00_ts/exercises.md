# 00. モダン JavaScript と TypeScript の基礎: 問題

解答は [answers.md](answers.md) にあります。まず自分の言葉で答えを書いてから見ましょう。
自分の答えは `workbook/frontend/00_ts/answers.md` に書きます。このファイルには書き込まないでください。
[README.md](README.md) の「準備」で `workbook/frontend/00_ts/` にコピーしたコードを使います。

## 段階 0: 確認クイズ

README の「動かしてみよう」を終えてから取り組みます。まずはコードを読んで結果を予想し、必要に応じて実行して確かめましょう。

### Q1. 出力は？

```ts
const prices = [0, 1500, null]
for (const p of prices) {
  console.log(p || '-', p ?? '-')
}
```

### Q2. どれが当てはまる？

`value` が次のどの値のときに `if (!value)` の条件が成立しますか？ 当てはまるものをすべて選んでください。

`0` / `'0'` / `''` / `[]` / `null` / `undefined` / `NaN` / `{}`

### Q3. 何ミリ秒かかる？

`wait(ms)` は `ms` ミリ秒後に終わる Promise を返します。`a()` と `b()` は、それぞれ終わるまでに約何ミリ秒かかりますか？

```ts
async function a() {
  await wait(100)
  await wait(200)
}

async function b() {
  await Promise.all([wait(100), wait(200)])
}
```

### Q4. 何が起きる？

```ts
const data = JSON.parse('{"title": "お知らせ", "views": "120"}') as { title: string; views: number }
console.log(data.views + 1)
```

1. 型エラーになりますか？
2. 実行すると何が表示されますか？ なぜですか？

### Q5. 型はどこで絞り込まれる？

次のコードの `// A`、`// B`、`// C` では、それぞれ `value` の型は何ですか？

```ts
function f(value: unknown) {
  if (typeof value === 'object' && value !== null) {
    // A
    if ('title' in value) {
      // B
      if (typeof value.title === 'string') {
        // C: value.title の型は？
      }
    }
  }
}
```

### Q6. このコードの問題点は？

レビューで指摘するつもりで、問題点を挙げてください（2 つ以上あります）。

```ts
async function publishAll(ids: string[]) {
  ids.forEach(async (id) => {
    const entry: any = await getEntry(id)
    publish(entry.sys.id) // publish は Promise を返す
  })
  console.log('すべて公開しました')
}
```

### 次に進む目安

- Q1〜Q6 のうち 5 問以上、理由まで含めて答えられた
- 答えられなかった問題は、README の該当する節を読み直し、「動かしてみよう」のファイルを書き換えて確かめた

## 段階 1: なぞって書く

`workbook/frontend/00_ts/src/step1/` の 3 つのファイルにある `TODO` を、コメントのヒントに沿って埋めます。
`workbook/frontend/00_ts/` で次のコマンドを実行して採点します。

```bash
npm test -- src/step1
```

1 問ずつ採点したいときは、ファイル名を指定します。

```bash
npm test -- src/step1/formatPrice
```

> 最初はテストが失敗します（未実装なので正常です）。

### 1-1. `formatPrice`（目安 15 分）

価格が `null` / `undefined` のときだけ「価格はお問い合わせください」を返すようにします。0 円は「月額 0 円」と表示します。

- 確かめること: 書き終えたら、`if (price == null)` を `if (!price)` に変えてテストを実行し、どのテストが失敗するかを見る（README の 1 節・3 節）

### 1-2. `loadAll`（目安 15 分）

今のループは 1 件ごとに `await` してから次の取得を始めます。`Promise.all` を使って並列に取得するように書き換えましょう。

- 「並列に取得する」のテストと、後ろの id ほど早く取得が終わるテストの両方が通ることを確認します。取得が終わる順番と `Promise.all` の結果が並ぶ順番を比べてください。

### 1-3. `isNewsItem`（目安 30 分）

`unknown` を受け取り、`NewsItem` の形かどうかを確かめる型ガードを書きます。`as` は使いません。

- 確かめること: 型チェックも通ること

  ```bash
  npm run typecheck
  ```

### 次に進む目安

- 3 問ともテストと型チェックが通った
- コメントのヒントを見ずに、1-3 の型ガードをもう一度書ける（ファイルを `git stash` などで戻して書き直してみる）

## 段階 2: 仕様だけで書く

`workbook/frontend/00_ts/src/step2/` の空の関数を、**関数のコメント（仕様）とテストだけ**を見て実装します。ヒントはありません。
15〜30 分考えても進まなければ、README の該当する節（2-1 は 6 節・7 節、2-2 は 4 節）を読み直します。それでも進まなければ `solutions/` を見ます。

```bash
npm test -- src/step2
```

### 2-1. `parseProducts`（目安 45 分）

CMS のレスポンスが想定どおりの形式とは限りません。受け取ったデータを検証し、仕様に合う商品だけを `Product[]` として返します。

- ゴール: `parseProducts.test.ts` がすべて通り、`npm run typecheck` も通る
- 制約: `as` と `any` を使わない

### 2-2. `getAllEntries`（目安 45 分）

CMS の取得件数の上限（100 件）を超えるデータを、ページネーションで全件取得します。

- ゴール: `getAllEntries.test.ts` がすべて通る
- 考えてみること: 仕様に「1 ページずつ順番に取得する」とあります。1-2 では並列にしたのに、ここではなぜ直列にするのでしょうか？

### レビューを受ける

テストが通ったら、コミットしてから `/review-me` を実行します。

```text
/review-me frontend/00_ts
```

テストが通っても、レビューで指摘がないとは限りません。指摘を受けたら該当箇所を直し、もう一度 `/review-me` を実行します。

### 次に進む目安

- 2 問ともテストと型チェックが通った
- `/review-me` の must の指摘がすべて直った
- 同じ観点の指摘を 2 回受けていない（観点帳 `review-log.md` の「回数」で確かめる）

## 実務で確かめる

職場のリポジトリで次の項目を確認しましょう。このリポジトリは公開されています。**職場のコードやデータは書き込まないでください。** 気づいた観点を一般化してから観点帳に書きます。

- [ ] `||` で既定値を入れている箇所。0 や空文字が来たときに困らないか
- [ ] `as` や `any` を使っている箇所。確かめずに信じてよい理由があるか
- [ ] CMS や API のレスポンスを、どこで確かめているか（確かめていないか）
- [ ] 一覧を取得する処理に、取得件数の上限とページネーションがあるか
- [ ] `forEach` の中で `await` している箇所、`await` を付け忘れている箇所がないか（ESLint のルールで見つけられるか）
