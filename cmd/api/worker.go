package main

import (
	"context"
	"time"
)

type visitorSweeper interface{ Sweep() }

const visitorSweepInterval = time.Minute

func runWorker(ctx context.Context, visitors visitorSweeper, interval time.Duration) {
	visitorSweep := time.NewTicker(interval)
	defer visitorSweep.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-visitorSweep.C:
			visitors.Sweep()
		}
	}
}
