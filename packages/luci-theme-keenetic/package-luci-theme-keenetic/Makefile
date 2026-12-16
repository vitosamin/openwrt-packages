include $(TOPDIR)/rules.mk

PKG_NAME:=luci-theme-keenetic
PKG_VERSION:=1.1.12
PKG_RELEASE:=1
PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=vitosamintm

include $(INCLUDE_DIR)/package.mk

define Package/luci-theme-keenetic
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=Themes
  TITLE:=Keenetic-style LuCI theme by vitosamintm
  DEPENDS:=+luci-base
  PKGARCH:=all
endef

define Package/luci-theme-keenetic/description
  Keenetic-style LuCI theme by vitosamintm based on Footstrap, with Sidebar/Classic layouts,
  the OpenWrt Bootstrap palette by default and RU/EN support.
endef

define Build/Compile
endef

define Package/luci-theme-keenetic/install
	$(CP) ./root/* $(1)/
endef

define Package/luci-theme-keenetic/conffiles
/etc/config/footstrap
endef

$(eval $(call BuildPackage,luci-theme-keenetic))
