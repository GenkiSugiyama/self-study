/** お知らせ 1 件の型 */
export type NewsItem = {
  id: string
  title: string
  publishedAt: string
  /** 外部リンクのお知らせだけが持つ */
  url?: string
}

/**
 * 1-3. value が NewsItem の形をしているかを確かめる型ガード。
 *
 * true を返すと、呼び出し側で value が NewsItem 型として扱える（解説の 6 節）。
 *
 * 規則:
 * - null や配列ではない、オブジェクトであること
 * - id / title / publishedAt が string であること
 * - url は、ないのはよい。あるなら string であること
 */
export function isNewsItem(value: unknown): value is NewsItem {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }
  // ここから value は object 型。'x' in value で確かめると、value.x にアクセスできるようになる
  return (
    'id' in value &&
    typeof value.id === 'string' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'publishedAt' in value &&
    typeof value.publishedAt === 'string' &&
    (!('url' in value) || typeof value.url === 'string')
  )
}
