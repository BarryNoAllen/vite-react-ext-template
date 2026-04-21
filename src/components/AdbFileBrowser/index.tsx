import React, { useState, useCallback, useEffect } from 'react';
import { Modal, Button, List, Typography, Spin, message, Breadcrumb } from 'antd';
import { FolderOutlined, FileOutlined, ArrowLeftOutlined, CheckOutlined } from '@ant-design/icons';
import useAdbCommand from '@/hooks/useAdbCommand';

const { Text } = Typography;

interface FileItem {
  name: string;
  path: string;
  isDirectory: boolean;
}

interface AdbFileBrowserProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (path: string) => void;
  mode?: 'file' | 'folder';
}

const AdbFileBrowser: React.FC<AdbFileBrowserProps> = ({
  visible,
  onClose,
  onSelect,
  mode = 'file',
}) => {
  const { executeAdbCommand } = useAdbCommand();
  const [currentPath, setCurrentPath] = useState('/sdcard');
  const [fileList, setFileList] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<string[]>(['/sdcard']);

  const loadDirectory = useCallback(
    async (path: string) => {
      setLoading(true);
      try {
        const response = await executeAdbCommand(`adb shell ls -1 "${path}"`, 'adb_tool');

        const output = response.stdout || '';
        const names = output
          .split('\n')
          .map(l => l.trim())
          .filter(l => l && l !== '.' && l !== '..');

        const files: FileItem[] = names.map(name => ({
          name,
          path: path === '/' ? `/${name}` : `${path}/${name}`,
          isDirectory: false,
        }));

        try {
          const dirResponse = await executeAdbCommand(
            `adb shell ls -d "${path}"/*/ 2>/dev/null`,
            'adb_tool'
          );
          if (dirResponse.stdout) {
            const dirPaths = dirResponse.stdout
              .split('\n')
              .map(l => l.trim())
              .filter(Boolean);
            for (const dirPath of dirPaths) {
              const dirName = dirPath.replace(/\/+$/, '').split('/').pop() || '';
              if (dirName) {
                const fileItem = files.find(f => f.name === dirName);
                if (fileItem) {
                  fileItem.isDirectory = true;
                }
              }
            }
          }
        } catch {
          // ignore directory check errors
        }

        setFileList(
          files.sort((a, b) => {
            if (a.isDirectory && !b.isDirectory) return -1;
            if (!a.isDirectory && b.isDirectory) return 1;
            return a.name.localeCompare(b.name);
          })
        );
        setCurrentPath(path);
      } catch (error) {
        message.error(`无法访问目录: ${error instanceof Error ? error.message : '未知错误'}`);
      } finally {
        setLoading(false);
      }
    },
    [executeAdbCommand]
  );

  useEffect(() => {
    if (visible) {
      loadDirectory('/sdcard');
      setHistory(['/sdcard']);
    }
  }, [visible, loadDirectory]);

  const handleNavigate = (path: string) => {
    setHistory(prev => [...prev, path]);
    loadDirectory(path);
  };

  const handleBack = () => {
    if (history.length > 1) {
      const newHistory = history.slice(0, -1);
      setHistory(newHistory);
      loadDirectory(newHistory[newHistory.length - 1]);
    }
  };

  const handleSelect = (item: FileItem) => {
    if (item.isDirectory) {
      handleNavigate(item.path);
    } else {
      if (mode === 'folder') {
        return;
      }
      onSelect(item.path);
      onClose();
    }
  };

  const handleDoubleClick = (item: FileItem) => {
    if (item.isDirectory) {
      if (mode === 'folder') {
        onSelect(item.path);
        onClose();
      } else {
        handleNavigate(item.path);
      }
    } else {
      if (mode === 'folder') {
        return;
      }
      onSelect(item.path);
      onClose();
    }
  };

  const handleConfirm = () => {
    onSelect(currentPath);
    onClose();
  };

  const pathParts = currentPath.split('/').filter(Boolean);

  return (
    <Modal
      title={mode === 'folder' ? '选择手机目录' : '选择手机文件'}
      open={visible}
      onCancel={onClose}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button onClick={onClose}>取消</Button>
          <Button type="primary" icon={<CheckOutlined />} onClick={handleConfirm}>
            {mode === 'folder' ? '选择当前目录' : '选择当前目录'}
          </Button>
        </div>
      }
      width={600}
    >
      <div style={{ marginBottom: 16 }}>
        <Breadcrumb
          items={[
            {
              title: (
                <span
                  onClick={() => {
                    setHistory(['/sdcard']);
                    loadDirectory('/sdcard');
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  /sdcard
                </span>
              ),
            },
            ...pathParts.slice(1).map((part, index) => ({
              title: (
                <span
                  onClick={() => {
                    const newPath = '/' + pathParts.slice(0, index + 2).join('/');
                    setHistory(
                      pathParts
                        .slice(0, index + 2)
                        .map((_, i) => '/' + pathParts.slice(0, i + 1).join('/'))
                    );
                    loadDirectory(newPath);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {part}
                </span>
              ),
            })),
          ]}
        />
      </div>

      <div style={{ marginBottom: 8 }}>
        <Button
          size="small"
          icon={<ArrowLeftOutlined />}
          onClick={handleBack}
          disabled={history.length <= 1}
        >
          返回上级
        </Button>
        <Text type="secondary" style={{ marginLeft: 8 }}>
          当前: {currentPath}
        </Text>
      </div>

      <Spin spinning={loading}>
        <List
          dataSource={fileList}
          style={{ maxHeight: 400, overflowY: 'auto' }}
          renderItem={item => (
            <List.Item
              onClick={() => handleSelect(item)}
              onDoubleClick={() => handleDoubleClick(item)}
              style={{
                cursor: 'pointer',
                padding: '8px 16px',
                backgroundColor: 'var(--ant-color-fill-quaternary)',
                borderRadius: 4,
                marginBottom: 4,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                {item.isDirectory ? (
                  <FolderOutlined style={{ color: '#faad14', marginRight: 8, fontSize: 16 }} />
                ) : (
                  <FileOutlined style={{ color: '#1890ff', marginRight: 8, fontSize: 16 }} />
                )}
                <Text>{item.name}</Text>
              </div>
            </List.Item>
          )}
        />
      </Spin>
    </Modal>
  );
};

export default AdbFileBrowser;
