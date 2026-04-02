import { createBrowserRouter } from 'react-router-dom';
import Layout from '@/layouts/Layout';
import Settings from '@/pages/Settings';
import QuickApp from '@/pages/QuickApp';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        path: 'settings',
        element: <Settings />,
      },
      {
        path: 'quickapp',
        element: <QuickApp />,
      },
    ],
  },
]);

export default router;
