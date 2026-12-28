// 段階 0（解説の 4 節）: 非同期
// 実行: npm run try -- src/try/03_async.ts

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchPlan(id: string): Promise<string> {
  await sleep(100) // API の呼び出しに 100ms かかるとする
  return `plan-${id}`
}

/** 経過時間を 50ms 単位に丸めて表示する（実行するたびに少しずつずれるため） */
function report(label: string, start: number, result: unknown) {
  const ms = Math.round((Date.now() - start) / 50) * 50
  console.log(`${label}: 約 ${ms}ms`, result)
}

// --- 直列: 1 件ずつ待つ ---
let start = Date.now()
const serial: string[] = []
for (const id of ['a', 'b', 'c']) {
  serial.push(await fetchPlan(id))
}
report('直列', start, serial)

// --- 並列: 全部を同時に始めて、まとめて待つ ---
start = Date.now()
const parallel = await Promise.all(['a', 'b', 'c'].map((id) => fetchPlan(id)))
report('並列', start, parallel)

// --- forEach の中の await は待ってくれない ---
start = Date.now()
const results: string[] = []
;['a', 'b', 'c'].forEach(async (id) => {
  results.push(await fetchPlan(id))
})
report('forEach 直後', start, results) // まだ空
await sleep(150)
report('150ms 後', start, results)

// --- エラー処理: await した Promise の失敗は try / catch で受け取れる ---
async function failing(): Promise<string> {
  await sleep(10)
  throw new Error('API がエラーを返しました')
}
try {
  await Promise.all([fetchPlan('a'), failing()])
} catch (e) {
  // catch した値の型は unknown。Error かどうかを確かめてから使う
  console.log('失敗:', e instanceof Error ? e.message : e)
}
