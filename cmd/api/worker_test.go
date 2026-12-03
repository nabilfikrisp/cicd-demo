package main

import (
	"context"
	"sync/atomic"
	"testing"
	"time"
)

type workerCatalog struct{ calls chan struct{} }

func (c workerCatalog) Clear(ctx context.Context) error {
	select {
	case c.calls <- struct{}{}:
	case <-ctx.Done():
	}
	return nil
}

type workerVisitors struct{ calls atomic.Int32 }

func (v *workerVisitors) Sweep() { v.calls.Add(1) }

func TestWorkerTicksAndStopsOnCancellation(t *testing.T) {
	if catalogSweepInterval != time.Hour || visitorSweepInterval != time.Minute {
		t.Fatalf("worker intervals = %s and %s", catalogSweepInterval, visitorSweepInterval)
	}
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	catalog := workerCatalog{calls: make(chan struct{}, 1)}
	visitors := &workerVisitors{}
	done := make(chan struct{})
	go func() {
		runWorkerWithIntervals(ctx, catalog, visitors, 10*time.Millisecond, 10*time.Millisecond)
		close(done)
	}()
	select {
	case <-catalog.calls:
	case <-time.After(time.Second):
		t.Fatal("catalog sweep did not run")
	}
	deadline := time.Now().Add(time.Second)
	for visitors.calls.Load() == 0 && time.Now().Before(deadline) {
		time.Sleep(time.Millisecond)
	}
	if visitors.calls.Load() == 0 {
		t.Fatal("visitor sweep did not run")
	}
	cancel()
	select {
	case <-done:
	case <-time.After(time.Second):
		t.Fatal("worker did not stop after cancellation")
	}
}
