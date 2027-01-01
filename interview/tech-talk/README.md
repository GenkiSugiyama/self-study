# Go の技術質疑（準備中）

面接で Go の言語仕様や並行処理について口頭で説明するための練習問題をまとめる予定です。
ここでは説明の練習に絞ります。エラー処理や `context`、並行処理などを実装しながら学ぶときは [go-api/](../../go-api/) を使います。

扱う予定のトピック

- スライスと配列の違い（len / cap / append の挙動）
- map の内部構造と並行アクセス
- interface と nil の落とし穴
- goroutine と channel、`sync` パッケージ
- `context` の使い方
- エラーハンドリング（`errors.Is` / `errors.As` / ラップ）
- GC とメモリ（スタックとヒープ、エスケープ解析）
- `defer` / `panic` / `recover`
