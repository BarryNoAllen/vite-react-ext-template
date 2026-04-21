import { useRef, useCallback } from 'react';
import { message } from 'antd';

type PickerMode = 'file' | 'folder';

interface UseHtmlFilePickerReturn {
  openPicker: (mode: PickerMode) => Promise<string | null>;
}

interface FileWithPath extends File {
  path?: string;
}

export const useHtmlFilePicker = (): UseHtmlFilePickerReturn => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const openPicker = useCallback((mode: PickerMode): Promise<string | null> => {
    return new Promise(resolve => {
      if (!inputRef.current) {
        const input = document.createElement('input');
        input.type = 'file';
        input.style.display = 'none';

        if (mode === 'folder') {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (input as any).webkitdirectory = true;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (input as any).directory = true;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (input as any).mozdirectory = true;
        }

        input.addEventListener('change', () => {
          if (input.files && input.files.length > 0) {
            const file = input.files[0] as FileWithPath;
            const path = file.path || file.webkitRelativePath || file.name;
            resolve(path);
          } else {
            resolve(null);
          }
          document.body.removeChild(input);
          inputRef.current = null;
        });

        document.body.appendChild(input);
        inputRef.current = input;
        input.click();
      } else {
        message.warning('文件选择器已打开');
        resolve(null);
      }
    });
  }, []);

  return { openPicker };
};

export default useHtmlFilePicker;
