/** id を 1 つ受け取って、データを取得する関数（CMS や API の呼び出しを想定） */
export type FetchOne<T> = (id: string) => Promise<T>

/**
 * 1-2. ids のデータをすべて取得し、ids と同じ順番で返す。
 *
 * 今のコードは 1 件ずつ順番に待っている（直列）ので、件数に比例して遅くなる。
 * 1 件 50ms かかるとき、5 件で約 250ms かかる。
 *
 * どれか 1 件でも取得に失敗したら、loadAll 全体を失敗させる（途中までの結果は返さない）。
 */
export async function loadAll<T>(ids: string[], fetchOne: FetchOne<T>): Promise<T[]> {
  // TODO(1-2): Promise.all を使って、全部を同時に取得する（並列）ように書き換える。
  //   ヒント: ids.map(...) で Promise の配列を作り、それを Promise.all に渡す（解説の 4 節）。
  //   Promise.all は、渡した順番どおりに結果を返す。
  const results: T[] = []
  for (const id of ids) {
    results.push(await fetchOne(id))
  }
  return results
}
