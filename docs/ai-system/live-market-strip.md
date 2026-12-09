# Live market ticker

**Status:** Implemented in the public landing-page source  
**Component:** `scripts/market-strip.js`  
**Placement:** Under the hero action buttons on `index.html`

## Data sources

The component reads public spot-market data directly from the visitor's browser. No API key or authenticated exchange account is used.

- WebSocket: `wss://stream.bybit.com/v5/public/spot`
- Subscriptions: `tickers.BTCUSDT`, `tickers.ETHUSDT`, `kline.1.BTCUSDT`, `kline.1.ETHUSDT`
- REST candle history: `https://api.bybit.com/v5/market/kline?category=spot&symbol=BTCUSDT&interval=1&limit=16` and the corresponding ETHUSDT request.

The REST response is reversed into chronological order before drawing. The component uses live ticker and one-minute kline messages to update the chart.

## Display and lifecycle

- One canvas draws the BTC/USDT and ETH/USDT mini charts and the accompanying SIGNAL, STRATEGY, AI EXPERTS, TASKS, and BACKTEST → DEMO → LIVE visuals.
- The latter blocks are demonstrations only. They are not connected to trading execution, actual AI agents, task queues, or a strategy pipeline.
- The strip is 88 CSS pixels high and fills its container width.
- ResizeObserver plus window resize/orientation listeners keep the canvas sized for desktop and mobile layouts.
- IntersectionObserver and the Page Visibility API pause animation and close the WebSocket while the strip is off-screen or the tab is inactive. The socket reconnects when activity resumes.
- `prefers-reduced-motion: reduce` displays a static frame and does not open the WebSocket.
- Cleanup cancels requestAnimationFrame, closes the socket, aborts REST requests, clears timers, and removes observers/listeners.
- `SIM_FALLBACK` is set to `false` in production. When live data is unavailable, the market price reads CONNECTING rather than showing synthetic prices. Set it to `true` only for local visual testing.

## Content Security Policy

No CSP declaration was found in the repository source, and the Cloudflare zone has no `http_response_headers_transform` entrypoint ruleset. The live HTTP response header was not independently inspected. If a CSP is later configured, include these origins in the existing `connect-src` directive:

```text
connect-src 'self' wss://stream.bybit.com https://api.bybit.com;
```

This is an addition to the existing directive, not a reason to create a second conflicting CSP. Hosting or edge response headers outside the repository were not independently inspected.

## Availability and fallback

The browser connects directly to Bybit. Connectivity may depend on the visitor's network and region. No proxy or alternative provider is currently configured. A same-origin server-side proxy or a separately approved market-data provider can be evaluated if testing shows that direct Bybit access is unreliable for a material part of the audience. The current source and endpoints must not be changed without approval.
