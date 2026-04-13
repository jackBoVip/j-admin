# Backend Apps

`apps/backend` 现在承载 `j-admin` V1 后端骨架，采用独立 Maven 多模块结构，不纳入当前前端 `pnpm workspace`。

## 模块

- `gateway-api`
  - 统一入口、路由转发、Redis 限流、JWT 撤销态检查
- `auth-center`
  - 登录、刷新、登出、验证码、找回密码、当前用户
- `iam-center`
  - 服务端菜单树、当前权限集、当前用户缓存失效
- `system-center`
  - 字典、登录日志、操作日志、审计日志示例
- `common/common-web`
  - `ApiResponse`、异常处理、`TraceId`
- `common/common-cache`
  - Redis `Cache-Aside`、互斥重建、逻辑过期、缓存失效广播
- `common/common-security`
  - JWT 共享配置、公共 claim、当前用户提取
- `common/common-mybatis`
  - 多租户与数据权限约定占位

## 版本基线

- Build JDK `26`
- Target release `25`
- Spring Boot `4.0.0`
- Spring Security `7.0.x`
- Spring Cloud `2025.1.0`
- Spring Cloud Alibaba `2025.1.0.0`
- Keycloak `26.5.7`

## 默认端口

- `gateway-api`: `18080`
- `auth-center`: `18081`
- `iam-center`: `18082`
- `system-center`: `18083`

## 本地依赖

本地开发依赖已经放在 [docker-compose.local.yml](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/deploy/docker-compose.local.yml)：

- Redis `7.2`
- Nacos `3.2.0`
- Keycloak `26.5.7`

Nacos `3.2.x` 额外要求认证相关环境变量。当前本地 compose 已注入：

- `NACOS_AUTH_TOKEN`
- `NACOS_AUTH_IDENTITY_KEY`
- `NACOS_AUTH_IDENTITY_VALUE`

后端服务侧显式支持以下 Nacos 连接参数：

- `NACOS_SERVER_ADDR`
- `NACOS_NAMESPACE`
- `NACOS_USERNAME`
- `NACOS_PASSWORD`

后端服务侧显式支持以下数据库与缓存参数：

- `MYSQL_HOST`
- `MYSQL_PORT`
- `MYSQL_DATABASE`
- `MYSQL_USERNAME`
- `MYSQL_PASSWORD`
- `SQL_INIT_MODE`
- `REDIS_HOST`
- `REDIS_PORT`
- `REDIS_PASSWORD`
- `JADMIN_JWT_SECRET`
- `JADMIN_API_DOCS_ENABLED`
- `JADMIN_SWAGGER_UI_ENABLED`

当前远端联调环境的 Nacos 暴露为：

- API / Config / Discovery: `http://10.211.55.4:30848/nacos/`
- Console UI: `http://10.211.55.4:30080/`

## 常用命令

先启动依赖：

```bash
cd apps/backend
docker compose -f deploy/docker-compose.local.yml up -d
```

再编译或运行单服务：

```bash
cd apps/backend
mvn -Dmaven.repo.local="$(pwd)/.mvn/repository" -DskipTests compile
mvn -Dmaven.repo.local="$(pwd)/.mvn/repository" -pl auth-center -am spring-boot:run
mvn -Dmaven.repo.local="$(pwd)/.mvn/repository" -pl iam-center -am spring-boot:run
mvn -Dmaven.repo.local="$(pwd)/.mvn/repository" -pl system-center -am spring-boot:run
mvn -Dmaven.repo.local="$(pwd)/.mvn/repository" -pl gateway-api -am spring-boot:run
jdeps --multi-release 25 auth-center/target/*.jar
```

## 一键联调

推荐先复制一份本地环境变量模板：

```bash
cd apps/backend
cp .env.local.example .env.local
```

至少要填：

- `NACOS_PASSWORD`
- `MYSQL_USERNAME`
- `MYSQL_PASSWORD`
- `JADMIN_JWT_SECRET`（至少 32 位，且不能使用示例弱密钥）

常用可选项：

- `HOST_ENABLED=1`
- `BUILD_BACKEND=0`
- `REDIS_PASSWORD`
- `JADMIN_CORS_ALLOWED_ORIGIN_PATTERNS`
- `HOST_API_BASE_URL`

仓库根目录也提供了一级快捷入口：

```bash
pnpm dev:backend
pnpm dev:backend:host
pnpm stop:backend
```

启动本地联调栈：

```bash
cd apps/backend
./scripts/start-local-stack.sh
```

如果需要同时拉起 Host：

```bash
cd apps/backend
HOST_ENABLED=1 ./scripts/start-local-stack.sh
```

停止脚本启动的所有进程：

```bash
cd apps/backend
./scripts/stop-local-stack.sh
```

脚本行为：

