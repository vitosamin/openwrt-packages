# luci-theme-vitosamin-vtm

Developer: **vitosamintm**

Separate LuCI theme **Vitosamin VTM**. It keeps the existing Keenetic theme
installed and selectable, and reuses its shared `fs-*` modules and appearance
settings. This package adds the `vtm` media/template namespace and registers
`VitosaminVTM` in `luci.themes`.

- Keenetic theme package is not modified.
- New theme is selected explicitly in **System → Design**.
- The `footstrap` config and shared modules remain the source of appearance
  defaults until the VTM-specific dashboard is added.
