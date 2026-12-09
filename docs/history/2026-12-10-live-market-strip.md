# 2026-12-10 — лента публичных рыночных данных Bybit

## Изменение

На публичную главную AI-SISTEM добавлена компактная canvas-лента с котировками BTC/USDT и ETH/USDT из публичного Bybit Spot API. Компонент вынесен в отдельный файл `scripts/market-strip.js`; прежняя декоративная анимация свечей и кода удалена из `scripts/landing.js`.

## Поведение

- История последних 16 минутных свечей загружается через публичный REST endpoint Bybit.
- Текущие цены и минутные свечи обновляются через публичный WebSocket.
- В production `SIM_FALLBACK = false`; до получения живых данных показывается CONNECTING.
- Анимация и WebSocket приостанавливаются при невидимости компонента, неактивной вкладке и настройке reduced motion.
- Визуальные блоки SIGNAL, STRATEGY, AI EXPERTS, TASKS и BACKTEST → DEMO → LIVE демонстрационные и не связаны с фактическим исполнением продукта.

## Ограничения

Подключение выполняется непосредственно из браузера посетителя. Прокси и альтернативный источник не настроены. CSP в репозитории не обнаружена, а в Cloudflare нет response-header transform ruleset; live HTTP response header отдельно не проверялся. Если политика будет введена, в `connect-src` нужно разрешить `wss://stream.bybit.com` и `https://api.bybit.com`. Внешние response headers и доступность Bybit из разных регионов не проверялись.

Подробности: [live-market-strip.md](../ai-system/live-market-strip.md).
