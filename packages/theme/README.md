# @j-admin/theme

## 作用

维护平台主题系统，包括 CSS Variables、Ant Design Token 映射和公共样式。

## 当前能力

- `default / dark / glass / compact / graphite / linen / cypress / ember` 八套主题
- `applyTheme`
- `getAntdTheme`
- `themeDefinitions`

## 关键文件

- `src/index.ts`
  - 主题公共导出
- `src/themes/*.ts`
  - 单主题配置文件，一套主题一个文件
- `src/themes/index.ts`
  - 汇总所有主题定义
- `src/styles.css`
  - 全局公共 CSS Variables 和基础外观
