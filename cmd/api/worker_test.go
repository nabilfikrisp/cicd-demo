package main

import (
	"context"
	"sync/atomic"
	"testing"
	"time"
)

type workerVisitors struct{ calls atomic.Int32 }

func (v *workerVisitors) Sweep() { v.calls.Add(1) }

func TestWorkerTicksAndStopsOnCancellation(t *testing.T) {
	if visitorSweepInterval != time.Minute {
		t.Fatalf("worker interval = %s", visitorSweepInterval)
	}
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	visitors := &workerVisitors{}
	done := make(chan struct{})
	go func() {
		runWorker(ctx, visitors, 10*time.Millisecond)
		close(done)
	}()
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
