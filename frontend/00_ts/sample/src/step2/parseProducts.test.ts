import { describe, expect, it } from 'vitest'
import { parseProducts } from './parseProducts'

const entry = (id: unknown, fields: Record<string, unknown>) => ({ sys: { id }, fields })

describe('2-1 parseProducts', () => {
  it('正しい商品を Product に変換する', () => {
    const response = {
      items: [
        entry('p001', { slug: 'light', name: 'ライト', price: 1500 }),
        entry('p002', { slug: 'standard', name: 'スタンダード', price: 3000 }),
      ],
    }
    expect(parseProducts(response)).toEqual([
      { id: 'p001', slug: 'light', name: 'ライト', price: 1500 },
      { id: 'p002', slug: 'standard', name: 'スタンダード', price: 3000 },
    ])
  })

  it('price が 0 の商品も残す', () => {
    const response = { items: [entry('p001', { slug: 'free', name: 'フリー', price: 0 })] }
    expect(parseProducts(response)).toEqual([{ id: 'p001', slug: 'free', name: 'フリー', price: 0 }])
  })

  it('price が null やフィールドなしなら price: null にする', () => {
    const response = {
      items: [
        entry('p001', { slug: 'a', name: 'A', price: null }),
        entry('p002', { slug: 'b', name: 'B' }),
      ],
    }
    expect(parseProducts(response)).toEqual([
      { id: 'p001', slug: 'a', name: 'A', price: null },
      { id: 'p002', slug: 'b', name: 'B', price: null },
    ])
  })

  it('不正な要素だけを除外し、残りは順番どおりに返す', () => {
    const response = {
      items: [
        entry('p001', { slug: 'ok1', name: 'OK1', price: 100 }),
        entry('p002', { name: 'slug なし', price: 100 }),
        entry('p003', { slug: '', name: 'slug が空', price: 100 }),
        entry('p004', { slug: 'str', name: 'price が文字列', price: '1500' }),
        entry('p005', { slug: 'minus', name: 'price が負', price: -1 }),
        entry('p006', { slug: 'nan', name: 'price が NaN', price: Number.NaN }),
        entry('p007', { slug: 'inf', name: 'price が無限大', price: Number.POSITIVE_INFINITY }),
        entry(8, { slug: 'id-num', name: 'id が数値', price: 100 }),
        { fields: { slug: 'no-sys', name: 'sys なし', price: 100 } },
        null,
        'p010',
        entry('p011', { slug: 'ok2', name: 'OK2', price: 200 }),
      ],
    }
    expect(parseProducts(response)).toEqual([
      { id: 'p001', slug: 'ok1', name: 'OK1', price: 100 },
      { id: 'p011', slug: 'ok2', name: 'OK2', price: 200 },
    ])
  })

  it('レスポンスの形が違うときは空の配列を返す（例外を投げない）', () => {
    expect(parseProducts(null)).toEqual([])
    expect(parseProducts(undefined)).toEqual([])
    expect(parseProducts('error')).toEqual([])
    expect(parseProducts({})).toEqual([])
    expect(parseProducts({ items: 'not array' })).toEqual([])
  })
})
