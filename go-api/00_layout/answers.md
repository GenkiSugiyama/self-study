# 00. プロジェクト構成の解答と解説

## 段階 0: 確認クイズ

1. `go.mod` の `module` 行とそこからの相対パスが同じなら変わりません。今回のパスは `example.com/bookmarks/internal/bookmark` です。
2. `go run ./cmd/show` です。`cmd` は慣習で使う名前です。実行するディレクトリには `package main` と `func main()` が必要です。`internal` を `lib` に変えて import パスも直すと、もとの `internal` の親ディレクトリの外からも import できます。非公開の名前は引き続き非公開です。
3. 読めません。`bookmark_test` は別パッケージです。同じディレクトリでも、外部テストから使えるのは公開された名前だけです。
4. ビルドできません。3 パッケージを経由して自分に戻ります。ステータスコードの決定を `httpapi` に移して `format → httpapi` を消せば、循環が解消します。

## 段階 1: なぞって書く

### 1-1. ブックマークを作る

[New の解答](solutions/internal/bookmark/bookmark.go) では `Bookmark{Title: title, URL: url}` を返します。
`Title` と `URL` はどちらも `string` なので、代入する値を取り違えてもコンパイルは通ります。`TestNew` ではこの間違いを見つけるために、2 つのフィールドに異なる値を使います。

### 1-2. 表示を分ける

[Label](solutions/internal/bookmark/bookmark.go) は `fmt.Sprintf` で文字列を作って返します。
[demo](solutions/cmd/api/main.go) は `New` と `Label` を組み合わせ、`main` が最後に `fmt.Println` で出力します。
`Label` でも改行を入れると、`fmt.Println` の改行と重なって空行ができます。`TestDemo` では `demo` が改行を含まない文字列を返すことを確かめます。端末での表示は `go run ./cmd/api` で確認します。

## 段階 2: 仕様だけで書く

### 2-1. ブックマークを追加・取得する

[List の解答](solutions/internal/bookmark/list.go) は非公開の `items []Bookmark` を持ちます。
スライスのゼロ値は `nil` で、そのまま `append` で要素を追加できます。`Add` はポインタレシーバーを使って、`append` の戻り値を呼び出し元の `l.items` に代入します。

`All` でそのまま `l.items` を返した場合を考えます。

```go
var list bookmark.List
list.Add(bookmark.New("Go", "https://go.dev/"))
items := list.All()
items[0].Title = "変更後"
fmt.Println(list.All()[0].Title)
```

`items` と一覧の内部スライスは、どちらも同じ配列を参照します。`items[0].Title` を書き換えると一覧の先頭も変わるので、上の例では「変更後」と表示されます。
模範解答の `slices.Clone` は要素を別の配列にコピーするので「Go」と表示されます。
今回の `Bookmark` のフィールドはすべて文字列です。将来 `Tags []string` を追加した場合、`slices.Clone` で一覧をコピーしても、各ブックマークのタグを格納する配列は共有されたままです。

### 2-2. 設計を説明してレビューを受ける

たとえば、次のように説明できます。

起動側では見本を選んで端末に出力します。`bookmark` では出力先に依存せずに、ブックマークを 1 件作ったり、一覧を操作したりできます。
一覧のフィールドを非公開にし、取得時に要素をコピーして返します。こうすると、呼び出し側が要素を置き換えても元のデータは変わりません。ただし、n 件すべてを取得するたびに O(n) の時間と O(n) の追加メモリが必要です。

### テストが問題を検出するか試す

手元の `All` を一時的に内部スライスをそのまま返す実装に変え、不要になった import を外して `go test ./internal/bookmark -run '^TestListIndependent$'` を実行します。
「書き換え後」の比較で失敗することを確認したら、実装と import を戻して全テストを再実行してください。
