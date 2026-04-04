import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  mode: ThemeMode;
  systemIsDark: boolean;
}

const getSystemTheme = (): boolean => {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

export const initializeTheme = createAsyncThunk('theme/initialize', async () => {
  return getSystemTheme();
});

const themeSlice = createSlice({
  name: 'theme',
  initialState: {
    mode: 'system',
    systemIsDark: getSystemTheme(),
  } as ThemeState,
  reducers: {
    setThemeMode: (state, action: { payload: ThemeMode }) => {
      state.mode = action.payload;
    },
    setSystemTheme: (state, action: { payload: boolean }) => {
      state.systemIsDark = action.payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(initializeTheme.fulfilled, (state, action) => {
      state.systemIsDark = action.payload;
    });
  },
});

export const { setThemeMode, setSystemTheme } = themeSlice.actions;

export const selectThemeMode = (state: { theme: ThemeState }) => state.theme.mode;

export const selectSystemIsDark = (state: { theme: ThemeState }) => state.theme.systemIsDark;

export const selectCurrentTheme = (state: { theme: ThemeState }) => {
  if (state.theme.mode === 'system') {
    return state.theme.systemIsDark ? 'dark' : 'light';
  }
  return state.theme.mode;
};

export default themeSlice.reducer;
