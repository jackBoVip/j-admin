import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { createI18n } from '@j-admin/i18n';

import { App } from './app';
import './styles.css';

const i18n = await createI18n();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App i18n={i18n} />
  </StrictMode>,
);
