import { StrictMode, createContext } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import type { ThemeConfig } from 'antd';
import '@/assets/styles/index.scss';
import router from '@/routes';
import useTheme from '@/hooks/useTheme';
import type { ThemeContextType } from '@/hooks/useTheme/types';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// 主题配置
const getThemeConfig = (isDark: boolean): ThemeConfig => ({
  token: {
    colorPrimary: '#1677ff',
    colorLink: '#1677ff',
    borderRadius: 4,
  },
  components: {
    Layout: {
      headerBg: isDark ? '#1f1f1f' : '#fff',
      siderBg: isDark ? '#1f1f1f' : '#fff',
    },
    Menu: {
      itemSelectedBg: isDark ? '#1677ff20' : '#e6f7ff',
      itemSelectedColor: '#1677ff',
    },
  },
});

// 主题提供者组件
const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const { themeMode, currentTheme, changeThemeMode } = useTheme();
  const isDark = currentTheme === 'dark';
  const themeConfig = getThemeConfig(isDark);

  return (
    <ThemeContext.Provider value={{ themeMode, currentTheme, changeThemeMode }}>
      <ConfigProvider theme={themeConfig}>{children}</ConfigProvider>
    </ThemeContext.Provider>
  );
};

// ThemeContext 导出供 useThemeContext hook 使用
export { ThemeContext };

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>
);
