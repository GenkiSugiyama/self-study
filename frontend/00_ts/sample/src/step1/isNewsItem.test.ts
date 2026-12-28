import { describe, expect, it } from 'vitest'
import { isNewsItem } from './isNewsItem'

const valid = { id: 'n1', title: '料金改定のお知らせ', publishedAt: '2026-12-01' }

describe('1-3 isNewsItem', () => {
  it('必須のフィールドがそろっていれば true', () => {
    expect(isNewsItem(valid)).toBe(true)
  })

  it('url が string なら true', () => {
    expect(isNewsItem({ ...valid, url: 'https://example.com' })).toBe(true)
  })

  it('null は false（typeof null は "object" なので注意）', () => {
    expect(isNewsItem(null)).toBe(false)
  })

  it('オブジェクト以外は false', () => {
    expect(isNewsItem('n1')).toBe(false)
    expect(isNewsItem(undefined)).toBe(false)
    expect(isNewsItem([valid])).toBe(false)
  })

  it('title がなければ false', () => {
    const { title: _title, ...rest } = valid
    expect(isNewsItem(rest)).toBe(false)
  })

  it('id が数値なら false', () => {
    expect(isNewsItem({ ...valid, id: 1 })).toBe(false)
  })

  it('url が string 以外なら false', () => {
    expect(isNewsItem({ ...valid, url: 123 })).toBe(false)
  })

  it('true を返したあとは NewsItem として使える', () => {
    const value: unknown = valid
    if (isNewsItem(value)) {
      // 型ガードが正しく書けていれば、ここで value.title に型エラーが出ない
      expect(value.title).toBe('料金改定のお知らせ')
    } else {
      expect.fail('valid なのに false を返しました')
    }
  })
})
