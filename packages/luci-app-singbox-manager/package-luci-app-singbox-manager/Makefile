include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-singbox-manager
PKG_VERSION:=1.1.11
PKG_RELEASE:=1
PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=vitosamintm

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-singbox-manager
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=Singbox VTM status by vitosamintm (OpenWrt 25.12.x)
  DEPENDS:=+luci-base +sing-box +curl +jq
  PKGARCH:=all
endef

define Package/luci-app-singbox-manager/description
  LuCI page for the sing-box manager: service and panel state, versions,
  server list with latency, active outbound, connections, traffic and
  restart controls. Built exclusively for
  OpenWrt 25.12.x. Developer: vitosamintm.
endef

define Build/Compile
endef

# rpcd регистрирует singbox_status только после перезапуска. Без этого
# LuCI-страница после установки/обновления показывает RPCError -32000
# «Object not found». Поэтому перезапускаем rpcd и чистим кэш LuCI прямо
# здесь — это работает и при ручной установке APK, и при самообновлении
# панели, где скрипт обновления написан старой версией бинарника.
define Package/luci-app-singbox-manager/postinst
#!/bin/sh
rm -f /tmp/luci-indexcache* /tmp/luci-modulecache/* 2>/dev/null || true
[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart >/dev/null 2>&1 || true
[ -x /etc/init.d/uhttpd ] && /etc/init.d/uhttpd restart >/dev/null 2>&1 || true
exit 0
endef

define Package/luci-app-singbox-manager/install
	$(CP) ./root/* $(1)/
endef

$(eval $(call BuildPackage,luci-app-singbox-manager))
