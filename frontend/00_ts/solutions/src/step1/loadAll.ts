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
  // map の中で fetchOne を呼んだ時点で、すべての取得が同時に始まる。
  // Promise.all は全部が終わるのを待ち、渡した順番どおりに結果を返す。1 つでも失敗すれば失敗する。
  return Promise.all(ids.map((id) => fetchOne(id)))
}
