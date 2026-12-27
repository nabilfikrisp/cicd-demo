package main

import (
	"context"
	"errors"
	"net"
	"net/http"
	"testing"
)

func TestServeHTTPReturnsListenerFailure(t *testing.T) {
	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = listener.Close() })

	err = serveHTTP(t.Context(), newServer(listener.Addr().String(), http.NotFoundHandler()))
	if listenErr, ok := errors.AsType[*net.OpError](err); !ok || listenErr.Op != "listen" {
		t.Fatalf("expected listener failure, got %v", err)
	}
}

func TestServeHTTPShutsDownOnCancellation(t *testing.T) {
	ctx, cancel := context.WithCancel(t.Context())
	cancel()
	if err := serveHTTP(ctx, newServer("127.0.0.1:0", http.NotFoundHandler())); err != nil {
		t.Fatalf("shutdown: %v", err)
	}
}
