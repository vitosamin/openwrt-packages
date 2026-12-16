# OpenWrt packages by VTM

Packages for **OpenWrt 25.12.6** (Banana Pi BPI-R4), `apk` package manager.
Developer: **vitosamintm**.

| Package | Version | Purpose |
|---|---|---|
| `luci-theme-keenetic` | 1.1.12 | Keenetic sidebar + Classic top menu themes |
| `luci-app-temp-status` | 0.8.1-r3 | Compact Overview temperature widget, RU/EN |
| `luci-app-singbox-manager` | 1.1.9 | Singbox VTM LuCI status page |
| `luci-app-adguardhomeVTM` | 1.0.0-r3 | AdGuardHome control page + RPCD API |
| `luci-app-br4fan` | 1.0.2 | Fan Control, **Banana Pi BPI-R4 only** |

## Install

Everything except Fan Control with one command:

```sh
curl -fsSL https://raw.githubusercontent.com/vitosamin/openwrt-packages/main/install.sh | sh
```

The script downloads APKs from the latest release, verifies SHA256, and installs
the theme, temperature widget, Singbox VTM and AdGuardHome VTM. It deliberately does **not**
install Fan Control. For BPI-R4:

```sh
wget -O /tmp/luci-app-br4fan.apk https://github.com/vitosamin/openwrt-packages/releases/latest/download/luci-app-br4fan-1.0.2-r1.apk
apk add --allow-untrusted /tmp/luci-app-br4fan.apk
```

Manual example:

```sh
wget -O /tmp/luci-theme-keenetic.apk https://github.com/vitosamin/openwrt-packages/releases/latest/download/luci-theme-keenetic-1.1.8-r1.apk
apk add --allow-untrusted /tmp/luci-theme-keenetic.apk
```

## After install

- Theme: **System → System → Language and Style → Design**.
- Singbox VTM: **Services → Singbox VTM**.
- AdGuardHome VTM: **Services → AdGuardHome VTM**; enter the URL
  (`http://127.0.0.1:3000`), username and AdGuardHome admin password on first use.
- Temperature appears on **Overview**.
- Fan Control is under **Fan Control** in LuCI (BPI-R4 only).

## Updating packages

- **From LuCI:** **Services → Singbox VTM → VTM packages → Install all**. It takes
  the latest release and updates the theme, temperature widget and Singbox VTM
  LuCI page. Fan Control is not touched.
- **Script:** run `install.sh` again to install the latest APKs.
- **Manual:** download an APK from the latest release and run
  `apk add --allow-untrusted`.

`apk upgrade` will not update these packages yet: there is no signed APK feed.
The web panel self-update (:9091) updates the panel and, on OpenWrt 25.12.6,
installs the current `luci-app-singbox-manager`; it does not update the theme or
temperature widget by itself.

## Requirements

- OpenWrt 25.12.x with `apk`.
- `luci-app-singbox-manager` needs `sing-box`, `jq`, `curl` and the
  `singbox-manager` binary.
- `luci-app-temp-status` is a fork of the upstream package with our widget and
  replaces 0.8.1-r1; the separate i18n package stays installed.
- `luci-app-br4fan` is BPI-R4 only.

APKs are verified against `SHA256SUMS` from the release. Packages are local
builds without an index signature, so `--allow-untrusted` is required. The
script does not touch SSH/firewall/DNS and does not reboot.

Developer: **vitosamintm** · Русский: [README.md](README.md)
