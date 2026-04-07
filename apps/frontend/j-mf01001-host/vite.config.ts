import { createFrontendViteConfig } from '@j-admin/internal-vite-config';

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
