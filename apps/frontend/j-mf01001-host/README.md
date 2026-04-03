# j-mf01001-host

## 作用

宿主应用，负责：

- 平台布局：`Header / Sidebar / Tabs / Content`
- 主路由与本地菜单
- 主题、语言、权限占位状态
- `micro-app` 子应用注册、装载和通信

## 关键文件

- `src/app.tsx`
  - 主布局、菜单、Tabs、子应用容器
- `src/config/entries.ts`
  - 子应用入口地址配置
- `src/styles.css`
  - Host 视觉样式

## 开发命令

```bash
pnpm --filter j-mf01001-host dev
pnpm --filter j-mf01001-host build
```
