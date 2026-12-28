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
  // TODO(1-1): price が null / undefined のときだけ「価格はお問い合わせください」を返す。
  //   ヒント: `if (!price)` や `||` だと、0 円も当てはまってしまう。
  //   `if (price == null)` か `??` を使う（解説の 3 節）。
  return `月額 ${price} 円`
}
