# @j-admin/contracts

## 作用

集中维护跨应用共享的类型定义，避免 Host 与子应用各自维护协议。

## 当前内容

- `AppManifest`
- `MenuNode`
- `RouteMeta`
- `ThemeName`
- `themeNames`
- `LocaleModule`
- `ShellBridge`
- `PluginManifest`

## 关键文件

- `src/index.ts`
  - 所有共享类型与默认占位数据

## 维护说明

- `ThemeName` 和 `themeNames` 会继续从 `@j-admin/contracts` 暴露给外部使用。
- `@j-admin/theme` 会消费这组主题标识来组织主题实现。
- 后续新增主题时，需要同步补齐 `contracts` 中的主题标识，以及 `@j-admin/theme` 下对应的主题文件与导出。
