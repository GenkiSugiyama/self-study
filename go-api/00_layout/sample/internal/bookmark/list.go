package bookmark

// List は追加順を保つ一覧です。ゼロ値から使えます。
type List struct {
	// TODO(2-1): 非公開のフィールドを決める。
}

// Add は末尾に 1 件追加します。同じ内容でも別の 1 件として扱います。
func (l *List) Add(b Bookmark) {
	// TODO(2-1)
}

// All は呼び出し時点の全件を追加順で返します。
// 返したスライスの要素を書き換えても、一覧の中身は変わりません。
func (l *List) All() []Bookmark {
	// TODO(2-1)
	return nil
}
