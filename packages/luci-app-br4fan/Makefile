include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-br4fan
PKG_VERSION:=1.0.2
PKG_RELEASE:=1
PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=vitosamintm

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-br4fan
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=System
  TITLE:=Banana Pi BPI-R4 fan control by vitosamintm
  DEPENDS:=+luci-base
  PKGARCH:=all
endef

define Package/luci-app-br4fan/description
  Temperature-controlled fan daemon and LuCI page for Banana Pi BPI-R4.
  Developer: vitosamintm.
endef

define Build/Compile
endef

define Package/luci-app-br4fan/install
	$(CP) ./root/* $(1)/
endef

$(eval $(call BuildPackage,luci-app-br4fan))
