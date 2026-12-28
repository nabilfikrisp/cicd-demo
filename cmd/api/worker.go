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

const (
	catalogClearInterval = time.Hour
	catalogClearTimeout  = 10 * time.Second
	visitorSweepInterval = time.Minute
)

func runWorker(ctx context.Context, catalog catalogClearer, visitors visitorSweeper, catalogInterval, visitorInterval time.Duration) {
	catalogClear := time.NewTicker(catalogInterval)
	defer catalogClear.Stop()
	visitorSweep := time.NewTicker(visitorInterval)
	defer visitorSweep.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-catalogClear.C:
			clearCatalog(ctx, catalog)
		case <-visitorSweep.C:
			visitors.Sweep()
		}
	}
}

// clearCatalog logs a failure and leaves the retry to the next tick.
func clearCatalog(ctx context.Context, catalog catalogClearer) {
	clearCtx, cancel := context.WithTimeout(ctx, catalogClearTimeout)
	defer cancel()
	if err := catalog.Clear(clearCtx); err != nil {
		if ctx.Err() == nil {
			log.Printf("clear catalog: %v", err)
		}
		return
	}
	log.Print("catalog cleared")
}
