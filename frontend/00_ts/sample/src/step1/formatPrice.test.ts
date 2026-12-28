import { describe, expect, it } from 'vitest'
import { formatPrice } from './formatPrice'

describe('1-1 formatPrice', () => {
  it('価格があれば「月額 ○ 円」', () => {
    expect(formatPrice(1500)).toBe('月額 1500 円')
  })

  it('0 円も「月額 0 円」と表示する（お問い合わせにしない）', () => {
    expect(formatPrice(0)).toBe('月額 0 円')
  })

  it('null は「価格はお問い合わせください」', () => {
    expect(formatPrice(null)).toBe('価格はお問い合わせください')
  })

  it('undefined も「価格はお問い合わせください」', () => {
    expect(formatPrice(undefined)).toBe('価格はお問い合わせください')
  })
})
