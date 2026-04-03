# ARCH

## 系统拓扑

- `apps/frontend/j-mf01001-host`
  - Host、菜单、Tabs、主题、语言、主子通信桥接
- `apps/frontend/j-mf03110-user-center`
  - 用户中心占位应用
- `apps/frontend/j-mf04110-order-center`
  - 订单中心占位应用
- `apps/frontend/j-mf01110-system-admin`
  - 系统管理占位应用
- `apps/backend`
  - 预留后端工程目录，不纳入前端 workspace

## 共享包

- `@j-admin/contracts`
  - 跨应用共享类型
- `@j-admin/micro-core`
  - `micro-app` 启动、容器、数据通信封装
- `@j-admin/router`
  - 本地菜单与子应用定义
- `@j-admin/store`
  - host 全局状态
- `@j-admin/theme`
  - CSS Variables 与 Antd Token 映射
- `@j-admin/i18n`
  - i18next 初始化与语言模块注册
- `@j-admin/ui`
  - 基础展示组件

## 通信模型

- host 通过 `<micro-app data={...} baseroute={...} />` 向子应用分发上下文
- 子应用通过 `window.microApp.dispatch()` 回传消息
- 补充事件总线采用 `CustomEvent`

## 路由模型

- host 负责一级路由：`/dashboard`、`/apps/user/*`、`/apps/order/*`、`/apps/system/*`
- 子应用内部使用 `BrowserRouter + basename`
- 独立运行时 `basename=/`
- 嵌入运行时 `basename=window.__MICRO_APP_BASE_ROUTE__`
