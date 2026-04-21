import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface SettingsState {
  pullLocalPath: string;
  autoOpenFolder: boolean;
}

const loadSettings = (): SettingsState => {
  try {
    const stored = localStorage.getItem('app_settings');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore
  }
  return {
    pullLocalPath: 'D:\\barry\\Pictures',
    autoOpenFolder: false,
  };
};

const saveSettings = (state: SettingsState) => {
  try {
    localStorage.setItem('app_settings', JSON.stringify(state));
  } catch {
    // ignore
  }
};

const initialState: SettingsState = loadSettings();

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    setSettings: (state, action: PayloadAction<Partial<SettingsState>>) => {
      Object.assign(state, action.payload);
      saveSettings(state);
    },
  },
});

export const { setSettings } = settingsSlice.actions;

export const selectSettings = (state: { settings: SettingsState }) => state.settings;
export const selectPullLocalPath = (state: { settings: SettingsState }) =>
  state.settings.pullLocalPath;
export const selectAutoOpenFolder = (state: { settings: SettingsState }) =>
  state.settings.autoOpenFolder;

export default settingsSlice.reducer;
