import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { createI18n, createLocaleModule } from '@j-admin/i18n';

import { App } from './app';
import './styles.css';

const i18n = await createI18n({
  modules: [
    createLocaleModule('user', {
      'zh-CN': {
        title: '用户应用',
        overview: '成员分布',
        details: '权限与状态',
        action: '向基座发送消息',
      },
      'en-US': {
        title: 'User App',
        overview: 'Member distribution',
        details: 'Permissions and status',
        action: 'Send message to host',
      },
    }),
  ],
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App i18n={i18n} />
  </StrictMode>,
);
