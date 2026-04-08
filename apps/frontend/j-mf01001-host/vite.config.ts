/**
 * Vite 开发/构建配置（`j-mf01001-host`）。
 *
 * 主要用于：
 * - 配置开发服务器端口
 * - 开启 `src` 别名
 * - 将 `/auth`、`/iam`、`/system` 的请求代理到本地后端服务
 */
import { createFrontendViteConfig } from '@j-admin/internal-vite-config';

/** `vite.config.ts` 默认导出。 */
export default createFrontendViteConfig({
  importMetaUrl: import.meta.url,
  port: 7100,
  useSrcAlias: true,
  config: {
    server: {
      proxy: {
        '/auth': 'http://127.0.0.1:18080',
        '/iam': 'http://127.0.0.1:18080',
        '/system': 'http://127.0.0.1:18080',
      },
    },
  },
});
