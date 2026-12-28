/**
 * 1-1. 価格を表示用の文字列にする。
 *
 * - price が null または undefined のとき: "価格はお問い合わせください"
 * - それ以外のとき: "月額 {price} 円"（0 円のときも「月額 0 円」と表示する）
 *
 * 例:
 *   formatPrice(1500)      // "月額 1500 円"
 *   formatPrice(0)         // "月額 0 円"
 *   formatPrice(null)      // "価格はお問い合わせください"
 */
export function formatPrice(price: number | null | undefined): string {
  // == null は null と undefined の両方に当てはまり、0 や空文字には当てはまらない
  if (price == null) {
    return '価格はお問い合わせください'
  }
  return `月額 ${price} 円`
}
