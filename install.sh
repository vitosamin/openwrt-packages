#!/bin/sh
# Install VTM packages for OpenWrt 25.12.x.
# Installs Keenetic and Vitosamin VTM themes, temperature widget, Singbox VTM and AdGuardHome VTM.
# Deliberately does NOT install Fan Control (BPI-R4 only).
set -eu

REPO="vitosamin/openwrt-packages"
BASE="https://github.com/${REPO}/releases/latest/download"
TMP="/tmp/vtm-install.$$"
mkdir -p "$TMP"
trap 'rm -rf "$TMP"' EXIT INT TERM

fetch() { curl -fsSL --retry 2 --connect-timeout 10 -o "$2" "$1"; }
# Fetch checksums and verify every APK before installing.
fetch "${BASE}/SHA256SUMS" "$TMP/SHA256SUMS"

for pkg in luci-theme-keenetic luci-theme-vitosamin-vtm luci-app-temp-status luci-app-singbox-manager luci-app-adguardhomeVTM; do
    # Pick the asset matching the package prefix from SHA256SUMS.
    line=$(grep "  dist/${pkg}-" "$TMP/SHA256SUMS" | tail -1 || true)
    if [ -z "$line" ]; then
        echo "VTM: no asset for ${pkg} in release" >&2
        exit 1
    fi
    file=${line##*dist/}
    hash=${line%% *}
    fetch "${BASE}/${file}" "$TMP/${file}"
    got=$(sha256sum "$TMP/${file}" | awk '{print $1}')
    if [ "$got" != "$hash" ]; then
        echo "VTM: checksum mismatch for ${file}" >&2
        exit 1
    fi
    apk add --allow-untrusted "$TMP/${file}"
done

uci set luci.themes.Keenetic='/luci-static/footstrap' 2>/dev/null || true
uci set luci.themes.Classic='/luci-static/classic' 2>/dev/null || true
uci set luci.themes.VitosaminVTM='/luci-static/vtm' 2>/dev/null || true
uci commit luci 2>/dev/null || true
echo "VTM packages installed. Open System → System → Language and Style → Design."
