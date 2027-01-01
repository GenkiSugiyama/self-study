package main

import "fmt"

func main() {
	// TODO(1-2): 表示する文字列を demo から受け取る。
	title, url := "Go", "https://go.dev/"
	fmt.Printf("%s <%s>\n", title, url)
}

func demo() string {
	// TODO(1-2): bookmark パッケージで見本を作り、表示用の文字列を返す。
	return ""
}
