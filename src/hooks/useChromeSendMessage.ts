/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';

interface ChromeMessageOptions {
  extensionId?: string;
}

interface UseChromeSendMessageReturn {
  sendMessage: <TRequest = any, TResponse = any>(
    message: TRequest,
    options?: ChromeMessageOptions
  ) => Promise<TResponse>;
  isAvailable: boolean;
  openFolderAndSelectFile: (filePath: string) => Promise<void>;
}

export const useChromeSendMessage = (): UseChromeSendMessageReturn => {
  const isAvailable =
    typeof chrome !== 'undefined' &&
    chrome.runtime &&
    typeof chrome.runtime.sendMessage === 'function';

  const sendMessage = useCallback(
    <TRequest = any, TResponse = any>(
      message: TRequest,
      options?: ChromeMessageOptions
    ): Promise<TResponse> => {
      return new Promise((resolve, reject) => {
        if (!isAvailable) {
          reject(new Error('Chrome runtime API 不可用'));
          return;
        }

        try {
          if (options?.extensionId) {
            chrome.runtime.sendMessage(options.extensionId, message, (response: TResponse) => {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
              } else {
                resolve(response);
              }
            });
          } else {
            chrome.runtime.sendMessage(message, (response: TResponse) => {
              if (chrome.runtime.lastError) {
                reject(new Error(chrome.runtime.lastError.message));
              } else {
                resolve(response);
              }
            });
          }
        } catch (error) {
          reject(error instanceof Error ? error : new Error('发送消息失败'));
        }
      });
    },
    [isAvailable]
  );

  const openFolderAndSelectFile = useCallback(
    async (filePath: string): Promise<void> => {
      if (!isAvailable) {
        throw new Error('Chrome runtime API 不可用');
      }

      await sendMessage({
        type: 'openFolderAndSelectFile',
        filePath,
      });
    },
    [isAvailable, sendMessage]
  );

  return {
    sendMessage,
    isAvailable,
    openFolderAndSelectFile,
  };
};

export default useChromeSendMessage;
