# j-admin

`j-admin` 是一个基于 `pnpm workspace + turbo + micro-app` 的微前端后台管理平台骨架。

## 特性

- `apps/frontend/j-mf01001-host + 3` 个编码式占位前端子应用
- `apps/backend` 预留给后端工程，不纳入当前 pnpm workspace
- `micro-app` 主子应用装载、通信与基础路由
- `pnpm catalog` 统一管理依赖版本
- `React 19 + Vite 8 + TypeScript 6 + Ant Design 6 + TailwindCSS 4`
- 主题、国际化、权限、插件能力骨架

## 快速开始

```bash
pnpm install
pnpm dev
```

默认端口：

- `j-mf01001-host`: `7100`
- `j-mf03110-user-center`: `7101`
- `j-mf04110-order-center`: `7102`
- `j-mf01110-system-admin`: `7103`

## 常用命令

```bash
pnpm lint
pnpm typecheck
pnpm build
pnpm check
```

## 工作区概览

目录约定：

- `apps/frontend`
  - 前端应用目录，纳入 `pnpm-workspace.yaml`
- `apps/backend`
  - 后端应用目录，占位保留，当前不纳入 workspace
- `packages`
  - 共享前端基础包

### Apps

| 包名 | 简要说明 | 详细说明 |
| --- | --- | --- |
| `j-mf01001-host` | 宿主应用，负责布局、导航、主题/语言切换和 `micro-app` 子应用装载。 | [apps/frontend/j-mf01001-host/README.md](./apps/frontend/j-mf01001-host/README.md) |
| `j-mf03110-user-center` | 用户中心示例子应用，验证独立运行、嵌入运行和向宿主回传消息。 | [apps/frontend/j-mf03110-user-center/README.md](./apps/frontend/j-mf03110-user-center/README.md) |
| `j-mf04110-order-center` | 订单中心示例子应用，验证子应用内部路由和订单状态展示。 | [apps/frontend/j-mf04110-order-center/README.md](./apps/frontend/j-mf04110-order-center/README.md) |
| `j-mf01110-system-admin` | 系统管理示例子应用，承载平台设置、插件扩展点和系统事件示例。 | [apps/frontend/j-mf01110-system-admin/README.md](./apps/frontend/j-mf01110-system-admin/README.md) |

### Packages

| 包名 | 简要说明 | 详细说明 |
| --- | --- | --- |
| `@j-admin/contracts` | 跨应用共享类型定义，包括应用清单、菜单、主题、语言和桥接接口。 | [packages/contracts/README.md](./packages/contracts/README.md) |
| `@j-admin/micro-core` | `micro-app` 启动、容器封装和主子应用通信适配层。 | [packages/micro-core/README.md](./packages/micro-core/README.md) |
| `@j-admin/router` | 本地菜单树、子应用定义和主应用路由辅助方法。 | [packages/router/README.md](./packages/router/README.md) |
| `@j-admin/store` | Host 全局 Zustand store，管理主题、语言、权限、用户占位和多标签页。 | [packages/store/README.md](./packages/store/README.md) |
| `@j-admin/theme` | 主题变量、Ant Design Token 映射和全局样式入口。 | [packages/theme/README.md](./packages/theme/README.md) |
| `@j-admin/i18n` | i18next 初始化、基础语言资源和语言模块注册工具。 | [packages/i18n/README.md](./packages/i18n/README.md) |
| `@j-admin/ui` | 基础展示组件，如品牌区、页面容器和状态标签。 | [packages/ui/README.md](./packages/ui/README.md) |
| `@j-admin/utils` | 通用工具函数，如运行环境判断、断言和标题转换。 | [packages/utils/README.md](./packages/utils/README.md) |

## 应用命名规范

前端应用统一使用：

```txt
j-mf{AABBB}-{role}
```

- `AA`
  - 一级业务域编码
- `BBB`
  - 域内应用编号
- `role`
  - 应用角色，例如 `host`、`user-center`、`order-center`、`system-admin`

当前编码约定：

- `01`
  - 平台与治理
- `03`
  - 用户与组织
- `04`
  - 订单与交易

当前应用分配：

- `j-mf01001-host`
  - 平台宿主
- `j-mf01110-system-admin`
  - 系统管理子应用
- `j-mf03110-user-center`
  - 用户中心子应用
- `j-mf04110-order-center`
  - 订单中心子应用

## 文档

- [PRD](./docs/PRD.md)
- [ARCH](./docs/ARCH.md)
- [TECH SPEC](./docs/TECH-SPEC.md)
