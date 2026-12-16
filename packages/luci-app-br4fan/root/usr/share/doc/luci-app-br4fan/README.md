# luci-app-br4fan

Автор: **vitosamintm**

Пакет управления вентилятором **Banana Pi BPI-R4** по температуре CPU для **OpenWrt 25.12.x (APK)**.

## Что внутри

- `br4-fan-control` — демон, который управляет `pwm1` устройства `pwmfan`;
- `br4-fan-status` и `br4-fan-api` — статус и проверяемая запись настроек;
- `/etc/init.d/br4-fan`, `/etc/config/br4fan`;
- LuCI: **System → Fan Control**;
- ACL для страницы и API.

Пакет переводит thermal policy в `user_space` и ведёт вентилятор по своей кривой.
CPU-троттлинг при этом остаётся штатным.

Значения по умолчанию: минимум **50 PWM** ниже 40 °C, линейно 50→255 от 40 до 75 °C,
полные обороты при 85 °C или ошибке датчика, гистерезис 2 °C, опрос 5 с.
Тахометра на плате нет, поэтому RPM не показывается.

## Требования

- Banana Pi BPI-R4 (не другой роутер);
- OpenWrt **25.12.6** с пакетным менеджером **apk** и LuCI;
- ядро 6.12.x;
- пакеты `luci-base` и `kmod-hwmon-pwmfan` (пакет подключит зависимости сам, если они есть в feed);
- SSH/консоль root.

Пакет не заменяет прошивку и не содержит AdGuardHome, sing-box, mwan3, bonding.
Если нужен весь наш набор — это отдельный кастомный образ, а не этот APK.

## Установка

1. Скопировать APK на роутер:

```sh
scp luci-app-br4fan-1.0.1-r1.apk root@192.168.1.1:/tmp/
```

2. Подключиться и установить:

```sh
ssh root@192.168.1.1
apk update
apk add --allow-untrusted /tmp/luci-app-br4fan-1.0.1-r1.apk
```

Если используется не стандартный адрес, замените `192.168.1.1`.

Пакет не подписан, поэтому нужен `--allow-untrusted`.
Зависимости `luci-base` и `kmod-hwmon-pwmfan` должны разрешиться из feed;
если `kmod-hwmon-pwmfan` отсутствует:

```sh
apk add kmod-hwmon-pwmfan
apk add --allow-untrusted /tmp/luci-app-br4fan-1.0.1-r1.apk
```

3. Включить и запустить сервис:

```sh
/etc/init.d/br4-fan enable
/etc/init.d/br4-fan start
```

Пакет уже добавляет симлинк `/etc/rc.d/S95br4-fan`; команда `enable` безопасна и повторяет это.

4. Открыть LuCI: **System → Fan Control**.
Страница сама следует языку LuCI: English по умолчанию, русский при выбранном русском.
Перед использованием задайте root-пароль в **System → Administration**.

## Проверка

```sh
br4-fan-status
logread -e br4-fan
cat /sys/class/thermal/thermal_zone0/policy
cat /sys/class/hwmon/hwmon*/name
cat /sys/class/hwmon/hwmon*/pwm1
```

Ожидается:

- сервис `br4-fan` запущен;
- в `/sys/class/hwmon/*/name` есть `pwmfan`;
- policy — `user_space`;
- при температуре ниже 40 °C PWM должен быть 50 (или заданный минимум), а не 0.

## Настройки

`/etc/config/br4fan`:

- `low_temp` — температура старта, по умолчанию 40 °C;
- `max_temp` — температура 100% PWM, 75 °C;
- `low_pwm` — минимальный PWM, 50;
- `max_pwm` — максимальный PWM, 255;
- `panic_temp` — аварийный порог, 85 °C;
- `hysteresis` — гистерезис, 2 °C;
- `poll` — период опроса, 5 с.

После изменения через LuCI сервис перезапускается автоматически.
Вручную:

```sh
/etc/init.d/br4-fan restart
```

Минимум 50 PWM выбран потому, что с 0 вентилятор BPI-R4 может не стартовать.

## Удаление

```sh
/etc/init.d/br4-fan stop
/etc/init.d/br4-fan disable
apk del luci-app-br4fan
```

После удаления можно вернуть штатное управление вентилятором:

```sh
echo step_wise > /sys/class/thermal/thermal_zone0/policy
```

Файл `/etc/config/br4fan` при необходимости удалите вручную.

## Если не работает

- Страница показывает `TypeError: t is not a function` — это ошибка версии 1.0.0; установите 1.0.1 и обновите страницу через `Ctrl+F5`.

- `br4-fan-status` пуст или сервис не запущен — `logread -e br4-fan`, затем `/etc/init.d/br4-fan restart`.
- Нет `pwmfan` в `/sys/class/hwmon` — плата/драйвер не поддерживаются этим пакетом; проверьте `kmod-hwmon-pwmfan` и `dmesg`.
- Вентилятор не крутится при 0 PWM — это ожидаемо; установите минимум 50 (по умолчанию уже 50).
- RPM не показываются — на плате нет тахометра.
- APK не ставится из-за подписи — используйте `--allow-untrusted`; источник пакета должен быть доверенным.
- Страница LuCI не обновилась — жёсткое обновление браузера (`Ctrl+F5`) и проверка, что LuCI перезапущен.

## Безопасность

Пакет не подписан. Проверяйте SHA-256 перед установкой и ставьте только из доверенного источника.
Перед использованием обязательно задайте root-пароль на роутере.
