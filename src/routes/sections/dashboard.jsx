import { lazy, Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import { CONFIG } from 'src/config-global';
import { DashboardLayout } from 'src/layouts/dashboard';

import { LoadingScreen } from 'src/components/loading-screen';

import { AuthGuard } from 'src/auth/guard';

const DedupListPage = lazy(() => import('src/pages/dashboard/dedup/list'));
const DedupAddPage = lazy(() => import('src/pages/dashboard/dedup/add'));
const DedupRemarkListPage = lazy(() => import('src/pages/dashboard/dedup/remark'));
const DedupResponseListPage = lazy(() => import('src/pages/dashboard/dedup/response-table'));

const TitleListPage = lazy(() => import('src/pages/dashboard/Title/list'));
const TitleAddPage = lazy(() => import('src/pages/dashboard/Title/add'));
const TitleEditPage = lazy(() => import('src/pages/dashboard/Title/edit'));

const UserTablePage = lazy(() => import('src/pages/dashboard/user-management/user/user-list'));
const UserAddPage = lazy(() => import('src/pages/dashboard/user-management/user/user-add'));

// ----------------------------------------------------------------------

// Overview
const IndexPage = lazy(() => import('src/pages/dashboard'));

// ----------------------------------------------------------------------

const layoutContent = (
  <DashboardLayout>
    <Suspense fallback={<LoadingScreen />}>
      <Outlet />
    </Suspense>
  </DashboardLayout>
);

export const dashboardRoutes = [
  {
    path: 'dashboard',
    element: CONFIG.auth.skip ? <>{layoutContent}</> : <AuthGuard>{layoutContent}</AuthGuard>,
    children: [
      { element: <IndexPage />, index: true },

      { path: 'dedup/list', element: <DedupListPage /> },
      { path: 'dedup/add', element: <DedupAddPage /> },
      { path: 'dedup/remark', element: <DedupRemarkListPage /> },
      { path: 'dedup/response-table', element: <DedupResponseListPage /> },

      { path: 'title/list', element: <TitleListPage /> },
      { path: 'title/add', element: <TitleAddPage /> },
      { path: 'title/edit/:id', element: <TitleEditPage /> },

      { path: 'user-management/user-list', element: <UserTablePage /> },
      { path: 'user-management/user-add', element: <UserAddPage /> },
    ],
  },
];

