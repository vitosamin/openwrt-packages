include $(TOPDIR)/rules.mk

PKG_NAME:=luci-app-adguardhomeVTM
PKG_VERSION:=1.0.0
PKG_RELEASE:=2
PKGARCH:=all
PKG_LICENSE:=MIT
PKG_MAINTAINER:=vitosamintm

include $(INCLUDE_DIR)/package.mk

define Package/luci-app-adguardhomeVTM
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=AdGuardHome VTM control page
  DEPENDS:=+luci-base +curl +jq +adguardhome
  PKGARCH:=all
endef

define Package/luci-app-adguardhomeVTM/description
  AdGuardHome VTM: status, protection, filters, user rules, query log,
  clients and DNS rewrites in LuCI, with an RPCD API for the Android client.
  Developer: vitosamintm.
endef

define Build/Compile
endef

define Package/luci-app-adguardhomeVTM/install
	$(INSTALL_DIR) $(1)/usr/libexec/rpcd
	$(INSTALL_BIN) ./root/usr/libexec/rpcd/adguardhome_vtm $(1)/usr/libexec/rpcd/adguardhome_vtm
	$(INSTALL_DIR) $(1)/usr/share/rpcd/acl.d
	$(INSTALL_DATA) ./root/usr/share/rpcd/acl.d/luci-app-adguardhomeVTM.json $(1)/usr/share/rpcd/acl.d/luci-app-adguardhomeVTM.json
	$(INSTALL_DIR) $(1)/usr/share/luci/menu.d
	$(INSTALL_DATA) ./root/usr/share/luci/menu.d/luci-app-adguardhomeVTM.json $(1)/usr/share/luci/menu.d/luci-app-adguardhomeVTM.json
	$(INSTALL_DIR) $(1)/www/luci-static/resources/view
	$(INSTALL_DATA) ./root/www/luci-static/resources/view/adguardhome-vtm.js $(1)/www/luci-static/resources/view/adguardhome-vtm.js
	$(INSTALL_DIR) $(1)/etc/config
	$(INSTALL_CONF) ./root/etc/config/adguardhome_vtm $(1)/etc/config/adguardhome_vtm
endef

$(eval $(call BuildPackage,luci-app-adguardhomeVTM))
