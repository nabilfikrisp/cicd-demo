package main

import (
	"cmp"
	"net"
	"net/netip"
	"os"

	"github.com/nabilfikrisp/cicd-demo/internal/httpserver/middleware/ratelimit"
)

type config struct {
	address        string
	frontendDir    string
	databaseURL    string
	trustedProxies []netip.Prefix
}

func loadConfig() (config, error) {
	proxies, err := ratelimit.ParseTrustedProxyCIDRs(os.Getenv("TRUSTED_PROXY_CIDRS"))
	if err != nil {
		return config{}, err
	}
	return config{
		address:        net.JoinHostPort(os.Getenv("BIND_HOST"), cmp.Or(os.Getenv("PORT"), "3003")),
		frontendDir:    cmp.Or(os.Getenv("FRONTEND_DIR"), "frontend/dist"),
		databaseURL:    os.Getenv("DATABASE_URL"),
		trustedProxies: proxies,
	}, nil
}
