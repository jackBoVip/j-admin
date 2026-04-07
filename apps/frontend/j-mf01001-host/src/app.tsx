import { type PropsWithChildren, useEffect, useLayoutEffect } from 'react';

import type { i18n as I18nInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';

import { useShellStore as useStore } from '@j-admin/store';
import { applyTheme } from '@j-admin/theme';

import { ThemeProvider } from '@/components/theme-provider';
import { ForgotPasswordPage } from '@/pages/forgot-password-page';
import { LoginPage } from '@/pages/login-page';
import {
  getLoginRedirectUrl,
  normalizeRedirectTarget,
} from '@/utils/auth-routing';
import { Workspace } from '@/workspace';

function ProtectedRoute({ children }: PropsWithChildren) {
  const location = useLocation();
  const authSession = useStore((state) => state.authSession);

  if (!authSession) {
    return (
      <Navigate
        to={getLoginRedirectUrl(
          location.pathname,
          location.search,
          location.hash,
        )}
        replace
      />
    );
  }

  return children;
}

function GuestRoute({ children }: PropsWithChildren) {
  const location = useLocation();
  const authSession = useStore((state) => state.authSession);

  if (!authSession) {
    return children;
  }

  const redirect = new URLSearchParams(location.search).get('redirect');

  return <Navigate to={normalizeRedirectTarget(redirect)} replace />;
}

function HostAppRoutes({ i18n }: { i18n: I18nInstance }) {
  const theme = useStore((state) => state.theme);
  const language = useStore((state) => state.language);
  const motion = useStore((state) => state.motion);

  useLayoutEffect(() => {
    applyTheme(theme);
    document.documentElement.dataset.motion = motion;
  }, [motion, theme]);

  useEffect(() => {
    void i18n.changeLanguage(language);
  }, [i18n, language]);

  return (
    <ThemeProvider theme={theme}>
      <Routes>
        <Route
          path="/login"
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <GuestRoute>
              <ForgotPasswordPage />
            </GuestRoute>
          }
        />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <Workspace />
            </ProtectedRoute>
          }
        />
      </Routes>
    </ThemeProvider>
  );
}

export function App({ i18n }: { i18n: I18nInstance }) {
  return (
    <I18nextProvider i18n={i18n}>
      <BrowserRouter>
        <HostAppRoutes i18n={i18n} />
      </BrowserRouter>
    </I18nextProvider>
  );
}
