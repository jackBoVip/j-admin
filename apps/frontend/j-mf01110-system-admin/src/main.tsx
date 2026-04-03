import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { createI18n, createLocaleModule } from '@j-admin/i18n';

import { App } from './app';
import './styles.css';

const i18n = await createI18n({
  modules: [
    createLocaleModule('system', {
      'zh-CN': {
        title: '系统应用',
        overview: '平台设置',
        details: '插件与扩展点',
        action: '推送系统事件到基座',
      },
      'en-US': {
        title: 'System App',
        overview: 'Platform settings',
        details: 'Plugins and extension points',
        action: 'Push system event to host',
      },
    }),
  ],
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App i18n={i18n} />
  </StrictMode>,
);
