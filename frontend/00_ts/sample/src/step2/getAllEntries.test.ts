import { describe, expect, it } from 'vitest'
import { type FetchPage, PAGE_LIMIT, getAllEntries } from './getAllEntries'

/**
 * count 件のエントリーを持つ、にせの CMS を作る。
 * 本物と同じく、limit が PAGE_LIMIT より大きくても PAGE_LIMIT 件までしか返さない。
 */
function fakeCms(count: number, options: { stopAt?: number } = {}) {
  const all = Array.from({ length: count }, (_, i) => `e${i + 1}`)
  const calls: { skip: number; limit: number }[] = []
  const fetchPage: FetchPage<string> = async ({ skip, limit }) => {
    calls.push({ skip, limit })
    if (calls.length > 50) throw new Error('fetchPage が 50 回以上呼ばれました。ループが終わっていません')
    const end = options.stopAt === undefined ? count : Math.min(count, options.stopAt)
    const items = all.slice(skip, Math.min(skip + Math.min(limit, PAGE_LIMIT), end))
    return { items, total: count, skip, limit }
  }
  return { all, calls, fetchPage }
}

describe('2-2 getAllEntries', () => {
  it('0 件なら空の配列を返す', async () => {
    const cms = fakeCms(0)
    expect(await getAllEntries(cms.fetchPage)).toEqual([])
  })

  it('1 ページに収まる件数（50 件）を全件取得する', async () => {
    const cms = fakeCms(50)
    expect(await getAllEntries(cms.fetchPage)).toEqual(cms.all)
  })

  it('ちょうど 100 件なら、1 回だけ呼ぶ', async () => {
    const cms = fakeCms(100)
    expect(await getAllEntries(cms.fetchPage)).toEqual(cms.all)
    expect(cms.calls).toHaveLength(1)
  })

  it('250 件を、skip を増やしながら 3 回に分けて取得する', async () => {
    const cms = fakeCms(250)
    expect(await getAllEntries(cms.fetchPage)).toEqual(cms.all)
    expect(cms.calls).toEqual([
      { skip: 0, limit: PAGE_LIMIT },
      { skip: 100, limit: PAGE_LIMIT },
      { skip: 200, limit: PAGE_LIMIT },
    ])
  })

  it('total に届かなくても、空のページが返ったら終わる', async () => {
    // total は 300 と言っているのに、200 件目より先は返さない CMS
    const cms = fakeCms(300, { stopAt: 200 })
    const result = await getAllEntries(cms.fetchPage)
    expect(result).toEqual(cms.all.slice(0, 200))
  })

  it('fetchPage が失敗したら、全体を失敗させる', async () => {
    const fetchPage: FetchPage<string> = async ({ skip }) => {
      if (skip >= 100) throw new Error('CMS エラー')
      return { items: Array.from({ length: 100 }, (_, i) => `e${i}`), total: 300, skip, limit: 100 }
    }
    await expect(getAllEntries(fetchPage)).rejects.toThrow('CMS エラー')
  })
})
