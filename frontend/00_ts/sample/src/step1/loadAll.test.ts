import { describe, expect, it } from 'vitest'
import { loadAll } from './loadAll'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

describe('1-2 loadAll', () => {
  it('ids と同じ順番で返す（遅い順に終わっても）', async () => {
    // 後ろの id ほど早く終わる
    const delays: Record<string, number> = { a: 60, b: 40, c: 20 }
    const result = await loadAll(['a', 'b', 'c'], async (id) => {
      await sleep(delays[id] ?? 0)
      return id.toUpperCase()
    })
    expect(result).toEqual(['A', 'B', 'C'])
  })

  it('空の配列なら空の配列を返す', async () => {
    expect(await loadAll([], async (id) => id)).toEqual([])
  })

  it('1 件でも失敗したら、全体を失敗させる', async () => {
    const promise = loadAll(['ok', 'ng'], async (id) => {
      if (id === 'ng') throw new Error('取得に失敗しました')
      return id
    })
    await expect(promise).rejects.toThrow('取得に失敗しました')
  })

  it('並列に取得する（1 件 50ms × 5 件が 150ms 未満で終わる）', async () => {
    const start = Date.now()
    await loadAll(['1', '2', '3', '4', '5'], async (id) => {
      await sleep(50)
      return id
    })
    const elapsed = Date.now() - start
    // 直列だと約 250ms、並列なら約 50ms
    expect(elapsed, `${elapsed}ms かかりました。1 件ずつ await していませんか？`).toBeLessThan(150)
  })
})
