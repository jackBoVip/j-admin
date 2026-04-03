import {
  createFrontendViteConfig,
  frontendEsmCdnImports,
} from '@j-admin/internal-vite-config';

export default createFrontendViteConfig({
  importMetaUrl: import.meta.url,
  port: 7100,
  useSrcAlias: true,
  cdnImports: frontendEsmCdnImports,
});
