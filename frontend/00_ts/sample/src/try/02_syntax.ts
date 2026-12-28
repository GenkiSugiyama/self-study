// 段階 0（解説の 3 節）: よく使う書き方
// 実行: npm run try -- src/try/02_syntax.ts

type Plan = { name: string; price: number | null; options?: { trial?: boolean } }
const plans: Plan[] = [
  { name: 'フリー', price: 0 },
  { name: 'スタンダード', price: 3000, options: { trial: true } },
  { name: 'エンタープライズ', price: null },
]

// --- 分割代入 ---
const [first, ...others] = plans
const { name, price } = plans[1]!
console.log('first:', first?.name, '/ others:', others.length, '件 /', name, price)

// --- スプレッド: コピーは「浅い」 ---
const copy = { ...plans[1]! }
copy.name = 'コピーで変更'
copy.options!.trial = false // ネストしたオブジェクトは共有されている
console.log('元の name:', plans[1]!.name, '/ 元の trial:', plans[1]!.options?.trial)

// --- ?. （optional chaining）---
for (const p of plans) {
  // options がなければ undefined。スタンダードは、上のコピーで書き換えた false になっている
  console.log(p.name, 'の trial:', p.options?.trial)
}

// --- ?? と || の違い ---
for (const p of plans) {
  console.log(
    p.name.padEnd(8, '　'),
    '| || :', p.price || 'お問い合わせ',
    '| ?? :', p.price ?? 'お問い合わせ',
  )
}

// --- map / filter ---
const priced = plans.filter((p) => p.price != null).map((p) => `${p.name}: ${p.price} 円`)
console.log(priced)
