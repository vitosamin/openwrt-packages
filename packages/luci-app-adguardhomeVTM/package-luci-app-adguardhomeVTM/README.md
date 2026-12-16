# luci-app-adguardhomeVTM

Страница управления AdGuardHome в LuCI для OpenWrt 25.12.x.

Возможности:

- статус, версия, включение/выключение защиты;
- статистика запросов и блокировок;
- фильтры: включение/выключение каждого;
- свои правила: добавление и удаление;
- журнал запросов, очистка;
- клиенты;
- DNS rewrites: добавление и удаление;
- перезапуск сервиса;
- RPCD API `adguardhome_vtm` для Android-клиента.

Подключение: Services → AdGuardHome VTM → AdGuardHome connection.
Нужны URL (по умолчанию `http://127.0.0.1:3000`), логин и пароль администратора
AdGuardHome. Пароль хранится только на роутере в `/etc/config/adguardhome_vtm`
с правами 600.

Разработчик: **vitosamintm**.

## RPCD API

Read: `status`, `stats`, `filters`, `querylog`, `clients`, `rewrites`, `get_config`.
Write: `save_config`, `set_protection`, `set_filtering`, `set_url`,
`add_rule`, `del_rule`, `add_rewrite`, `del_rewrite`, `clear_querylog`, `restart`.

Пример: `ubus call adguardhome_vtm status`.
