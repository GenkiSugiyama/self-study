# 00. プロジェクト構成の解答と解説

## 段階 0: 確認クイズ

1. `go.mod` の `module` 行とそこからの相対パスが同じなら変わりません。今回のパスは `example.com/bookmarks/internal/bookmark` です。
2. `go run ./cmd/show` です。`cmd` は慣習で、実行対象のディレクトリには `package main` と `func main()` が必要です。`lib` に変えて import パスも直すと、`internal` の親の外からの import を拒む制限がなくなります。非公開の名前は引き続き非公開です。
3. 読めません。`bookmark_test` は別パッケージです。同じディレクトリでも、外部テストから使えるのは公開された名前だけです。
4. ビルドできません。3 パッケージを経由して自分に戻ります。ステータスコードの決定を `httpapi` に移して `format → httpapi` を消せば、循環が解消します。

## 段階 1: なぞって書く

### 1-1. ブックマークを作る

[New の解答](solutions/internal/bookmark/bookmark.go) では `Bookmark{Title: title, URL: url}` を返します。
両方とも `string` なので、入れ替えてもコンパイルは通ります。`TestNew` がフィールドごとに異なる値を使うのはこの間違いを見つけるためです。

### 1-2. 表示を分ける

[Label](solutions/internal/bookmark/bookmark.go) は `fmt.Sprintf` で文字列を作って返します。
[demo](solutions/cmd/api/main.go) は `New` と `Label` を組み合わせ、`main` が最後に `fmt.Println` で出力します。
`Label` も改行を入れると空行が増えます。`TestDemo` は改行を含まない文字列を比較し、実際の出力は `go run ./cmd/api` で確認します。

## 段階 2: 仕様だけで書く

### 2-1. ブックマークを追加・取得する

[List の解答](solutions/internal/bookmark/list.go) は非公開の `items []Bookmark` を持ちます。
ゼロ値の `nil` スライスにも `append` できます。`Add` はポインタレシーバーを使い、伸びたスライスを呼び出し元の `l.items` に代入します。

`All` でそのまま `l.items` を返した場合を考えます。

```go
var list bookmark.List
list.Add(bookmark.New("Go", "https://go.dev/"))
items := list.All()
items[0].Title = "変更後"
fmt.Println(list.All()[0].Title)
```

スライスの代入だけでは要素を置く配列を共有するため、上の例は「変更後」と表示されます。
模範解答の `slices.Clone` は要素を別の配列にコピーするので「Go」と表示されます。
今回の要素は文字列だけです。将来 `Tags []string` を追加すると、各要素の中のタグ用配列まではコピーされません。

### 2-2. 設計を説明してレビューを受ける

説明例。起動側は見本を選んで端末に出力します。`bookmark` は出力先を知らずに 1 件の生成と一覧の操作を受け持ちます。
一覧のフィールドを非公開にし、取得時にもコピーして、呼び出し側が要素を置き換えても元のデータを保ちます。全件取得のたびに n 件分の時間 O(n) と追加メモリ O(n) が必要です。

### テストが問題を検出するか試す

手元の `All` を一時的に内部スライスをそのまま返す実装に変え、不要になった import を外して `go test ./internal/bookmark -run '^TestListIndependent$'` を実行します。
「書き換え後」の比較で失敗することを確認したら、実装と import を戻して全テストを再実行してください。
