package main

import "testing"

func TestDemo(t *testing.T) {
	if got, want := demo(), "Go <https://go.dev/>"; got != want {
		t.Errorf("demo() = %q, want %q", got, want)
	}
}
