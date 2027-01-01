// Package bookmark はブックマークとその一覧を扱います。
package bookmark

import "fmt"

// Bookmark はタイトルと URL の組です。
type Bookmark struct {
	Title string
	URL   string
}

// New は受け取った値をそのまま保存します。
func New(title, url string) Bookmark {
	// TODO(1-1): 各フィールドに値を入れる。
	return Bookmark{
		Title: title,
		URL:   url,
	}
}

// Label は「タイトル <URL>」の形式で改行なしの文字列を返します。
func (b Bookmark) Label() string {
	// TODO(1-2): main から書式を移す。
	return fmt.Sprintf("%s <%s>", b.Title, b.URL)
}
