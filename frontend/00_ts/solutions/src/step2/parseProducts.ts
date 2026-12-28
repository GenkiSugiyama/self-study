/** アプリの中で使う商品の型 */
export type Product = {
  id: string
  slug: string
  name: string
  /** 価格を公開していない商品は null */
  price: number | null
}

/** null ではないオブジェクト（配列を除く）かどうか */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value !== ''
}

/** 要素 1 つを Product に変換する。不正なら null を返す */
function toProduct(item: unknown): Product | null {
  if (!isRecord(item) || !isRecord(item.sys) || !isRecord(item.fields)) return null

  const id = item.sys.id
  const { slug, name, price } = item.fields
  if (!isNonEmptyString(id) || !isNonEmptyString(slug) || !isNonEmptyString(name)) return null

  // 「値がない」（null / undefined）と「0」を区別する。if (!price) だと 0 円が null 扱いになる
  if (price == null) return { id, slug, name, price: null }
  // Number.isFinite は NaN と Infinity を false にする。文字列の "1500" も false（変換しない）
  if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) return null

  return { id, slug, name, price }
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
  if (!isRecord(response) || !Array.isArray(response.items)) return []

  // p is Product がないと、filter の後も (Product | null)[] のままになる
  return response.items.map(toProduct).filter((p): p is Product => p !== null)
}