- 默认连接远端 `Nacos 3.2`：`10.211.55.4:30848`
- 默认连接远端 `MySQL 8.4`：`10.211.55.3:3306/j_admin`
- 默认连接远端 `Redis 8.6`：`10.211.55.3:6379`
- 当 `REDIS_HOST` 为 `127.0.0.1` 或 `localhost` 时，脚本才会在本机启动 `Redis`
- 默认把 `localhost`、`127.0.0.1` 和检测到的本机 IPv4 地址都加入 CORS 白名单
- Host 默认不注入 `VITE_API_BASE_URL`，本地开发直接走 `7100` 的 Vite 代理转发到 `18080`
- 日志统一落到 `apps/backend/.run/logs`
- 默认 Demo 账号：`demo-admin / Admin@12345`

如需显式声明 Maven toolchain，可把 [toolchains.xml.example](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/.mvn/toolchains.xml.example)
复制到 `~/.m2/toolchains.xml`，并把 `jdkHome` 改成你本机的 JDK `26` 和 JDK `25` 路径。

## MySQL 初始化

三组业务 SQL 固定放在各服务自己的资源目录：

- [database bootstrap](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/deploy/mysql/000_database.sql)
- [auth-center schema](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/auth-center/src/main/resources/db/mysql/001_schema.sql)
- [auth-center seed](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/auth-center/src/main/resources/db/mysql/002_seed.sql)
- [iam-center schema](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/iam-center/src/main/resources/db/mysql/001_schema.sql)
- [iam-center seed](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/iam-center/src/main/resources/db/mysql/002_seed.sql)
- [system-center schema](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/system-center/src/main/resources/db/mysql/001_schema.sql)
- [system-center seed](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/system-center/src/main/resources/db/mysql/002_seed.sql)

默认 `application.yml` 与 Nacos 模板都会读取这些 SQL，并在 `SQL_INIT_MODE=always` 时执行。手工初始化建议顺序：

```bash
mysql -h 10.211.55.3 -P 3306 -u <user> -p -e 'CREATE DATABASE IF NOT EXISTS j_admin CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;'
mysql -h 10.211.55.3 -P 3306 -u <user> -p j_admin < auth-center/src/main/resources/db/mysql/001_schema.sql
mysql -h 10.211.55.3 -P 3306 -u <user> -p j_admin < auth-center/src/main/resources/db/mysql/002_seed.sql
mysql -h 10.211.55.3 -P 3306 -u <user> -p j_admin < iam-center/src/main/resources/db/mysql/001_schema.sql
mysql -h 10.211.55.3 -P 3306 -u <user> -p j_admin < iam-center/src/main/resources/db/mysql/002_seed.sql
mysql -h 10.211.55.3 -P 3306 -u <user> -p j_admin < system-center/src/main/resources/db/mysql/001_schema.sql
mysql -h 10.211.55.3 -P 3306 -u <user> -p j_admin < system-center/src/main/resources/db/mysql/002_seed.sql
```

## Nacos 与 Helm

已补充 Nacos 模板目录：

- [auth-center nacos](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/deploy/nacos/auth-center.yml)
- [iam-center nacos](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/deploy/nacos/iam-center.yml)
- [system-center nacos](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/deploy/nacos/system-center.yml)
- [gateway-api nacos](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/deploy/nacos/gateway-api.yml)

已补充 Helm Chart：

- [Chart.yaml](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/deploy/helm/j-admin-backend/Chart.yaml)
- [values.yaml](/Users/zhouhongbo/Documents/workspace/j-admin/apps/backend/deploy/helm/j-admin-backend/values.yaml)

基础命令：

```bash
helm lint apps/backend/deploy/helm/j-admin-backend
helm template j-admin apps/backend/deploy/helm/j-admin-backend
```

## JWT 与 API 文档

- 所有环境都必须显式提供 `JADMIN_JWT_SECRET`，不再存在默认开发密钥。
- 建议把 JWT 密钥放在 Nacos 或 Kubernetes Secret 中下发，不要把明文写进 `application.yml`。
- 本地默认开启 OpenAPI spec 和 gateway Swagger UI：
  - `auth-center`: `/v3/api-docs`
  - `iam-center`: `/v3/api-docs`
  - `system-center`: `/v3/api-docs`
  - `gateway-api`: `/swagger-ui.html`
- Nacos 与 Helm 模板默认把 `JADMIN_API_DOCS_ENABLED` 和 `JADMIN_SWAGGER_UI_ENABLED` 关闭，生产如需开启请显式配置。

## 当前实现说明

- Redis 已接入验证码、找回密码、登录失败计数、刷新 token、菜单缓存、权限缓存、字典缓存。
- MySQL 已接入认证用户、角色/权限映射、菜单、字典和三类系统日志。
- 缓存策略默认是 `Cache-Aside`，并对热点读模型启用逻辑过期和互斥重建。
- Servlet 同步链路的 `TraceId` 已迁移到 `ScopedValue`；WebFlux 网关链路继续使用 Reactor 模型。
- `auth-center` 已拆为 `application / domain / infrastructure / interfaces`，DTO、状态和 Redis/JWT 适配不再堆在单个 service 文件里。
- 认证链路当前使用 MySQL 身份源 + Redis 短时状态模拟 `auth-center -> Keycloak` 包装层，接口形状已经固定为后续替换真实 Keycloak 适配器。
