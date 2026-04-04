import { useEffect } from 'react';
import { ConfigProvider, theme } from 'antd';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { initializeTheme, setSystemTheme, selectCurrentTheme } from '@/store/themeSlice';

const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const dispatch = useAppDispatch();
  const currentTheme = useAppSelector(selectCurrentTheme);

  useEffect(() => {
    dispatch(initializeTheme());

    const handleChange = (e: MediaQueryListEvent) => {
      dispatch(setSystemTheme(e.matches));
    };

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [dispatch]);

  const isDark = currentTheme === 'dark';

  return (
    <ConfigProvider
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
      {children}
    </ConfigProvider>
  );
};

export default ThemeProvider;
