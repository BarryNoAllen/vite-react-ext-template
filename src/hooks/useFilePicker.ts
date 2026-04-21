import { useCallback } from 'react';
import useChromeSendMessage from './useChromeSendMessage';

type PickerMode = 'file' | 'folder';

interface PickerResult {
  status: string;
  type: string;
  path: string | null;
  commandId?: number;
}

export const useFilePicker = () => {
  const { sendMessage, isAvailable } = useChromeSendMessage();

  const openPicker = useCallback(
    async (mode: PickerMode = 'folder'): Promise<string | null> => {
      if (!isAvailable) {
        throw new Error('Chrome runtime API 不可用');
      }

      const response = await sendMessage<{ type: string; mode: PickerMode }, PickerResult>({
        type: 'openFilePicker',
        mode,
      });

      if (response?.status === 'success' && response.path) {
        return response.path;
      }

      return null;
    },
    [isAvailable, sendMessage]
  );

  return { openPicker, isAvailable };
};

export default useFilePicker;
