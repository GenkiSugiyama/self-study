package bookmark_test

import (
	"testing"

	"example.com/bookmarks/internal/bookmark"
)

func TestNew(t *testing.T) {
	b := bookmark.New("公式サイト", "https://go.dev/")
	if want := (bookmark.Bookmark{Title: "公式サイト", URL: "https://go.dev/"}); b != want {
		t.Errorf("New(...) = want %+v, but got %+v", want, b)
	}
}

func TestLabel(t *testing.T) {
	b := bookmark.Bookmark{Title: "公式サイト", URL: "https://go.dev/"}
	if got, want := b.Label(), "公式サイト <https://go.dev/>"; got != want {
		t.Errorf("Label() = %q, want %q", got, want)
	}
}
