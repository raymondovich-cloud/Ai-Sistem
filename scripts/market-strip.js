(() => {
  "use strict";

  const canvas = document.querySelector("[data-market-strip]");
  const strip = canvas?.closest(".market-strip");
  if (!canvas || !strip) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Set SIM_FALLBACK to true only for local visual testing with simulated prices.
  // Production uses false: no synthetic price is shown while Bybit data is unavailable.
  const SIM_FALLBACK = false;

  // Canvas palette. Keep these values aligned with the .market-strip CSS background.
  const COLORS = {
    background: "#07080a",
    surfaceTop: "#0b0c0f",
    bullish: "#f4f4f5",
    bearish: "#07080a",
    muted: "rgba(255,255,255,.16)",
    separator: "rgba(255,255,255,.14)",
    grid: "rgba(255,255,255,.14)"
  };

  const HEIGHT = 88;
  const CENTER_Y = 44;
  const GAP = 56;
  const SPEED = 44;
  const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";
  const WS_URL = "wss://stream.bybit.com/v5/public/spot";
  const HISTORY_URL = "https://api.bybit.com/v5/market/kline";
  const TOPICS = [
    "tickers.BTCUSDT",
    "tickers.ETHUSDT",
    "kline.1.BTCUSDT",
    "kline.1.ETHUSDT"
  ];
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let dpr = 1;
  let animationId = 0;
  let elapsed = 0;
  let lastFrame = 0;
  let now = 0;
  let isVisible = false;
  let isTabActive = !document.hidden;
  let reduceMotion = motionQuery.matches;
  let disposed = false;
  let socket = null;
  let heartbeatTimer = 0;
  let reconnectTimer = 0;
  let reconnectDelay = 2000;
  const historyControllers = new Map();

  function hash(value) {
    const x = Math.sin(value * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  function syntheticPrice(index) {
    return Math.sin(index * .045) * 3.2 +
      Math.sin(index * .13 + 1) * 1.9 +
      Math.sin(index * .31) * .9 +
      (hash(index) - .5) * 1.5;
  }

  function makeFeed(symbol, base, scale, seed, decimals) {
    const feed = {
      symbol, base, scale, seed, decimals,
      candles: [],
      status: SIM_FALLBACK ? "sim" : "connecting",
      last: 0,
      display: 0,
      percent: 0,
      min: 0,
      max: 0,
      rangeReady: false,
      shiftAt: -1000000000,
      simAt: 0,
      jitterAt: 0,
      sequence: 0,
      lastMessageAt: 0
    };

    if (SIM_FALLBACK) {
      for (let index = 0; index < 16; index += 1) {
        const open = base + syntheticPrice(seed + index) * scale;
        const close = base + syntheticPrice(seed + index + 1) * scale +
          (hash(seed + index + 9) - .5) * scale * 1.4;
        feed.candles.push([
          open,
          close,
          Math.max(open, close) + hash(seed + index + 3) * .9 * scale,
          Math.min(open, close) - hash(seed + index + 5) * .9 * scale,
          index
        ]);
      }
      feed.last = feed.candles[15][1];
      feed.display = feed.last;
    }
    return feed;
  }

  const BTC = makeFeed("BTCUSDT", 97400, 420, 0, 1);
  const ETH = makeFeed("ETHUSDT", 3480, 18, 700, 2);
  const ITEMS = [
    { type: "market", width: 300, label: "BTC/USDT", feed: BTC },
    { type: "signal", width: 205 },
    { type: "code", width: 290 },
    { type: "market", width: 300, label: "ETH/USDT", feed: ETH },
    { type: "experts", width: 300 },
    { type: "tasks", width: 190 },
    { type: "pipeline", width: 255 }
  ];
  const TOTAL_WIDTH = ITEMS.reduce((sum, item) => sum + item.width + GAP, 0);

  function gray(level, beam = 0) {
    const value = Math.round(level + (255 - level) * beam * .55);
    return "rgb(" + value + "," + value + "," + Math.min(255, value + 6) + ")";
  }

  function setLetterSpacing(value) {
    if ("letterSpacing" in ctx) ctx.letterSpacing = value;
  }

  function text(value, x, y, size, weight, level, beam, align = "left") {
    ctx.font = weight + " " + size + "px " + MONO;
    ctx.textAlign = align;
    ctx.fillStyle = gray(level, beam);
    ctx.fillText(value, x, y);
  }

  function label(value, x, beam) {
    setLetterSpacing("1.6px");
    text(value, x, CENTER_Y - 14, 9.5, 500, 125, beam);
    setLetterSpacing("0px");
  }

  function roundedRect(x, y, rectWidth, rectHeight, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + rectWidth, y, x + rectWidth, y + rectHeight, radius);
    ctx.arcTo(x + rectWidth, y + rectHeight, x, y + rectHeight, radius);
    ctx.arcTo(x, y + rectHeight, x, y, radius);
    ctx.arcTo(x, y, x + rectWidth, y, radius);
    ctx.closePath();
  }

  function formatPrice(value, decimals) {
    const parts = value.toFixed(decimals).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return parts.join(".");
  }

  function ease(value) {
    return value * value * (3 - 2 * value);
  }

  function resize() {
    if (disposed) return;
    width = Math.max(1, strip.getBoundingClientRect().width);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(reduceMotion ? 0 : elapsed * SPEED, reduceMotion ? 1.2 : elapsed);
  }

  function setHistory(feed, rows) {
    const candles = rows.map(row => [
      Number(row[1]),
      Number(row[4]),
      Number(row[2]),
      Number(row[3]),
      Number(row[0])
    ]).filter(row => row.slice(0, 4).every(Number.isFinite));

    if (!candles.length) return;
    feed.candles = candles.slice(-16);
    if (feed.status !== "live") {
      feed.last = feed.candles[feed.candles.length - 1][1];
      feed.display = feed.last;
    } else {
      updateCandleFromTicker(feed);
    }
    feed.rangeReady = false;
  }

  function loadHistory(feed) {
    historyControllers.get(feed.symbol)?.abort();
    const controller = new AbortController();
    historyControllers.set(feed.symbol, controller);
    const url = HISTORY_URL +
      "?category=spot&symbol=" + encodeURIComponent(feed.symbol) +
      "&interval=1&limit=16";

    fetch(url, { signal: controller.signal, cache: "no-store" })
      .then(response => {
        if (!response.ok) throw new Error("Bybit history request failed");
        return response.json();
      })
      .then(payload => {
        if (disposed || !payload || payload.retCode !== 0) return;
        const rows = payload.result?.list;
        if (!Array.isArray(rows) || !rows.length) return;
        setHistory(feed, rows.slice().reverse());
      })
      .catch(error => {
        if (error.name !== "AbortError") {
          // Keep the live socket available; the ticker can still provide current prices.
        }
      })
      .finally(() => {
        if (historyControllers.get(feed.symbol) === controller) {
          historyControllers.delete(feed.symbol);
        }
      });
  }

  function feedForSymbol(symbol) {
    if (symbol === "BTCUSDT") return BTC;
    if (symbol === "ETHUSDT") return ETH;
    return null;
  }

  function updateCandleFromTicker(feed) {
    if (!feed.candles.length) {
      feed.candles.push([feed.last, feed.last, feed.last, feed.last, Date.now()]);
      return;
    }
    const candle = feed.candles[feed.candles.length - 1];
    candle[1] = feed.last;
    candle[2] = Math.max(candle[2], feed.last);
    candle[3] = Math.min(candle[3], feed.last);
  }

  function handleMessage(event) {
    let message;
    try {
      message = JSON.parse(event.data);
    } catch {
      return;
    }

    if (!message?.topic || !message.data) return;
    const topicParts = message.topic.split(".");
    const feed = feedForSymbol(topicParts[topicParts.length - 1]);
    if (!feed) return;

    if (topicParts[0] === "tickers") {
      const ticker = Array.isArray(message.data) ? message.data[0] : message.data;
      if (!ticker) return;

      if (ticker.price24hPcnt !== undefined) {
        feed.percent = Number(ticker.price24hPcnt) * 100;
      }
      const lastPrice = Number(ticker.lastPrice);
      if (Number.isFinite(lastPrice) && lastPrice > 0) {
        feed.last = lastPrice;
        feed.lastMessageAt = performance.now();
        feed.status = "live";
        updateCandleFromTicker(feed);
      }
      return;
    }

    if (topicParts[0] === "kline" && Array.isArray(message.data)) {
      message.data.forEach(candleData => {
        const candle = [
          Number(candleData.open),
          Number(candleData.close),
          Number(candleData.high),
          Number(candleData.low),
          Number(candleData.start)
        ];
        if (!candle.slice(0, 4).every(Number.isFinite)) return;

        const previous = feed.candles[feed.candles.length - 1];
        if (!previous) {
          feed.candles.push(candle);
        } else if (candle[4] === previous[4]) {
          feed.candles[feed.candles.length - 1] = candle;
        } else if (candle[4] > previous[4]) {
          feed.candles.push(candle);
          if (feed.candles.length > 16) feed.candles.shift();
          feed.shiftAt = performance.now();
        }
        feed.last = candle[1];
        feed.lastMessageAt = performance.now();
        feed.status = "live";
      });
    }
  }

  function clearNetworkTimers() {
    if (heartbeatTimer) window.clearInterval(heartbeatTimer);
    if (reconnectTimer) window.clearTimeout(reconnectTimer);
    heartbeatTimer = 0;
    reconnectTimer = 0;
  }

  function closeSocket() {
    clearNetworkTimers();
    historyControllers.forEach(controller => controller.abort());
    historyControllers.clear();
    if (!SIM_FALLBACK) {
      BTC.status = "connecting";
      ETH.status = "connecting";
    }
    if (socket) {
      const activeSocket = socket;
      socket = null;
      activeSocket.onopen = null;
      activeSocket.onmessage = null;
      activeSocket.onerror = null;
      activeSocket.onclose = null;
      try {
        activeSocket.close(1000, "Ticker paused");
      } catch {
        // The socket may already be closed by the browser.
      }
    }
  }

  function canConnect() {
    return !disposed && isVisible && isTabActive && !reduceMotion;
  }

  function connect() {
    if (!canConnect() || socket) return;

    // REST history is independent of the WebSocket and can still render if WS is blocked.
    loadHistory(BTC);
    loadHistory(ETH);

    let activeSocket;
    try {
      activeSocket = new WebSocket(WS_URL);
    } catch {
      scheduleReconnect();
      return;
    }
    socket = activeSocket;

    activeSocket.onopen = () => {
      if (socket !== activeSocket || !canConnect()) {
        activeSocket.close();
        return;
      }
      reconnectDelay = 2000;
      activeSocket.send(JSON.stringify({ op: "subscribe", args: TOPICS }));
      heartbeatTimer = window.setInterval(() => {
        if (activeSocket.readyState === WebSocket.OPEN) {
          activeSocket.send(JSON.stringify({ op: "ping" }));
        }
      }, 20000);
    };

    activeSocket.onmessage = handleMessage;
    activeSocket.onerror = () => {
      try {
        activeSocket.close();
      } catch {
        // onclose performs reconnect scheduling.
      }
    };
    activeSocket.onclose = () => {
      if (socket !== activeSocket) return;
      socket = null;
      clearNetworkTimers();
      if (!SIM_FALLBACK) {
        BTC.status = "connecting";
        ETH.status = "connecting";
      }
      scheduleReconnect();
    };
  }

  function scheduleReconnect() {
    if (!canConnect() || reconnectTimer) return;
    reconnectTimer = window.setTimeout(() => {
      reconnectTimer = 0;
      connect();
    }, reconnectDelay);
    reconnectDelay = Math.min(60000, reconnectDelay * 2);
  }

  function updateFeed(feed, timestamp) {
    if (SIM_FALLBACK && feed.status === "sim") {
      if (timestamp - feed.simAt > 6000) {
        const previous = feed.candles[feed.candles.length - 1][1];
        const index = feed.seed + 16 + feed.sequence++;
        const close = feed.base + syntheticPrice(index + 1) * feed.scale +
          (hash(index + 9) - .5) * feed.scale * 1.4;
        feed.candles.push([
          previous,
          close,
          Math.max(previous, close) + hash(index + 3) * .9 * feed.scale,
          Math.min(previous, close) - hash(index + 5) * .9 * feed.scale,
          timestamp
        ]);
        feed.candles.shift();
        feed.shiftAt = timestamp;
        feed.simAt = timestamp;
        feed.last = close;
      } else if (timestamp - feed.jitterAt > 220) {
        feed.jitterAt = timestamp;
        const candle = feed.candles[feed.candles.length - 1];
        candle[1] += (Math.random() - .5) * feed.scale * .07;
        candle[2] = Math.max(candle[2], candle[1]);
        candle[3] = Math.min(candle[3], candle[1]);
        feed.last = candle[1];
      }
    }

    if (!feed.candles.length) return;
    feed.display += (feed.last - feed.display) * .18;

    let minimum = Infinity;
    let maximum = -Infinity;
    for (const candle of feed.candles) {
      minimum = Math.min(minimum, candle[3]);
      maximum = Math.max(maximum, candle[2]);
    }
    const padding = (maximum - minimum) * .06 + 1e-9;
    minimum -= padding;
    maximum += padding;

    if (!feed.rangeReady) {
      feed.min = minimum;
      feed.max = maximum;
      feed.rangeReady = true;
    } else {
      feed.min += (minimum - feed.min) * .12;
      feed.max += (maximum - feed.max) * .12;
    }
  }

  function drawMarket(x, beam, time, item) {
    const feed = item.feed;
    const candles = feed.candles;
    const live = feed.status === "live";
    const simulated = feed.status === "sim" && SIM_FALLBACK;

    if (!candles.length) {
      label(item.label + "  CONNECTING", x + 12, beam);
      text("—", x, CENTER_Y + 10, 17, 600, 150, beam);
      return;
    }

    const candleWidth = 8.5;
    const chartX = x + item.width - 16 * candleWidth;
    const count = candles.length;
    const shift = 1 - ease(Math.min(1, (performance.now() - feed.shiftAt) / 700));
    const pulse = (time * 1.2) % 1;
    const range = Math.max(feed.max - feed.min, Math.max(feed.last, 1) * 1e-4);
    const yFor = price => CENTER_Y + 27 - (price - feed.min) / range * 54;

    ctx.save();
    ctx.beginPath();
    ctx.rect(chartX - 4, 0, x + item.width - chartX + 4, HEIGHT);
    ctx.clip();

    const points = candles.map((candle, index) => [
      chartX + (index - 1 + shift) * candleWidth + candleWidth / 2,
      yFor(candle[1])
    ]);

    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let index = 1; index < count; index += 1) {
      ctx.lineTo(points[index][0], points[index][1]);
    }
    ctx.strokeStyle = gray(170, beam);
    ctx.lineWidth = 1;
    ctx.globalAlpha = .55;
    ctx.stroke();
    ctx.lineTo(points[count - 1][0], CENTER_Y + 27);
    ctx.lineTo(points[0][0], CENTER_Y + 27);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, CENTER_Y - 27, 0, CENTER_Y + 27);
    gradient.addColorStop(0, "rgba(255,255,255,.11)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = gradient;
    ctx.fill();

    candles.forEach((candle, index) => {
      const point = points[index];
      const alpha = Math.max(0, Math.min(1, (point[0] - (chartX - candleWidth / 2)) / candleWidth));
      if (alpha <= 0) return;
      const bullish = candle[1] >= candle[0];
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = bullish ? gray(240, beam) : gray(150, beam);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.lineWidth = 1;

      const wickX = Math.round(point[0]) + .5;
      ctx.beginPath();
      ctx.moveTo(wickX, yFor(candle[2]));
      ctx.lineTo(wickX, yFor(candle[3]));
      ctx.stroke();

      const bodyY = Math.round(Math.min(yFor(candle[0]), yFor(candle[1])));
      const bodyHeight = Math.max(2, Math.round(Math.abs(yFor(candle[0]) - yFor(candle[1]))));
      if (bullish) {
        ctx.fillRect(Math.round(point[0]) - 2, bodyY, 4, bodyHeight);
      } else {
        ctx.fillStyle = COLORS.bearish;
        ctx.fillRect(Math.round(point[0]) - 2, bodyY, 4, bodyHeight);
        ctx.strokeRect(Math.round(point[0]) - 1.5, bodyY + .5, 3, bodyHeight - 1);
      }
    });

    const lastPoint = points[count - 1];
    ctx.globalAlpha = 1;
    ctx.fillStyle = gray(250, beam);
    ctx.beginPath();
    ctx.arc(lastPoint[0] + 7, lastPoint[1], 2, 0, Math.PI * 2);
    ctx.fill();
    if (live || simulated) {
      ctx.globalAlpha = 1 - pulse;
      ctx.strokeStyle = gray(250, beam);
      ctx.beginPath();
      ctx.arc(lastPoint[0] + 7, lastPoint[1], 2 + pulse * 7, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    const status = live ? "" : simulated ? "  SIM" : "  CONNECTING";
    label(item.label + status, x + 12, beam);
    if (live || simulated) {
      const percent = live ? feed.percent : (feed.last - candles[0][0]) / candles[0][0] * 100;
      const positive = percent >= 0;
      text((positive ? "▲ " : "▼ ") + Math.abs(percent).toFixed(2) + "%",
        x + 12 + (item.label.length + status.length) * 7.3 + 10,
        CENTER_Y - 14, 10.5, 500, positive ? 215 : 140, beam);
      text(formatPrice(feed.display, feed.decimals), x, CENTER_Y + 10, 17, 600, 240, beam);
    } else {
      text("—", x, CENTER_Y + 10, 17, 600, 150, beam);
    }
  }

  function drawSignal(x, beam, time) {
    const long = Math.floor(time / 5) % 2 === 0;
    const confidence = .8 + .06 * Math.sin(time * .9) + (long ? .01 : -.02);
    label("SIGNAL · 15M", x, beam);
    roundedRect(x + .5, CENTER_Y - .5, 58, 20, 10);
    if (long) {
      ctx.fillStyle = gray(240, beam);
      ctx.fill();
      text("LONG", x + 29, CENTER_Y + 10, 11, 700, 12, 0, "center");
    } else {
      ctx.strokeStyle = gray(190, beam);
      ctx.stroke();
      text("SHORT", x + 29, CENTER_Y + 10, 11, 600, 200, beam, "center");
    }
    const barX = x + 72;
    const barWidth = 78;
    ctx.fillStyle = "rgba(255,255,255,.12)";
    ctx.fillRect(barX, CENTER_Y + 9, barWidth, 2);
    ctx.fillStyle = gray(235, beam);
    ctx.fillRect(barX, CENTER_Y + 9, barWidth * confidence, 2);
    ctx.beginPath();
    ctx.arc(barX + barWidth * confidence, CENTER_Y + 10, 2.5, 0, Math.PI * 2);
    ctx.fill();
    text(confidence.toFixed(2), x + 162, CENTER_Y + 10, 12, 500, 225, beam);
  }

  const TOKENS = [
    ["if", 235], [" (", 120], ["signal", 200], [" > ", 120],
    ["0.72", 250], [") ", 120], ["open", 235], ["(long)", 130]
  ];

  function drawCode(x, beam, time) {
    const fullLength = TOKENS.reduce((sum, token) => sum + token[0].length, 0);
    let remaining = Math.min(fullLength, Math.floor((time * 14) % (fullLength + 26)));
    let positionX = x;
    label("STRATEGY", x, beam);
    ctx.font = "500 13px " + MONO;
    ctx.textAlign = "left";
    for (const token of TOKENS) {
      if (remaining <= 0) break;
      const part = token[0].slice(0, remaining);
      remaining -= part.length;
      ctx.fillStyle = gray(token[1], beam);
      ctx.fillText(part, positionX, CENTER_Y + 10);
      positionX += ctx.measureText(part).width;
    }
    if (Math.floor(time * 2) % 2 === 0) {
      ctx.fillStyle = gray(240, beam);
      ctx.fillRect(Math.round(positionX) + 3, CENTER_Y + 3, 2, 14);
    }
  }

  const ROLES = ["UX", "DEV", "QA", "PM"];
  function drawExperts(x, beam, time) {
    const active = Math.floor(time * .7) % ROLES.length;
    const fraction = (time * .7) % 1;
    label("AI EXPERTS · 4 ONLINE", x, beam);
    ROLES.forEach((role, index) => {
      const centerX = x + 10 + index * 29;
      const isActive = index === active;
      ctx.beginPath();
      ctx.arc(centerX, CENTER_Y + 10, 10, 0, Math.PI * 2);
      ctx.strokeStyle = gray(isActive ? 245 : 100, beam);
      ctx.lineWidth = 1;
      ctx.stroke();
      if (isActive) {
        ctx.fillStyle = "rgba(255,255,255,.1)";
        ctx.fill();
        ctx.globalAlpha = 1 - fraction;
        ctx.beginPath();
        ctx.arc(centerX, CENTER_Y + 10, 10 + fraction * 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      text(role, centerX, CENTER_Y + 10.5, 8, 600, isActive ? 245 : 120, beam, "center");
    });
    text("task routed to", x + 128, CENTER_Y + 10, 11, 500, 130, beam);
    text(ROLES[active], x + 128 + 14 * 6.6 + 8, CENTER_Y + 10, 12, 700, 245, beam);
  }

  function drawTasks(x, beam, time) {
    const completed = 1284 + Math.floor(time * .8);
    const active = Math.floor(time * 6) % 12;
    label("TASKS COMPLETED", x, beam);
    text(completed.toLocaleString("en-US"), x, CENTER_Y + 10, 17, 600, 240, beam);
    for (let index = 0; index < 12; index += 1) {
      const distance = Math.abs(index - active);
      ctx.fillStyle = gray(distance === 0 ? 245 : distance === 1 ? 170 : 70, beam);
      ctx.fillRect(x + 88 + index * 7, CENTER_Y + 4, 3, 12);
    }
  }

  const STAGES = ["BACKTEST", "DEMO", "LIVE"];
  const STAGE_X = [4, 118, 212];
  const STAGE_LABEL_X = [14, 128, 222];

  function drawPipeline(x, beam, time) {
    const progress = time * .5;
    const active = Math.floor(progress) % 3;
    const fraction = progress % 1;
    label("STRATEGY PIPELINE", x, beam);

    for (let index = 0; index < 2; index += 1) {
      const startX = x + STAGE_X[index] + (index === 0 ? 68 : 34);
      const endX = x + STAGE_X[index + 1] - 8;
      ctx.fillStyle = "rgba(255,255,255,.12)";
      ctx.fillRect(startX, CENTER_Y + 10, endX - startX, 1);
      const fill = index < active ? 1 : index === active ? ease(fraction) : 0;
      ctx.fillStyle = gray(index < active ? 150 : 240, beam);
      ctx.fillRect(startX, CENTER_Y + 10, (endX - startX) * fill, 1);
    }

    STAGES.forEach((stage, index) => {
      const centerX = x + STAGE_X[index];
      const isActive = index === active;
      const isDone = index < active;
      ctx.beginPath();
      ctx.arc(centerX, CENTER_Y + 10.5, 4, 0, Math.PI * 2);
      if (isActive || isDone) {
        ctx.fillStyle = gray(isActive ? 245 : 150, beam);
        ctx.fill();
      } else {
        ctx.strokeStyle = gray(100, beam);
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      if (isActive) {
        ctx.globalAlpha = 1 - fraction;
        ctx.strokeStyle = gray(245, beam);
        ctx.beginPath();
        ctx.arc(centerX, CENTER_Y + 10.5, 4 + fraction * 7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      setLetterSpacing("1px");
      text(stage, x + STAGE_LABEL_X[index], CENTER_Y + 10.5, 10,
        isActive ? 700 : 500, isActive ? 245 : isDone ? 150 : 105, beam);
      setLetterSpacing("0px");
    });
  }

  function draw(offset, time) {
    if (!width) return;
    ctx.clearRect(0, 0, width, HEIGHT);
    ctx.textBaseline = "middle";
    ctx.lineWidth = 1;

    const scan = ((time * 170) % (width + 360)) - 180;
    const firstGrid = Math.floor(offset / 16);
    ctx.strokeStyle = "#fff";
    for (let index = firstGrid; index < firstGrid + Math.ceil(width / 16) + 2; index += 1) {
      const gridX = Math.round(index * 16 - offset) + .5;
      const major = ((index % 5) + 5) % 5 === 0;
      ctx.globalAlpha = major ? .34 : .14;
      ctx.beginPath();
      ctx.moveTo(gridX, 0);
      ctx.lineTo(gridX, major ? 6 : 3);
      ctx.moveTo(gridX, HEIGHT);
      ctx.lineTo(gridX, HEIGHT - (major ? 6 : 3));
      ctx.stroke();
    }

    const beam = ctx.createLinearGradient(scan - 150, 0, scan, 0);
    beam.addColorStop(0, "rgba(255,255,255,0)");
    beam.addColorStop(1, "rgba(255,255,255,.06)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = beam;
    ctx.fillRect(scan - 150, 0, 150, HEIGHT);
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.fillRect(Math.round(scan), 0, 1, HEIGHT);

    const normalizedOffset = offset % TOTAL_WIDTH;
    let x = -normalizedOffset - TOTAL_WIDTH;
    let itemIndex = 0;
    while (x < width + 20) {
      const item = ITEMS[itemIndex % ITEMS.length];
      if (x + item.width > -20) {
        const intensity = Math.exp(-Math.pow((x + item.width / 2 - scan) / 150, 2));
        ctx.globalAlpha = 1;
        if (item.type === "market") drawMarket(x, intensity, time, item);
        else if (item.type === "signal") drawSignal(x, intensity, time);
        else if (item.type === "code") drawCode(x, intensity, time);
        else if (item.type === "experts") drawExperts(x, intensity, time);
        else if (item.type === "tasks") drawTasks(x, intensity, time);
        else drawPipeline(x, intensity, time);

        ctx.globalAlpha = 1;
        ctx.fillStyle = COLORS.separator;
        ctx.fillRect(Math.round(x + item.width + GAP / 2), CENTER_Y - 14, 1, 28);
      }
      x += item.width + GAP;
      itemIndex += 1;
    }
    ctx.globalAlpha = 1;
  }

  function shouldAnimate() {
    return !disposed && isVisible && isTabActive && !reduceMotion;
  }

  function stopAnimation() {
    if (animationId) window.cancelAnimationFrame(animationId);
    animationId = 0;
    lastFrame = 0;
  }

  function frame(timestamp) {
    if (!shouldAnimate()) {
      stopAnimation();
      return;
    }
    if (!lastFrame) lastFrame = timestamp;
    elapsed += (timestamp - lastFrame) / 1000;
    lastFrame = timestamp;
    now = timestamp;
    updateFeed(BTC, timestamp);
    updateFeed(ETH, timestamp);
    draw(elapsed * SPEED, elapsed);
    animationId = window.requestAnimationFrame(frame);
  }

  function syncActivity() {
    if (shouldAnimate()) {
      connect();
      if (!animationId) animationId = window.requestAnimationFrame(frame);
      return;
    }

    stopAnimation();
    closeSocket();
    if (reduceMotion) draw(0, 1.2);
  }

  function onVisibilityChange() {
    isTabActive = !document.hidden;
    syncActivity();
  }

  function onMotionChange(event) {
    reduceMotion = event.matches;
    syncActivity();
  }

  function onPageHide(event) {
    if (event.persisted) {
      stopAnimation();
      closeSocket();
    } else {
      cleanup();
    }
  }

  function onPageShow(event) {
    if (event.persisted && !disposed) {
      isTabActive = !document.hidden;
      syncActivity();
    }
  }

  const intersectionObserver = typeof IntersectionObserver === "function"
    ? new IntersectionObserver(entries => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      syncActivity();
    }, { threshold: 0.01 })
    : null;

  const resizeObserver = typeof ResizeObserver === "function"
    ? new ResizeObserver(resize)
    : null;

  function cleanup() {
    if (disposed) return;
    disposed = true;
    stopAnimation();
    closeSocket();
    intersectionObserver?.disconnect();
    resizeObserver?.disconnect();
    window.removeEventListener("resize", resize);
    window.removeEventListener("orientationchange", resize);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pagehide", onPageHide);
    window.removeEventListener("pageshow", onPageShow);
    if (motionQuery.removeEventListener) motionQuery.removeEventListener("change", onMotionChange);
    else motionQuery.removeListener?.(onMotionChange);
  }

  intersectionObserver?.observe(strip);
  resizeObserver?.observe(strip);
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("orientationchange", resize, { passive: true });
  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pagehide", onPageHide);
  window.addEventListener("pageshow", onPageShow);
  if (motionQuery.addEventListener) motionQuery.addEventListener("change", onMotionChange);
  else motionQuery.addListener?.(onMotionChange);

  if (!intersectionObserver) isVisible = true;
  resize();
  syncActivity();
})();
