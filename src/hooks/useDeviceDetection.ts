import { useCallback, useEffect } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { setDevices, setChecking } from '@/store/deviceSlice';
import useChromeSendMessage from './useChromeSendMessage';

export const useDeviceDetection = () => {
  const dispatch = useAppDispatch();
  const { sendMessage, isAvailable } = useChromeSendMessage();

  const detectDevices = useCallback(async () => {
    if (!isAvailable) {
      console.warn('Chrome runtime API 不可用');
      return;
    }

    dispatch(setChecking(true));

    try {
      const response = await sendMessage<
        { type: string; command: string },
        { status: string; stdout?: string; stderr?: string }
      >({
        type: 'executeAdbCommand',
        command: 'adb devices',
      });

      if (response?.status === 'success' && response.stdout) {
        const lines = response.stdout.split('\n');
        const deviceIds = lines
          .filter(line => line.includes('\tdevice'))
          .map(line => line.split('\t')[0].trim());

        dispatch(setDevices(deviceIds));
      } else {
        dispatch(setDevices([]));
      }
    } catch (error) {
      console.error('检测设备失败:', error);
      dispatch(setDevices([]));
    } finally {
      dispatch(setChecking(false));
    }
  }, [isAvailable, dispatch, sendMessage]);

  useEffect(() => {
    detectDevices();
  }, [detectDevices]);

  return { detectDevices };
};

export default useDeviceDetection;
