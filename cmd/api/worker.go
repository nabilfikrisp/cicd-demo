package main

import (
	"context"
	"log"
	"time"
)

type catalogClearer interface {
	Clear(context.Context) error
}
type visitorSweeper interface{ Sweep() }

const catalogSweepInterval = time.Hour
const visitorSweepInterval = time.Minute

func runWorker(ctx context.Context, catalog catalogClearer, visitors visitorSweeper) {
	runWorkerWithIntervals(ctx, catalog, visitors, catalogSweepInterval, visitorSweepInterval)
}

func runWorkerWithIntervals(ctx context.Context, catalog catalogClearer, visitors visitorSweeper, catalogInterval, visitorInterval time.Duration) {
	catalogSweep := time.NewTicker(catalogInterval)
	defer catalogSweep.Stop()
	visitorSweep := time.NewTicker(visitorInterval)
	defer visitorSweep.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-catalogSweep.C:
			if err := catalog.Clear(ctx); err != nil && ctx.Err() == nil {
				log.Printf("catalog clear: %v", err)
			}
		case <-visitorSweep.C:
			visitors.Sweep()
		}
	}
}
