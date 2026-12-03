package ratelimit

import (
	"fmt"
	"net/http"
	"net/netip"
	"strings"
)

type ClientIP struct {
	trustedProxies []netip.Prefix
}

func NewClientIP(trustedProxies []netip.Prefix) ClientIP {
	return ClientIP{trustedProxies: append([]netip.Prefix(nil), trustedProxies...)}
}

func ParseTrustedProxyCIDRs(config string) ([]netip.Prefix, error) {
	if strings.TrimSpace(config) == "" {
		return nil, nil
	}
	var proxies []netip.Prefix
	for cidr := range strings.SplitSeq(config, ",") {
		prefix, err := netip.ParsePrefix(strings.TrimSpace(cidr))
		if err != nil {
			return nil, fmt.Errorf("invalid TRUSTED_PROXY_CIDRS entry %q: %w", cidr, err)
		}
		if prefix.Addr().Is4In6() {
			return nil, fmt.Errorf("use IPv4 notation in TRUSTED_PROXY_CIDRS entry %q", cidr)
		}
		proxies = append(proxies, prefix)
	}
	return proxies, nil
}

func (c ClientIP) Key(request *http.Request) string {
	remote, err := netip.ParseAddrPort(request.RemoteAddr)
	if err != nil {
		return netip.Addr{}.String()
	}
	peer := remote.Addr().WithZone("").Unmap()
	for _, proxy := range c.trustedProxies {
		if proxy.Contains(peer) {
			values := request.Header.Values("CF-Connecting-IP")
			if len(values) == 1 {
				if visitor, err := netip.ParseAddr(values[0]); err == nil && visitor.Zone() == "" {
					return visitor.Unmap().String()
				}
			}
			break
		}
	}
	return peer.String()
}
