/** CMS が返す 1 ページ分の結果 */
export type Page<T> = {
  items: T[]
  /** 条件に合うエントリーの総数 */
  total: number
  skip: number
  limit: number
}

/** 1 ページ分を取得する関数。skip 件を飛ばして、最大 limit 件を返す */
export type FetchPage<T> = (params: { skip: number; limit: number }) => Promise<Page<T>>

/** CMS が 1 回で返せる最大件数。これより大きい limit を渡しても、この件数までしか返らない */
export const PAGE_LIMIT = 100

/**
 * 2-2. fetchPage を繰り返し呼んで、エントリーを全件取得する。
 *
 * 規則:
 * - fetchPage は limit: PAGE_LIMIT で呼ぶ
 * - skip を増やしながら、取得した件数が total に達するまで呼ぶ
 * - items が空のページが返ってきたら、total に達していなくても終わる（無限ループを防ぐ）
 * - 順番は CMS が返した順のまま
 * - fetchPage が失敗したら、getAllEntries も失敗させる（途中までの結果を返さない）
 * - 同時に何ページも取得しない（CMS の API 制限に配慮して、1 ページずつ順番に取得する）
 */
export async function getAllEntries<T>(fetchPage: FetchPage<T>): Promise<T[]> {
  const all: T[] = []
  let skip = 0

  // 1 ページずつ順番に取得する（for や while の中で await すると直列になる）
  while (true) {
    const page = await fetchPage({ skip, limit: PAGE_LIMIT })
    all.push(...page.items)
    skip += page.items.length

    // items が空なら、total に届いていなくても終わる（CMS の挙動が想定と違っても無限ループにしない）
    if (page.items.length === 0 || skip >= page.total) break
  }

  return all
}
