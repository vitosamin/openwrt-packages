include $(TOPDIR)/rules.mk

PKG_NAME:=luci-theme-vitosamin-vtm
PKG_VERSION:=1.1.26
PKG_RELEASE:=1
PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=vitosamintm

include $(INCLUDE_DIR)/package.mk

define Package/luci-theme-vitosamin-vtm
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=Themes
  TITLE:=Vitosamin VTM theme by vitosamintm
  DEPENDS:=+luci-base +luci-theme-keenetic +jq +curl
  PKGARCH:=all
endef

define Package/luci-theme-vitosamin-vtm/description
  Vitosamin VTM theme for LuCI by vitosamintm: the Keenetic-style layout,
  the VTM Graphite/Teal Night palette, an operator dashboard and VTM service
  status pages. The original Keenetic theme stays installed and selectable.
endef

define Build/Compile
endef

define Package/luci-theme-vitosamin-vtm/install
	$(CP) ./root/* $(1)/
endef

define Package/luci-theme-vitosamin-vtm/postinst
#!/bin/sh
rm -f /tmp/luci-indexcache* /tmp/luci-modulecache/* 2>/dev/null || true
mkdir -p /var/lib/vtm
rm -f /www/luci-static/vtm/status.json
ln -s /var/lib/vtm/status.json /www/luci-static/vtm/status.json
[ -x /etc/init.d/rpcd ] && /etc/init.d/rpcd restart >/dev/null 2>&1 || true
[ -x /etc/init.d/uhttpd ] && /etc/init.d/uhttpd restart >/dev/null 2>&1 || true
[ -x /etc/init.d/vtm-traffic ] && { /etc/init.d/vtm-traffic enable >/dev/null 2>&1 || true; /etc/init.d/vtm-traffic restart >/dev/null 2>&1 || true; }
[ -x /etc/init.d/vtm-update ] && { /etc/init.d/vtm-update enable >/dev/null 2>&1 || true; /etc/init.d/vtm-update running >/dev/null 2>&1 || /etc/init.d/vtm-update start >/dev/null 2>&1 || true; }
exit 0
endef

$(eval $(call BuildPackage,luci-theme-vitosamin-vtm))
