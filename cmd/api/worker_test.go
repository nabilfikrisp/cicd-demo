package main

import (
	"context"
	"errors"
	"sync/atomic"
	"testing"
	"time"
)

type workerCatalog struct{ calls atomic.Int32 }

// Clear always fails so the test also proves the worker keeps running.
func (c *workerCatalog) Clear(context.Context) error {
	c.calls.Add(1)
	return errors.New("database unavailable")
}

type workerVisitors struct{ calls atomic.Int32 }

func (v *workerVisitors) Sweep() { v.calls.Add(1) }

func TestWorkerTicksAndStopsOnCancellation(t *testing.T) {
	if catalogClearInterval != time.Hour || visitorSweepInterval != time.Minute {
		t.Fatalf("worker intervals = %s and %s", catalogClearInterval, visitorSweepInterval)
	}
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	catalog, visitors := &workerCatalog{}, &workerVisitors{}
	done := make(chan struct{})
	go func() {
		runWorker(ctx, catalog, visitors, 10*time.Millisecond, 10*time.Millisecond)
		close(done)
	}()
	deadline := time.Now().Add(time.Second)
	for (catalog.calls.Load() < 2 || visitors.calls.Load() == 0) && time.Now().Before(deadline) {
		time.Sleep(time.Millisecond)
	}
	if catalog.calls.Load() < 2 {
		t.Fatal("catalog clear did not run again after a failure")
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
