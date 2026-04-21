import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface DeviceState {
  devices: string[];
  isChecking: boolean;
  lastChecked: number | null;
}

const initialState: DeviceState = {
  devices: [],
  isChecking: false,
  lastChecked: null,
};

const deviceSlice = createSlice({
  name: 'device',
  initialState,
  reducers: {
    setDevices: (state, action: PayloadAction<string[]>) => {
      state.devices = action.payload;
      state.lastChecked = Date.now();
    },
    setChecking: (state, action: PayloadAction<boolean>) => {
      state.isChecking = action.payload;
    },
  },
});

export const { setDevices, setChecking } = deviceSlice.actions;

export const selectDevices = (state: { device: DeviceState }) => state.device.devices;
export const selectIsChecking = (state: { device: DeviceState }) => state.device.isChecking;
export const selectHasDevice = (state: { device: DeviceState }) => state.device.devices.length > 0;

export default deviceSlice.reducer;
