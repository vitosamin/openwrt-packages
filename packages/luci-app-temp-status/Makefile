include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-temp-status
PKG_VERSION:=0.8.1
PKG_RELEASE:=3
PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=vitosamintm

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-temp-status
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=VTM temperature widget for Overview (RU/EN)
  DEPENDS:=+luci-base
  PKGARCH:=all
endef

define Package/luci-app-temp-status/description
  Fork of luci-app-temp-status with a compact Overview temperature card.
  Russian/English labels, upstream backend and i18n retained.
  Developer: vitosamintm.
endef

define Build/Compile
endef

define Package/luci-app-temp-status/install
	$(CP) ./root/* $(1)/
endef

$(eval $(call BuildPackage,luci-app-temp-status))
