import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { mergeConfig, type Plugin, type UserConfig } from 'vite';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
} as const;

const esmCdnBase = 'https://esm.sh';

type RolldownExternal = NonNullable<
  NonNullable<NonNullable<UserConfig['build']>['rolldownOptions']>['external']
>;

function createSrcAlias(importMetaUrl: string) {
  return fileURLToPath(new URL('./src', importMetaUrl));
}

function esmUrl(path: string) {
  return `${esmCdnBase}/${path}`;
}

function matchesExternalId(
  external: RolldownExternal,
  id: string,
  importer?: string,
  isResolved = false,
): boolean {
  if (typeof external === 'function') {
    return Boolean(external(id, importer, isResolved));
  }

  if (typeof external === 'string') {
    return external === id;
  }

  if (external instanceof RegExp) {
    return external.test(id);
  }

  if (Array.isArray(external)) {
    return external.some((entry) =>
      matchesExternalId(entry as RolldownExternal, id, importer, isResolved),
    );
  }

  return false;
}

function mergeCdnExternals(
  cdnExternals: Set<string>,
  external?: RolldownExternal,
) {
  return (id: string, importer?: string, isResolved = false): boolean =>
    cdnExternals.has(id) ||
    (external ? matchesExternalId(external, id, importer, isResolved) : false);
}

export const frontendEsmCdnImports = {
  react: esmUrl('react@19.2.4'),
  'react/jsx-runtime': esmUrl('react@19.2.4/jsx-runtime'),
  'react/jsx-dev-runtime': esmUrl('react@19.2.4/jsx-dev-runtime'),
  'react-dom': esmUrl('react-dom@19.2.4?external=react'),
  'react-dom/client': esmUrl('react-dom@19.2.4/client?external=react'),
  'react-router-dom': esmUrl(
    'react-router-dom@7.14.0?external=react,react-dom',
  ),
  i18next: esmUrl('i18next@26.0.3'),
  'react-i18next': esmUrl('react-i18next@17.0.2?external=react,i18next'),
  antd: esmUrl('antd@6.3.5?external=react,react-dom'),
  'antd/es/config-provider': esmUrl(
    'antd@6.3.5/es/config-provider?external=react,react-dom',
  ),
  '@ant-design/icons': esmUrl('@ant-design/icons@6.1.1?external=react'),
  '@micro-zoe/micro-app': esmUrl('@micro-zoe/micro-app@1.0.0-rc.29'),
  zustand: esmUrl('zustand@5.0.12?external=react'),
} as const;

export const frontendEsmCdnExternals = new Set(
  Object.keys(frontendEsmCdnImports),
);

export function resolveFrontendManualChunk(id: string) {
  if (!id.includes('/node_modules/')) {
    return undefined;
  }

  if (
    id.includes('/react/') ||
    id.includes('/react-dom/') ||
    id.includes('/scheduler/') ||
    id.includes('/use-sync-external-store/') ||
    id.includes('/zustand/')
  ) {
    return 'vendor-react';
  }

  if (
    id.includes('/react-router/') ||
    id.includes('/react-router-dom/') ||
    id.includes('/@remix-run/router/')
  ) {
    return 'vendor-router';
  }

  if (id.includes('/i18next/') || id.includes('/react-i18next/')) {
    return 'vendor-i18n';
  }

  if (id.includes('/@micro-zoe/micro-app/')) {
    return 'vendor-micro-app';
  }

  return 'vendor';
}

export function createProductionImportMapPlugin(
  imports: Record<string, string>,
): Plugin {
  return {
    name: 'production-import-map',
    apply: 'build',
    transformIndexHtml() {
      return [
        {
          tag: 'script',
          attrs: { type: 'importmap' },
          children: JSON.stringify({ imports }, null, 2),
          injectTo: 'head-prepend',
        },
      ];
    },
  };
}

interface FrontendViteConfigOptions {
  importMetaUrl: string;
  port: number;
  enableCors?: boolean;
  useSrcAlias?: boolean;
  cdnImports?: Record<string, string>;
  extraPlugins?: Plugin[];
  config?: UserConfig;
}

export function createFrontendViteConfig({
  importMetaUrl,
  port,
  enableCors = false,
  useSrcAlias = false,
  cdnImports,
  extraPlugins = [],
  config,
}: FrontendViteConfigOptions) {
  const cdnExternals = cdnImports
    ? new Set(Object.keys(cdnImports))
    : undefined;
  const baseConfig: UserConfig = {
    plugins: [
      react(),
      tailwindcss(),
      ...(cdnImports ? [createProductionImportMapPlugin(cdnImports)] : []),
      ...extraPlugins,
    ],
    build: {
      rolldownOptions: {
        ...(cdnExternals
          ? {
              external(id) {
                return cdnExternals.has(id);
              },
            }
          : {}),
        output: {
          manualChunks: resolveFrontendManualChunk,
        },
      },
    },
    resolve: {
      ...(useSrcAlias
        ? {
            alias: {
              '@': createSrcAlias(importMetaUrl),
            },
          }
        : {}),
      tsconfigPaths: true,
    },
    server: {
      port,
      strictPort: true,
      ...(enableCors
        ? {
            cors: true,
            headers: corsHeaders,
          }
        : {}),
    },
    preview: {
      port,
      strictPort: true,
      ...(enableCors
        ? {
            headers: corsHeaders,
          }
        : {}),
    },
  };

  const mergedConfig = mergeConfig(baseConfig, config ?? {});

  if (!cdnExternals) {
    return mergedConfig;
  }

  return {
    ...mergedConfig,
    build: {
      ...mergedConfig.build,
      rolldownOptions: {
        ...mergedConfig.build?.rolldownOptions,
        external: mergeCdnExternals(
          cdnExternals,
          mergedConfig.build?.rolldownOptions?.external as
            | RolldownExternal
            | undefined,
        ),
      },
    },
  };
}
