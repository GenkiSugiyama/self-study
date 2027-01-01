package main

import (
	"fmt"

	"example.com/bookmarks/internal/bookmark"
)

func main() {
	fmt.Println(demo())
}

func demo() string {
	b := bookmark.New("Go", "https://go.dev/")
	return b.Label()
}
