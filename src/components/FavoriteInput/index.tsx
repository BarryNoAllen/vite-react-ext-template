import React, { useState, useEffect, useCallback } from 'react';
import { Input, Button, message, AutoComplete } from 'antd';
import { StarOutlined, StarFilled, DeleteOutlined, FolderOpenOutlined } from '@ant-design/icons';
import type { AutoCompleteProps } from 'antd';
import useFilePicker from '@/hooks/useFilePicker';
import useHtmlFilePicker from '@/hooks/useHtmlFilePicker';

interface FavoriteInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  storageKey: string;
  suffix?: React.ReactNode;
  defaultValue?: string;
  disabled?: boolean;
  pickerMode?: 'file' | 'folder' | 'none';
  pickerType?: 'native' | 'html';
  pickerSource?: 'local' | 'remote';
  showPickerButton?: boolean;
  onRemotePickerClick?: () => void;
}

interface FavoriteItem {
  value: string;
  timestamp: number;
}

const isChromeExtension = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

const FavoriteInput: React.FC<FavoriteInputProps> = ({
  label,
  placeholder,
  value,
  onChange,
  storageKey,
  suffix,
  defaultValue,
  disabled = false,
  pickerMode = 'none',
  pickerType = 'html',
  pickerSource = 'local',
  showPickerButton = true,
  onRemotePickerClick,
}) => {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const { openPicker: openNativePicker } = useFilePicker();
  const { openPicker: openHtmlPicker } = useHtmlFilePicker();

  const loadFavorites = useCallback(() => {
    if (isChromeExtension) {
      chrome.storage.local.get(storageKey, (result: Record<string, FavoriteItem[]>) => {
        if (result[storageKey]) {
          setFavorites(result[storageKey]);
        }
      });
    }
  }, [storageKey]);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  useEffect(() => {
    if (defaultValue && !value) {
      onChange(defaultValue);
    }
  }, [defaultValue, value, onChange]);

  const isFavorite = favorites.some(item => item.value === value);

  const options: AutoCompleteProps['options'] = favorites.map(item => ({
    value: item.value,
    label: (
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
        }}
      >
        <span
          style={{
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            flex: 1,
          }}
        >
          {item.value}
        </span>
        <DeleteOutlined
          style={{
            color: 'var(--ant-color-error)',
            marginLeft: '8px',
            flexShrink: 0,
            cursor: 'pointer',
          }}
          onClick={e => handleRemoveFavorite(item.value, e)}
        />
      </div>
    ),
  }));

  const saveToStorage = (items: FavoriteItem[]) => {
    if (isChromeExtension) {
      chrome.storage.local.set({ [storageKey]: items }, () => {
        setFavorites(items);
        if (isChromeExtension) message.success('已添加到收藏');
      });
    } else {
      setFavorites(items);
      message.success('已添加到收藏（仅本地存储）');
    }
  };

  const handleAddFavorite = () => {
    if (!value.trim()) {
      message.warning('请输入内容');
      return;
    }

    if (isFavorite) {
      message.warning('该项已收藏');
      return;
    }

    const newFavorites: FavoriteItem[] = [
      { value: value.trim(), timestamp: Date.now() },
      ...favorites,
    ];
    saveToStorage(newFavorites);
  };

  const handleRemoveFavorite = (itemValue: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newFavorites = favorites.filter(item => item.value !== itemValue);
    saveToStorage(newFavorites);
    message.success('已删除');
  };

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
  };

  const handleOpenPicker = async () => {
    if (pickerMode === 'none') return;

    try {
      if (pickerSource === 'remote') {
        if (onRemotePickerClick) {
          onRemotePickerClick();
        }
        return;
      }

      if (pickerMode === 'folder') {
        const selectedPath = await openNativePicker('folder');
        if (selectedPath) {
          onChange(selectedPath);
        }
      } else {
        let selectedPath: string | null = null;
        if (pickerType === 'native') {
          selectedPath = await openNativePicker('file');
        } else {
          selectedPath = await openHtmlPicker('file');
        }
        if (selectedPath) {
          onChange(selectedPath);
        }
      }
    } catch (error) {
      message.error(`选择文件失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  };

  const showPickerIcon = showPickerButton && pickerMode !== 'none';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
      <AutoComplete
        value={value}
        onChange={onChange}
        options={options}
        onSelect={handleSelect}
        style={{ flex: 1 }}
        placeholder={placeholder}
        popupMatchSelectWidth={true}
        disabled={disabled}
      >
        <Input
          prefix={<span style={{ minWidth: '80px', color: 'var(--ant-color-text)' }}>{label}</span>}
          suffix={
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {showPickerIcon && (
                <Button
                  type="text"
                  size="small"
                  icon={<FolderOpenOutlined />}
                  onClick={handleOpenPicker}
                  disabled={disabled}
                  title={
                    pickerSource === 'remote'
                      ? '浏览手机目录'
                      : pickerMode === 'folder'
                        ? '选择本地文件夹'
                        : '选择本地文件'
                  }
                  style={{ padding: '0 4px' }}
                />
              )}
              <Button
                type="text"
                size="small"
                icon={
                  isFavorite ? (
                    <StarFilled style={{ color: 'var(--ant-color-warning)' }} />
                  ) : (
                    <StarOutlined style={{ color: 'var(--ant-color-text-tertiary)' }} />
                  )
                }
                onClick={handleAddFavorite}
                disabled={!value.trim() || disabled}
                title="添加到收藏"
                style={{ padding: '0 4px' }}
              />
              {suffix}
            </div>
          }
          disabled={disabled}
        />
      </AutoComplete>
    </div>
  );
};

export default FavoriteInput;
