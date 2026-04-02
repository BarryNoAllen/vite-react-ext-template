import { useState, useEffect, useMemo } from 'react';
import type { ThemeMode } from './types';

const useTheme = () => {
  const [themeMode, setThemeMode] = useState<ThemeMode>('system');
  const [systemIsDark, setSystemIsDark] = useState(() => {
    // 初始化时直接获取系统主题
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // 监听系统主题变化
  useEffect(() => {
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemIsDark(e.matches);
    };

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  // 使用 useMemo 计算最终主题
  const currentTheme = useMemo(() => {
    if (themeMode === 'system') {
      return systemIsDark ? 'dark' : 'light';
    }
    return themeMode;
  }, [themeMode, systemIsDark]);

  // 切换主题模式
  const changeThemeMode = (mode: ThemeMode) => {
    setThemeMode(mode);
  };

  return {
    themeMode,
    currentTheme,
    changeThemeMode,
  };
};

export default useTheme;
