# OpenWrt-пакеты VTM

Пакеты для **OpenWrt 25.12.6** (Banana Pi BPI-R4), менеджер пакетов `apk`.
Разработчик: **vitosamintm**.

| Пакет | Версия | Назначение |
|---|---|---|
| `luci-theme-keenetic` | 1.1.12 | Тема Keenetic (боковое меню) + Classic (верхнее меню) |
| `luci-theme-vitosamin-vtm` | 1.1.32 | Новая тема Vitosamin VTM (требует Keenetic; старый Keenetic остаётся) |
| `luci-app-temp-status` | 0.8.1-r3 | Компактный виджет температуры в Overview, RU/EN |
| `luci-app-singbox-manager` | 1.1.11 | Страница Singbox VTM в LuCI |
| `luci-app-adguardhomeVTM` | 1.0.0-r6 | Управление AdGuardHome в LuCI + вкладки и графики |
| `luci-app-br4fan` | 1.0.4 | Fan Control **только для Banana Pi BPI-R4** |

## Установка

Все пакеты, кроме Fan Control, одной командой:

```sh
curl -fsSL https://raw.githubusercontent.com/vitosamin/openwrt-packages/main/install.sh | sh
```

Скрипт скачивает APK из последнего релиза, проверяет SHA256 и ставит тему,
температурный виджет, Singbox VTM и AdGuardHome VTM. **Fan Control он не ставит** — он только для
BPI-R4, если нужен:

```sh
wget -O /tmp/luci-app-br4fan.apk https://github.com/vitosamin/openwrt-packages/releases/latest/download/luci-app-br4fan-1.0.2-r1.apk
apk add --allow-untrusted /tmp/luci-app-br4fan.apk
```

Вручную (пример для темы):

```sh
wget -O /tmp/luci-theme-keenetic.apk https://github.com/vitosamin/openwrt-packages/releases/latest/download/luci-theme-keenetic-1.1.8-r1.apk
apk add --allow-untrusted /tmp/luci-theme-keenetic.apk
```

## После установки

- Тема: **System → System → Language and Style → Design**, выбрать Keenetic, Classic или Vitosamin VTM.
- Singbox VTM: **Services → Singbox VTM**.
- AdGuardHome VTM: **Services → AdGuardHome VTM**; при первом входе указать URL
  (`http://127.0.0.1:3000`), логин и пароль администратора AdGuardHome.
- Температура: появится автоматически в **Overview**.
- Fan Control: **Fan Control** в LuCI; только BPI-R4.

Тема выбирается и из консоли:

```sh
uci set luci.themes.Keenetic='/luci-static/footstrap'
uci set luci.themes.Classic='/luci-static/classic'
uci set luci.themes.VitosaminVTM='/luci-static/vtm'
uci set luci.main.mediaurlbase='/luci-static/footstrap'
uci commit luci
```

## Обновление пакетов

## Автообновление темы и LuCI-пакетов

С версии темы **1.1.26** в ней работает сервис `vtm-update`: раз в 6 часов он
проверяет последний релиз `openwrt-packages`, сравнивает версии через `apk` и
ставит только более новые APK установленных пакетов: темы Vitosamin VTM,
AdGuardHome VTM, temp-status и Fan Control. SHA256 проверяется по `SHA256SUMS`
релиза. Тема Keenetic и `singbox-manager` не обновляются этим сервисом:
Keenetic остаётся отдельной темой, панель обновляется своей кнопкой.

Первый раз автообновление нужно получить установкой темы 1.1.26+ (APK или
`install.sh`), далее обновления идут сами. Управление:

```sh
uci set vtm_update.settings.enabled='0'   # выключить
uci commit vtm_update
/etc/init.d/vtm-update restart
```

Интервал по умолчанию — 21600 секунд (6 часов); изменить:
`uci set vtm_update.settings.interval='43200'`.


- **Из LuCI:** **Services → Singbox VTM → VTM packages → Install all**. Кнопка
  берёт последний релиз и ставит тему, температуру и LuCI-страницу Singbox VTM;
  Fan Control не трогает.
- **Скриптом:** повторно выполнить `install.sh` — он поставит свежие APK.
- **Вручную:** скачать APK из последнего релиза и выполнить
  `apk add --allow-untrusted`.

`apk upgrade` эти пакеты сам не обновит: своего подписанного APK-фида у
репозитория пока нет. Автообновление самой веб-панели (:9091) обновляет
менеджер и на OpenWrt 25.12.6 ставит свежий `luci-app-singbox-manager`, но
тему и виджет температуры отдельно не обновляет.

## Требования

- OpenWrt 25.12.x, пакетный менеджер `apk`.
- `luci-app-singbox-manager` требует `sing-box`, `jq`, `curl` и установленный
  `singbox-manager`; при наличии панели страница показывает статус и управление.
- `luci-app-temp-status` — форк upstream-пакета с нашим виджетом; заменяет
  upstream 0.8.1-r1, i18n-пакет остаётся отдельным.
- `luci-app-br4fan` рассчитан только на Banana Pi BPI-R4.

## Безопасность

APK проверяются по `SHA256SUMS` из релиза. Пакеты ставятся с
`--allow-untrusted`, потому что это локальные сборки без подписи ленты.
Скрипт не меняет SSH/firewall/DNS и не перезагружает роутер.

Разработчик: **vitosamintm** · English: [README.en.md](README.en.md)
