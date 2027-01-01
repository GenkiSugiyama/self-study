# 00. プロジェクト構成の演習

[準備](README.md#準備) でコピーした `workbook/go-api/` で作業します。文章の解答は `workbook/go-api/00_layout/answers.md` に書き、コードはコピーした `cmd/` と `internal/` に書いてください。
[解答](answers.md) は自分で試した後に見ましょう。

## 段階 0: 確認クイズ

1. `workbook/go-api/` を別の場所にコピーすると、`bookmark` の import パスは変わりますか。どのファイルを見れば判断できますか。
2. `cmd/api` を `cmd/show` に変えると、実行コマンドはどうなりますか。`internal` を `lib` に変えると、どの制限がなくなりますか。
3. `bookmark_test` から同じディレクトリにある `bookmark` の非公開フィールドを読めますか。
4. `httpapi → bookmark → format → httpapi` の順に import しているコードはビルドできますか。`format` で HTTP のステータスコードを決めている場合、その処理をどこに移しますか。

**次に進む目安**　`go list ./...` の出力を予想でき、公開範囲と import の制限を区別できること。

## 段階 1: なぞって書く

### 1-1. ブックマークを作る

[bookmark.go](sample/internal/bookmark/bookmark.go) の `New` を埋めます。

1. 戻り値の `Bookmark{}` の中に `Title: title` と書きます。同じように `URL` に引数 `url` を入れましょう。
2. `go test ./internal/bookmark -run '^TestNew$'` を実行します。
3. 試しに `Title` と `URL` に代入する値を入れ替えて、もう一度テストしてください。失敗メッセージから、どの値を取り違えたかを確かめて元に戻します。

### 1-2. 表示を分ける

1. `bookmark.go` で `fmt` を import します。[main.go](sample/cmd/api/main.go) の書式から末尾の改行を除き、`Label` の中でその書式を `fmt.Sprintf` に渡します。表示する値はレシーバー `b` のフィールドから取ります。
2. `main.go` に `"example.com/bookmarks/internal/bookmark"` の import を追加します。`demo` で `bookmark.New` に元の見本の値を渡し、作った値の `Label()` を返します。
3. `main` の本体を `fmt.Println(demo())` に置き換えます。改行はここだけで加えます。

```sh
gofmt -w cmd/api/main.go internal/bookmark/bookmark.go
go test ./... -run '^(TestNew|TestLabel|TestDemo)$'
go run ./cmd/api
```

**次に進む目安**　3 つのテストが通り、出力が最初と同じ 1 行になること。タイトルの変更と書式の変更で、それぞれどこを直すか説明できること。

## 段階 2: 仕様だけで書く

### 2-1. ブックマークを追加・取得する

[list.go](sample/internal/bookmark/list.go) の `List`、`Add`、`All` を実装します。[テスト](sample/internal/bookmark/list_test.go) と次の仕様を使ってください。

- `var list bookmark.List` の直後から追加・取得できる。空のときは取得結果の長さが 0 ならよい。
- `Add` は末尾に追加する。同じブックマークを 2 回追加したら 2 件として残す。
- `All` は追加順に全件を返す。返り値の先頭を別の値に置き換えても、次の取得結果は変わらない。
- 一覧の内部状態は非公開にする。ある一覧への追加は別の一覧に影響しない。

```sh
gofmt -w internal/bookmark/list.go
go test -count=1 ./...
go vet ./...
```

### 2-2. 設計を説明してレビューを受ける

`main` と `bookmark` がそれぞれ何を担当するかを解答に書きます。取得した要素を書き換えても元の一覧が変わらないように、どんな工夫をしましたか。その方法では、件数が増えるとどんなコストが増えますか。
`/review-me workbook/go-api/` でレビューを依頼し、基準に `go-api/00_layout/README.md` のチェックリストを指定してください。

**次に進む目安**　全テストと静的解析が通り、指摘を直した後に、どのテストでその問題を検出できるか説明できること。

## 実務で確かめる

普段読む Go のコードで起動関数から import を 2 段たどってみましょう。端末や HTTP への出力とデータの操作はどこで分かれていますか。公開リポジトリに残すメモには、固有名や実際のコードを含めず、気づいた設計上の観点だけを書いてください。
