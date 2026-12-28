// 段階 0（解説の 6 節）: unknown と型の絞り込み
// 実行: npm run try -- src/try/04_narrowing.ts

type Plan = { name: string; price: number }

// JSON.parse の結果は、実行してみるまで形が分からない
const fromApi: unknown = JSON.parse('{"name":"ライト","price":"1500"}')

// --- as は「型を言い張る」だけで、実行時には何も確かめない ---
const lied = fromApi as Plan
console.log('as で言い張った price の型:', typeof lied.price) // number のはずが string
console.log('price + 100 =', lied.price + 100) // 足し算のつもりが文字列の連結になる

// --- typeof / in で絞り込む ---
function describe(value: unknown): string {
  if (typeof value === 'string') return `文字列（${value.length} 文字）` // ここでは string
  if (typeof value === 'number') return `数値（${value.toFixed(1)}）` // ここでは number
  if (typeof value === 'object' && value !== null && 'price' in value) {
    return `price を持つオブジェクト（price の型: ${typeof value.price}）`
  }
  return 'その他'
}
for (const v of ['abc', 42, fromApi, null]) {
  console.log(describe(v))
}

// --- 型ガード: 確かめた結果を型として呼び出し側に伝える ---
function isPlan(value: unknown): value is Plan {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'price' in value &&
    typeof value.price === 'number'
  )
}
if (isPlan(fromApi)) {
  console.log('Plan として使える:', fromApi.price + 100)
} else {
  console.log('Plan の形ではないので使わない（price が文字列のため）')
}
