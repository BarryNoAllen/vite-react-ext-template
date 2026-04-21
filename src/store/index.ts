import { configureStore, combineReducers } from '@reduxjs/toolkit';
import themeReducer from './themeSlice';
import deviceReducer from './deviceSlice';
import settingsReducer from './settingsSlice';

const rootReducer = combineReducers({
  theme: themeReducer,
  device: deviceReducer,
  settings: settingsReducer,
});

export const store = configureStore({
  reducer: rootReducer,
});

export type RootState = ReturnType<typeof store.getState>;

export type AppDispatch = typeof store.dispatch;
