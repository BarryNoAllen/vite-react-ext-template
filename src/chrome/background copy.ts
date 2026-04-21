/* eslint-disable @typescript-eslint/no-explicit-any */
let popupTabId: number | undefined = undefined;
let nativePort: chrome.runtime.Port | null = null;

interface PendingCommand {
  resolve: (value: any) => void;
  reject: (reason: any) => void;
  command: string;
}

const pendingCommands: Map<number, PendingCommand> = new Map();
let commandIdCounter = 0;

function log(message: string) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}`;
  console.log(logMessage);
}

log('=== Background Script Started ===');

function connectNativeHost() {
  if (nativePort) {
    log('Native port already connected');
    return;
  }

  try {
    nativePort = chrome.runtime.connectNative('com.example.adb_host');
    log('Native Port connected');

    nativePort.onMessage.addListener(msg => {
      console.log(`[Native Port] 收到消息:`, msg);

      if (msg.commandId !== undefined) {
        const pending = pendingCommands.get(msg.commandId);
        if (pending) {
          if (
            msg.type === 'process_end' ||
            msg.type === 'process_error' ||
            msg.type === 'spawn_error'
          ) {
            pending.resolve(msg);
            pendingCommands.delete(msg.commandId);
          }
        }
      }

      if (msg.type === 'log_line') {
        chrome.runtime
          .sendMessage({
            type: 'ADB_LOG_LINE',
            data: msg,
          })
          .catch(() => {});
      }
    });

    nativePort.onDisconnect.addListener(() => {
      log('Native Port disconnected');
      const error = chrome.runtime.lastError;
      if (error) {
        log(`Disconnect Error: ${error.message}`);
      }

      for (const [id, pending] of pendingCommands.entries()) {
        pending.reject(new Error('Native port disconnected'));
        pendingCommands.delete(id);
      }

      nativePort = null;
    });
  } catch (e) {
    log(`Failed to connect native port: ${e}`);
  }
}

chrome.action.onClicked.addListener(tab => {
  log(`Action clicked, tab id: ${tab.id}`);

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
        log(`Created new tab: ${popupTabId}`);
        const onRemoved = (removedTabId: number) => {
          if (removedTabId === popupTabId) {
            popupTabId = undefined;
            chrome.tabs.onRemoved.removeListener(onRemoved);
            log(`Tab ${removedTabId} removed`);
          }
        };
        chrome.tabs.onRemoved.addListener(onRemoved);
      }
    }
  );
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type !== 'ADB_LOG' && message.type !== 'ADB_LOG_LINE') {
    console.log(`[Background] 收到页面消息:`, message);
  }

  if (message.type === 'executeAdbCommand') {
    const command = message.command;
    log(`Executing ADB command: ${command}`);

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

  return false;
});

log('=== Background Script Initialized ===');
