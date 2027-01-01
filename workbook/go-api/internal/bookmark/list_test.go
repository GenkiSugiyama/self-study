package bookmark_test

import (
	"slices"
	"testing"

	"example.com/bookmarks/internal/bookmark"
)

func TestList(t *testing.T) {
	a := bookmark.New("Go", "https://go.dev/")
	b := bookmark.New("Docs", "https://go.dev/doc/")
	for _, tt := range []struct {
		name  string
		items []bookmark.Bookmark
	}{
		{"空", nil},
		{"1 件", []bookmark.Bookmark{a}},
		{"追加順と重複", []bookmark.Bookmark{b, a, b}},
	} {
		t.Run(tt.name, func(t *testing.T) {
			var list bookmark.List
			for _, item := range tt.items {
				list.Add(item)
			}
			if got := list.All(); !slices.Equal(got, tt.items) {
				t.Fatalf("All() = %v, want %v", got, tt.items)
			}
		})
	}
}

func TestListIndependent(t *testing.T) {
	var first, second bookmark.List
	a := bookmark.New("Go", "https://go.dev/")
	first.Add(a)
	got := first.All()
	if len(got) != 1 {
		t.Fatalf("len(All()) = %d, want 1", len(got))
	}
	got[0] = bookmark.New("Docs", "https://go.dev/doc/")
	if again := first.All(); !slices.Equal(again, []bookmark.Bookmark{a}) {
		t.Errorf("書き換え後の All() = %v, want [%v]", again, a)
	}
	if n := len(second.All()); n != 0 {
		t.Errorf("別の一覧の件数 = %d, want 0", n)
	}
}
