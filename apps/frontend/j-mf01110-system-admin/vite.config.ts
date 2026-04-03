import { createFrontendViteConfig } from '@j-admin/internal-vite-config';

export default createFrontendViteConfig({
  importMetaUrl: import.meta.url,
  port: 7103,
  enableCors: true,
});
