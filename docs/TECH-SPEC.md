# TECH SPEC

## 版本基线

- Node `>=22.12.0`
- pnpm `10.33.0`
- React `19.2.4`
- Vite `8.0.3`
- TypeScript `6.0.2`
- micro-app `1.0.0-rc.29`
- Ant Design `6.3.5`
- TailwindCSS `4.2.2`

## 应用编码规范

- 统一格式：`j-mf{AABBB}-{role}`
- `AA`
  - 一级业务域
- `BBB`
  - 域内应用编号
- `role`
  - 角色后缀，表达应用职责

当前域编码：

- `01`
  - 平台与治理
- `03`
  - 用户与组织
- `04`
  - 订单与交易

当前应用编码：

- `j-mf01001-host`
  - 宿主应用
- `j-mf01110-system-admin`
  - 系统管理子应用
- `j-mf03110-user-center`
  - 用户中心子应用
- `j-mf04110-order-center`
  - 订单中心子应用

## 目录约定

- `apps/frontend/*`
  - 前端应用目录，纳入 `pnpm-workspace.yaml`
- `apps/backend/*`
  - 后端工程目录，当前不纳入 pnpm workspace
- `packages/*`
  - 共享前端基础包

## Catalog 规则

- 三方依赖统一定义在 `pnpm-workspace.yaml` 的默认 `catalog`
- workspace 包引用统一使用 `workspace:*`
- 新增依赖必须先加到 `catalog`
- `scripts/validate-catalog.mjs` 会拒绝直接写版本号

## Turbo 任务

- `dev`
  - 并行启动 `j-mf01001-host` 和 3 个子应用
- `lint`
  - 先校验 catalog，再执行 workspace lint
- `typecheck`
  - 覆盖全部 workspace
- `build`
  - 覆盖全部 workspace

## 开发端口

- j-mf01001-host `7100`
- j-mf03110-user-center `7101`
- j-mf04110-order-center `7102`
- j-mf01110-system-admin `7103`
