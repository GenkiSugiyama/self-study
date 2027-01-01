package main

import (
	"fmt"

	"example.com/bookmarks/internal/bookmark"
)

func main() {
	// TODO(1-2): 表示する文字列を demo から受け取る。
	fmt.Println(demo())
}

func demo() string {
	// TODO(1-2): bookmark パッケージで見本を作り、表示用の文字列を返す。
	bookmark := bookmark.New("Go", "https://go.dev/")

	return bookmark.Label()
}
