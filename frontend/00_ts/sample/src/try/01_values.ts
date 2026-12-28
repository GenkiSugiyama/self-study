// 段階 0（解説の 1 節）: 値と比較
// 実行: npm run try -- src/try/01_values.ts
// 値を書き換えて、出力がどう変わるかを確かめよう。

// --- const は「再代入できない」だけ。中身は変えられる ---
const plan = { name: 'ライト', price: 1500 }
plan.price = 1800 // OK（オブジェクトの中身は変えられる）
// plan = { name: 'X', price: 0 } // ← コメントを外すと型エラー（再代入はできない）
console.log('plan:', plan)

// --- === と == ---
// 0 == '' と直接書くと、TypeScript が「型が違うので比べても意味がない」とエラーにする。
// ここでは、API から来た値のように型が分からない（unknown）値で比べてみる。
const zero: unknown = 0
const empty: unknown = ''
console.log("0 == ''  :", zero == empty) // 型を変換してから比べる
console.log("0 === '' :", zero === empty) // 型も含めて比べる。基本はこちらを使う

// --- null と undefined ---
const fields: { title?: string; note: string | null } = { note: null }
console.log('値がないフィールド:', fields.title) // フィールド自体がない → undefined
console.log('null を入れたフィールド:', fields.note) // 「値がない」を明示 → null
console.log('null == undefined  :', null == undefined) // true（この組み合わせだけは == が便利）
console.log('null === undefined :', null === undefined)

// --- truthy / falsy: if の条件で false 扱いになる値 ---
const values = [0, '', null, undefined, Number.NaN, false, '0', [], {}]
for (const v of values) {
  const label = typeof v === 'string' || typeof v === 'object' ? JSON.stringify(v) : String(v)
  console.log(label, '→', v ? 'truthy' : 'falsy')
}
