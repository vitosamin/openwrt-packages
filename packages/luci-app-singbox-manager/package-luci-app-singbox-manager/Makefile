include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-singbox-manager
PKG_VERSION:=1.1.6
PKG_RELEASE:=1
PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=vitosamintm

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-singbox-manager
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=Singbox VTM status by vitosamintm (OpenWrt 25.12.6)
  DEPENDS:=+luci-base +sing-box +curl +jq
  PKGARCH:=all
endef

define Package/luci-app-singbox-manager/description
  LuCI page for the sing-box manager: service and panel state, versions,
  server list with latency, active outbound, connections, traffic and
  restart controls. Built exclusively for
  OpenWrt 25.12.6. Developer: vitosamintm.
endef

define Build/Compile
endef

define Package/luci-app-singbox-manager/install
	$(CP) ./root/* $(1)/
endef

$(eval $(call BuildPackage,luci-app-singbox-manager))
