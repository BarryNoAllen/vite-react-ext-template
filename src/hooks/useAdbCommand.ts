/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';
import useChromeSendMessage from './useChromeSendMessage';

interface AdbCommandResponse {
  success: boolean;
  error?: string;
  output?: string;
  status?: 'success' | 'error';
  message?: string;
  type?: 'log_line' | 'process_end' | 'process_error' | 'spawn_error';
  data?: any;
  line?: string;
  stdout?: string;
  stderr?: string;
}

interface UseAdbCommandReturn {
  executeAdbCommand: (
    command: string,
    category?: 'adb_tool' | 'logcat'
  ) => Promise<AdbCommandResponse>;
  isChromeExtension: boolean;
}

export const useAdbCommand = (): UseAdbCommandReturn => {
  const { sendMessage, isAvailable } = useChromeSendMessage();

  const executeAdbCommand = useCallback(
    async (
      command: string,
      category: 'adb_tool' | 'logcat' = 'adb_tool'
    ): Promise<AdbCommandResponse> => {
      if (!isAvailable) {
        throw new Error('Chrome API 不可用');
      }

      const response = await sendMessage<
        { type: string; command: string; category?: string },
        AdbCommandResponse
      >({
        type: 'executeAdbCommand',
        command,
        category,
      });

      if (response?.status === 'success' && response.type !== 'log_line') {
        return response;
      } else if (response?.status === 'error') {
        throw new Error(response.message || '命令执行失败');
      } else if (response?.success === false) {
        throw new Error(response.error || '命令执行失败');
      }

      return response || { status: 'success', type: 'process_end' };
    },
    [isAvailable, sendMessage]
  );

  return {
    executeAdbCommand,
    isChromeExtension: isAvailable,
  };
};

export default useAdbCommand;
