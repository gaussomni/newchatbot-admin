import React from 'react';
import ReactDOM from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router';
import AuthProvider from './contexts/AuthProvider';
import LoginScreen from './screens/authentication/Login';
import navigation from './routes';
import { ThemeProvider } from '@3CorpDev/storybook-components';
import './index.css';

//@ts-ignore
import '@3CorpDev/storybook-components/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LayoutAdmin from './components/layouts/LayoutAdmin';
import './i18n';
import OrgProvider from './contexts/OrgContext';

const queryClient = new QueryClient();

const router = createBrowserRouter([
  {
    element: <AuthProvider />,
    children: [
      {
        path: '/',
        element: <LoginScreen />,
      },
      {
        element: <LayoutAdmin />,
        children: [
          ...navigation
            .filter((route) => !route.fullScreen)
            .map((route) => ({
              path: route.path,
              element: route.element,
            })),
        ],
      },
      ...navigation
        .filter((route) => route.fullScreen)
        .map((route) => ({
          path: route.path,
          element: route.element,
        })),
    ],
  },
]);

const rootEl = document.getElementById('root');
if (rootEl) {
  const root = ReactDOM.createRoot(rootEl);
  root.render(
    <React.StrictMode>
      <ThemeProvider defaultPreference="light">
        <QueryClientProvider client={queryClient}>
          <OrgProvider>
            <RouterProvider router={router} />
          </OrgProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </React.StrictMode>,
  );
}
