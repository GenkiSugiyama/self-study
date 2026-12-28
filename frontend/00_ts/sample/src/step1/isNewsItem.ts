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
  // TODO(1-3): 上の規則を、次の順に確かめる。
  //   1. typeof value === 'object' && value !== null && !Array.isArray(value)
  //      （typeof null は 'object' になるので、null を別に除く）
  //   2. 'id' in value && typeof value.id === 'string'（title / publishedAt も同じ）
  //   3. !('url' in value) || typeof value.url === 'string'
  //   `as NewsItem` で型を変えるのは禁止（実行時には何も確かめないため）。
  return false
}
