# 00. プロジェクト構成

この章ではブックマークを 1 件作って端末に表示します。次章では同じデータを HTTP で返します。
どちらでもブックマークを作る処理を使えるように、データを作る処理と端末に表示する処理を分けましょう。

## 準備

Go 1.24.2 以上を使います。この章では Docker は使いません。リポジトリのルートで、初回だけ次を実行します。

```sh
go version
mkdir -p workbook
mkdir workbook/go-api && cp -R go-api/00_layout/sample/. workbook/go-api/
cd workbook/go-api
go run ./cmd/api
```

すでに `workbook/go-api/` がある場合は、コピーを省いて手元の実装を確認してください。
期待する出力は `Go <https://go.dev/>` です。以降、コマンドは `workbook/go-api/` で実行します。
最初は `main` だけで見本を表示できます。テストは演習用の関数を呼び出すので、それらの関数を実装するまでは失敗します。

## 1. モジュールはどこから始まるか

```text
workbook/go-api/
├── go.mod                       モジュールの名前と Go のバージョン
├── cmd/api/
│   ├── main.go                  起動と出力
│   └── main_test.go
└── internal/bookmark/
    ├── bookmark.go              1 件のデータ
    ├── list.go                  一覧
    ├── bookmark_test.go
    └── list_test.go
```

**モジュール**は依存するライブラリのバージョンなどを `go.mod` で管理する単位です。
**パッケージ**は同じディレクトリの Go ファイルをまとめてビルドする単位です。
たとえば `bookmark.go` と `list.go` はどちらも `package bookmark` なので、互いの型を import せずに使えます。

### 動かしてみよう

```sh
go env GOMOD
go list ./...
```

`go env GOMOD` で `workbook/go-api/go.mod` の絶対パスを確認します。続いて `go list ./...` を実行すると、次の 2 行が表示されます。

```text
example.com/bookmarks/cmd/api
example.com/bookmarks/internal/bookmark
```

どちらの行も `go.mod` の `module` 行にある `example.com/bookmarks` で始まります。その後に続くのは、`go.mod` があるディレクトリから各パッケージへの相対パスです。
コピー先のフォルダ名は import パスに入りません。リポジトリのルートにある `go.mod` は別のモジュールを定義しているので、ルートで `go test ./...` を実行してもこの演習は採点されません。

## 2. 起動とデータの操作を分ける

プログラムを起動すると、[main.go](sample/cmd/api/main.go) の `package main` にある `func main()` から処理が始まります。
`cmd/api` はコマンドを置く慣習的な名前です。Go がこの名前を要求するわけではありません。

いまは `main` が見本の値を決め、表示用の文字列を組み立てて端末に出力しています。
段階 1 では次のように分けます。

| やりたいこと | 置き場所 | 理由 |
| --- | --- | --- |
| 見本の値を選んで処理を呼ぶ | `cmd/api` の `demo` | 起動例に固有の値だから |
| タイトルと URL をまとめる | `bookmark.New` | コマンドからも HTTP からも使うから |
| 1 件を文字列にする | `Bookmark.Label` | 端末に書かずに書式だけテストできるから |
| 端末に 1 行書く | `main` | 出力先を決めるのは呼び出し側だから |

### 動かしてみよう

`main.go` の `"Go"` を `"Go 言語"` に変えて `go run ./cmd/api` を実行し、タイトルだけが変わることを確かめます。
元に戻して `go test ./cmd/api` を実行してください。見本は表示できたのに `TestDemo` が失敗するのは、テストが呼ぶ `demo()` がまだ空文字を返すためです。

## 3. パッケージの外に何を見せるか

```go
import "example.com/bookmarks/internal/bookmark"

// 関数の中で使う例
b := bookmark.Bookmark{Title: "Go", URL: "https://go.dev/"}
fmt.Println(b.Title)
```

パッケージ直下の名前や構造体のフィールド、メソッドは、大文字で始めると別パッケージから参照できます。
たとえば `Title` は公開、`title` は非公開です。非公開の名前も同じパッケージの別ファイルから使えます。
[テスト](sample/internal/bookmark/bookmark_test.go) の `package bookmark_test` は外部テスト用の別パッケージで、利用者と同じ立場から公開された操作を確かめます。

`internal` という名前のディレクトリを使うと、Go はその中のパッケージをどこから import できるかも制限します。今回の `internal/bookmark` を import できるのは、`internal` の親である `example.com/bookmarks` 以下のパッケージです。
外部の `example.com/other/cmd/api` からは、`New` が公開されていてもこのパッケージを import できません。

### 動かしてみよう

[bookmark.go](sample/internal/bookmark/bookmark.go) の構造体で `Title` だけを `title` に変え、`go test ./internal/bookmark -run '^TestNew$'` を実行します。
テストが構造体の `Title` を指定できず、ビルドが失敗します。`Title` に戻し、今度はコンパイルが通って値の比較で失敗することを確かめましょう。

## 4. import の矢印を読む

段階 1 の完成後、プロジェクト内の依存は次の向きになります。

```text
cmd/api  ──import──▶  internal/bookmark
```

たとえば、将来 `httpapi` から `bookmark` を使うとします。ここで `bookmark` からも HTTP の応答を書くために `httpapi` を使うと、`httpapi → bookmark → httpapi` と依存関係が一周します。
このように import が循環するとビルドに失敗します。`bookmark` はデータを返し、`httpapi` がそのデータを HTTP の応答に変換するようにすれば、`bookmark` から `httpapi` を import せずに済みます。

### 動かしてみよう

```sh
go list -f '{{.Name}} -> {{.Imports}}' ./cmd/api ./internal/bookmark
```

段階 1 の前後で結果を比べましょう。`main` の直接の依存に `example.com/bookmarks/internal/bookmark` が加わります。テスト用の import はここには含まれません。

## 問題

[演習](exercises.md) の段階 0〜2 に進みます。解き終えたら [解答と解説](answers.md) と比べてください。

## レビュー観点チェックリスト

- [ ] `main` に文字列の組み立てや一覧の管理が残っていないか
- [ ] `bookmark` が起動側や HTTP の都合に依存していないか
- [ ] 一覧の内部フィールドを非公開にしているか。取得した要素を書き換えても、元の一覧は変わらないか
- [ ] ゼロ値、追加順、重複、別の一覧との独立性をテストしているか
- [ ] `go run ./cmd/api` と `go test ./...` の両方で期待した結果になるか

## 改善のタネ

一覧が 10 万件になると、毎回全件をコピーするコストが気になります。先頭の 20 件だけを表示するなら、どんな取得方法を追加しますか。

## 説明できるようにしておくこと

「`cmd` と `internal` はどちらも名前を変えていいのか」「一覧のフィールドを非公開にしても、なぜコピーが必要なのか」をコードを指しながら説明してみましょう。
