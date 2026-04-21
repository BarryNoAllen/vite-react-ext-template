import { createHashRouter, Navigate } from 'react-router-dom'; // ✅ 引入 createHashRouter
import Layout from '@/layouts/Layout';
import QuickApp from '@/pages/QuickApp';
import AdbTool from '@/pages/AdbTool';
import LogCat from '@/pages/LogCat';
import Settings from '@/pages/Settings';

// ✅ 使用 createHashRouter 替代 createBrowserRouter
const router = createHashRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Navigate to="/quickapp" replace />,
      },
      {
        path: 'quickapp',
        element: <QuickApp />,
      },
      {
        path: 'adbtool',
        element: <AdbTool />,
      },
      {
        path: 'logcat',
        element: <LogCat />,
      },
      {
        path: 'settings',
        element: <Settings />,
      },
    ],
  },
]);

export default router;
