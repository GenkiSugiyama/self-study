# Go の技術質疑（準備中）

Go の言語仕様や並行処理について、**面接で口頭で説明する練習**をここにまとめる予定です。
実装しながら学ぶ部分は [go-api/](../../go-api/) の章（エラー、`context`、並行処理など）で扱い、ここでは「説明できるか」に絞ります。

予定しているトピック:

- スライスと配列の違い（len / cap / append の挙動）
- map の内部構造と並行アクセス
- interface と nil の落とし穴
- goroutine と channel、`sync` パッケージ
- `context` の使い方
- エラーハンドリング（`errors.Is` / `errors.As` / ラップ）
- GC とメモリ（スタックとヒープ、エスケープ解析）
- `defer` / `panic` / `recover`
