import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { createI18n, createLocaleModule } from '@j-admin/i18n';

import { App } from './app';
import './styles.css';

const i18n = await createI18n({
  modules: [
    createLocaleModule('order', {
      'zh-CN': {
        title: '订单应用',
        overview: '订单概览',
        details: '履约状态',
        action: '通知基座订单状态',
      },
      'en-US': {
        title: 'Order App',
        overview: 'Order overview',
        details: 'Fulfillment status',
        action: 'Notify host about order state',
      },
    }),
  ],
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App i18n={i18n} />
  </StrictMode>,
);
