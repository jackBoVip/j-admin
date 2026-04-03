import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { mergeConfig, type Plugin, type UserConfig } from 'vite';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
} as const;

function createSrcAlias(importMetaUrl: string) {
  return fileURLToPath(new URL('./src', importMetaUrl));
}

export function resolveFrontendManualChunk(id: string) {
  if (!id.includes('/node_modules/')) {
    return undefined;
  }

  if (id.includes('/antd/')) {
    return 'vendor-antd';
  }

  if (
    id.includes('/@ant-design/icons/') ||
    id.includes('/@ant-design/icons-svg/')
  ) {
    return 'vendor-antd-icons';
  }

  if (
    id.includes('/@ant-design/') ||
    id.includes('/@rc-component/') ||
    id.includes('/rc-')
  ) {
    return 'vendor-antd-core';
  }

  if (id.includes('/dayjs/')) {
    return 'vendor-date';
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

interface FrontendViteConfigOptions {
  importMetaUrl: string;
  port: number;
  enableCors?: boolean;
  useSrcAlias?: boolean;
  extraPlugins?: Plugin[];
  config?: UserConfig;
}

export function createFrontendViteConfig({
  importMetaUrl,
  port,
  enableCors = false,
  useSrcAlias = false,
  extraPlugins = [],
  config,
}: FrontendViteConfigOptions) {
  const baseConfig: UserConfig = {
    plugins: [react(), tailwindcss(), ...extraPlugins],
    build: {
      chunkSizeWarningLimit: 800,
      rolldownOptions: {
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

  return mergeConfig(baseConfig, config ?? {});
}
