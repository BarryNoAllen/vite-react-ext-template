export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeContextType {
  themeMode: ThemeMode;
  currentTheme: 'light' | 'dark';
  changeThemeMode: (mode: ThemeMode) => void;
}
