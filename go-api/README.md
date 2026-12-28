# Go の実務: 小さな Web API を育てる（準備中）

標準ライブラリを中心に、1 つの Web API を章ごとに育てながら、書く力とレビューする力をつけるトラックです。
DB は Docker Compose で立てる PostgreSQL を使い、SQL は手書きします。

予定している章:

| # | 章 | 主な内容 |
| --- | --- | --- |
| 00 | プロジェクト構成 | モジュール、パッケージの分け方、`internal/` |
| 01 | `net/http` で JSON API | ルーティング、JSON の入出力、入力の検証 |
| 02 | エラーハンドリング | ラップ、`errors.Is` / `errors.As`、HTTP のエラー応答 |
| 03 | テスト | テーブル駆動、`httptest`、interface を使った差し替え |
| 04 | DB | `database/sql`、トランザクション、マイグレーション |
| 05 | `context` と終了処理 | タイムアウト、キャンセルの伝え方、graceful shutdown |
| 06 | 並行処理 | goroutine、`errgroup`、race detector |
| 07 | ミドルウェアと運用 | `slog` での構造化ログ、リカバリ、設定の読み込み |

各章は、トップの [README.md](../README.md) にある 5 つの段階で進めます。
