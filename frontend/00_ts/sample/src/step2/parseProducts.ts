/** アプリの中で使う商品の型 */
export type Product = {
  id: string
  slug: string
  name: string
  /** 価格を公開していない商品は null */
  price: number | null
}

/**
 * 2-1. CMS のレスポンスから、正しい商品だけを取り出す。
 *
 * CMS のレスポンスは、次の形を**想定している**（ただし、形は保証されない）。
 *
 *   {
 *     items: [
 *       { sys: { id: 'p001' }, fields: { slug: 'light', name: 'ライト', price: 0 } },
 *       ...
 *     ]
 *   }
 *
 * 規則:
 * - response が上の形をしていない（items が配列でない、など）ときは、空の配列を返す。例外は投げない
 * - items の要素のうち、次をすべて満たすものだけを Product に変換して返す。満たさない要素は除外する
 *   - sys.id が空でない string
 *   - fields.slug と fields.name が空でない string
 *   - fields.price が、0 以上の有限の数値、または null / undefined（どちらも price: null にする）
 * - 文字列の "1500" のような price は、数値に変換せず、不正として除外する
 * - 順番は items の順番のまま
 *
 * `as` と `any` は使わない。
 */
export function parseProducts(response: unknown): Product[] {
  // TODO(2-1): ここを実装
  return []
}
