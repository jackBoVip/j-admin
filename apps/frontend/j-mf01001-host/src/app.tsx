import type { i18n as I18nInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import { BrowserRouter } from 'react-router-dom';

import { Workspace } from '@/workspace';

export function App({ i18n }: { i18n: I18nInstance }) {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter>
        <Workspace i18n={i18n} />
      </BrowserRouter>
    </I18nextProvider>
  );
}
