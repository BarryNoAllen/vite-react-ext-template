/* eslint-disable @typescript-eslint/no-explicit-any */
let popupTabId: number | undefined = undefined;
let nativePort: chrome.runtime.Port | null = null;

interface PendingCommand {
  resolve: (value: any) => void;
  reject: (reason: any) => void;
  command: string;
  category?: 'adb_tool' | 'logcat';
}

const pendingCommands: Map<number, PendingCommand> = new Map();
let commandIdCounter = 0;

function connectNativeHost() {
  if (nativePort) {
    return;
  }

  try {
    nativePort = chrome.runtime.connectNative('com.example.adb_host');

    nativePort.onMessage.addListener(msg => {
      if (msg.commandId !== undefined) {
        const pending = pendingCommands.get(msg.commandId);
        if (pending) {
          if (
            msg.type === 'process_end' ||
            msg.type === 'process_error' ||
            msg.type === 'spawn_error' ||
            msg.type === 'file_picker_result' ||
            msg.type === 'folder_picker_result' ||
            msg.type === 'file_picker_error' ||
            msg.type === 'folder_picker_error' ||
            msg.type === 'open_folder_result' ||
            msg.type === 'open_folder_error'
          ) {
            pending.resolve(msg);
            pendingCommands.delete(msg.commandId);
          }
        }
      }

      if (msg.type === 'log_line') {
        const pending =
          msg.commandId !== undefined ? pendingCommands.get(msg.commandId) : undefined;
        const category = pending?.category;
        chrome.runtime
          .sendMessage({
            type: 'ADB_LOG_LINE',
            data: msg,
            category,
          })
          .catch(() => {});
      }
    });

    nativePort.onDisconnect.addListener(() => {
      for (const [id, pending] of pendingCommands.entries()) {
        pending.reject(new Error('Native port disconnected'));
        pendingCommands.delete(id);
      }

      nativePort = null;
    });
  } catch {
    // ignore
  }
}

chrome.action.onClicked.addListener(tab => {
  connectNativeHost();

  if (!tab.id) return;
  if (popupTabId) {
    chrome.tabs.update(popupTabId, { active: true });
    chrome.windows.update(tab.windowId, { focused: true });
    return;
  }

  chrome.tabs.create(
    {
      url: chrome.runtime.getURL('index.html'),
      active: true,
    },
    newTab => {
      if (newTab && newTab.id) {
        popupTabId = newTab.id;
        const onRemoved = (removedTabId: number) => {
          if (removedTabId === popupTabId) {
            popupTabId = undefined;
            chrome.tabs.onRemoved.removeListener(onRemoved);
          }
        };
        chrome.tabs.onRemoved.addListener(onRemoved);
      }
    }
  );
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'executeAdbCommand') {
    const command = message.command;
    const category = message.category;

    if (!nativePort) {
      connectNativeHost();
    }

    if (nativePort) {
      const commandId = ++commandIdCounter;

      const promise = new Promise<any>((resolve, reject) => {
        pendingCommands.set(commandId, {
          resolve,
          reject,
          command,
          category,
        });

        nativePort!.postMessage({
          command: command,
          commandId: commandId,
        });
      });

      promise
        .then(response => {
          sendResponse(response);
        })
        .catch(error => {
          sendResponse({
            status: 'error',
            message: error.message,
          });
        });

      return true;
    } else {
      sendResponse({
        status: 'error',
        message: 'Native host not connected',
      });
      return false;
    }
  }

  if (message.type === 'openFilePicker') {
    if (!nativePort) {
      connectNativeHost();
    }

    if (nativePort) {
      const commandId = ++commandIdCounter;

      const promise = new Promise<any>((resolve, reject) => {
        pendingCommands.set(commandId, {
          resolve,
          reject,
          command: 'file_picker',
        });

        nativePort!.postMessage({
          type: 'openFilePicker',
          mode: message.mode,
          commandId: commandId,
        });
      });

      promise
        .then(response => {
          sendResponse(response);
        })
        .catch(error => {
          sendResponse({
            status: 'error',
            message: error.message,
          });
        });

      return true;
    } else {
      sendResponse({
        status: 'error',
        message: 'Native host not connected',
      });
      return false;
    }
  }

  if (message.type === 'openFolderAndSelectFile') {
    if (!nativePort) {
      connectNativeHost();
    }

    if (nativePort) {
      const commandId = ++commandIdCounter;

      const promise = new Promise<any>((resolve, reject) => {
        pendingCommands.set(commandId, {
          resolve,
          reject,
          command: 'open_folder',
        });

        nativePort!.postMessage({
          type: 'openFolderAndSelectFile',
          filePath: message.filePath,
          commandId: commandId,
        });
      });

      promise
        .then(response => {
          sendResponse(response);
        })
        .catch(error => {
          sendResponse({
            status: 'error',
            message: error.message,
          });
        });

      return true;
    } else {
      sendResponse({
        status: 'error',
        message: 'Native host not connected',
      });
      return false;
    }
  }

  return false;
});
