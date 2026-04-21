import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { DragEvent } from 'react';
import { Card, Button, message, Select, Space, Alert, Input, Typography, Modal } from 'antd';
import {
  DownloadOutlined,
  UploadOutlined,
  PlayCircleOutlined,
  CloudDownloadOutlined,
  CodeOutlined,
  UsbOutlined,
  InboxOutlined,
} from '@ant-design/icons';
import FavoriteInput from '@/components/FavoriteInput';
import useAdbCommand from '@/hooks/useAdbCommand';
import useChromeSendMessage from '@/hooks/useChromeSendMessage';
import { useAppSelector } from '@/store/hooks';
import { selectHasDevice } from '@/store/deviceSlice';
import { selectPullLocalPath, selectAutoOpenFolder } from '@/store/settingsSlice';
import AdbFileBrowser from '@/components/AdbFileBrowser';

const { Text } = Typography;

type ActionType = 'pull' | 'push' | 'install' | 'shell' | 'custom';

interface ActionOption {
  value: ActionType;
  label: string;
  icon: React.ReactNode;
}

interface FormField {
  keyName: string;
  label: string;
  placeholder: string;
  defaultValue?: string;
}

const actionOptions: ActionOption[] = [
  { value: 'pull', label: '拉取文件 (Pull)', icon: <DownloadOutlined /> },
  { value: 'push', label: '推送文件 (Push)', icon: <UploadOutlined /> },
  { value: 'install', label: '安装 APK', icon: <CloudDownloadOutlined /> },
  { value: 'shell', label: 'Shell 命令', icon: <CodeOutlined /> },
  { value: 'custom', label: '自定义命令', icon: <PlayCircleOutlined /> },
];

const formFieldsConfig: Record<Exclude<ActionType, 'custom'>, FormField[]> = {
  pull: [
    {
      keyName: 'remote',
      label: '远程路径',
      placeholder: '例如: /sdcard/DCIM/Camera/IMG_2023.jpg',
    },
    {
      keyName: 'local',
      label: '本地目录',
      placeholder: '例如: C:\\Users\\Name\\Downloads',
    },
  ],
  push: [
    {
      keyName: 'local',
      label: '本地文件',
      placeholder: '例如: C:\\Users\\Name\\Downloads\\app.apk',
    },
    {
      keyName: 'remote',
      label: '远程目录',
      placeholder: '例如: /sdcard/Download/',
      defaultValue: '/sdcard/rpks',
    },
  ],
  install: [
    {
      keyName: 'apkPath',
      label: 'APK 路径',
      placeholder: '例如: C:\\Users\\Name\\Downloads\\app.apk',
    },
  ],
  shell: [
    {
      keyName: 'command',
      label: 'Shell 指令',
      placeholder: '例如: ls -l /sdcard',
    },
  ],
};

const actionBtnConfig: Record<ActionType, { text: string; icon: React.ReactNode }> = {
  pull: { text: '拉取文件', icon: <DownloadOutlined /> },
  push: { text: '推送文件', icon: <UploadOutlined /> },
  install: { text: '安装 APK', icon: <CloudDownloadOutlined /> },
  shell: { text: '执行命令', icon: <CodeOutlined /> },
  custom: { text: '执行命令', icon: <PlayCircleOutlined /> },
};

const AdbToolboxPage = () => {
  const { executeAdbCommand } = useAdbCommand();
  const { openFolderAndSelectFile } = useChromeSendMessage();
  const hasDevice = useAppSelector(selectHasDevice);
  const isDev = import.meta.env.DEV;
  const canUseAdb = isDev || hasDevice;
  const defaultPullPath = useAppSelector(selectPullLocalPath);
  const autoOpenFolder = useAppSelector(selectAutoOpenFolder);
  const [selectedAction, setSelectedAction] = useState<ActionType>('pull');
  const [formState, setFormState] = useState<Record<string, string>>({});
  const [customCommand, setCustomCommand] = useState('');
  const [loading, setLoading] = useState(false);
  const [commandLog, setCommandLog] = useState<string>('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileBrowserVisible, setFileBrowserVisible] = useState(false);
  const [fileBrowserTarget, setFileBrowserTarget] = useState<'remote' | 'local'>('remote');
  const [fileBrowserMode, setFileBrowserMode] = useState<'file' | 'folder'>('folder');
  const [showPullSuccessModal, setShowPullSuccessModal] = useState(false);
  const [lastPullPath, setLastPullPath] = useState('');

  const messageListenerRef = useRef<((msg: Record<string, unknown>) => void) | null>(null);

  useEffect(() => {
    messageListenerRef.current = (msg: Record<string, unknown>) => {
      if (msg.type === 'ADB_LOG_LINE' && msg.category === 'adb_tool' && msg.data) {
        const data = msg.data as Record<string, unknown>;
        if (data.type === 'log_line' && typeof data.line === 'string') {
          setCommandLog(prev => prev + data.line + '\n');
        }
      }
    };

    if (chrome?.runtime?.onMessage) {
      chrome.runtime.onMessage.addListener(messageListenerRef.current);
    }

    return () => {
      if (messageListenerRef.current && chrome?.runtime?.onMessage) {
        chrome.runtime.onMessage.removeListener(messageListenerRef.current);
      }
    };
  }, []);

  const currentFields = selectedAction !== 'custom' ? formFieldsConfig[selectedAction] : [];

  const handleInputChange = useCallback((key: string, value: string) => {
    setFormState(prev => ({ ...prev, [key]: value }));
  }, []);

  const handleActionChange = useCallback((value: ActionType) => {
    setSelectedAction(value);
    setFormState({});
    setCustomCommand('');
    setDownloadUrl('');
  }, []);

  const handleOpenRemoteFileBrowser = useCallback(
    (targetField: string) => {
      setFileBrowserTarget(targetField as 'remote' | 'local');
      if (selectedAction === 'pull' && targetField === 'remote') {
        setFileBrowserMode('file');
      } else {
        setFileBrowserMode('folder');
      }
      setFileBrowserVisible(true);
    },
    [selectedAction]
  );

  const handleFileBrowserSelect = useCallback(
    (path: string) => {
      handleInputChange(fileBrowserTarget, path);
    },
    [fileBrowserTarget, handleInputChange]
  );

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setIsDragOver(false);

      if (!canUseAdb) return;

      const files = e.dataTransfer.files;
      if (files && files.length > 0) {
        const file = files[0] as File & { path?: string };
        const filePath = file.path || '';

        if (selectedAction === 'push') {
          handleInputChange('local', filePath);
          message.success(`已选择文件: ${file.name}`);
        } else if (selectedAction === 'install') {
          if (file.name.endsWith('.apk')) {
            handleInputChange('apkPath', filePath);
            message.success(`已选择APK文件: ${file.name}`);
          } else {
            message.warning('请拖拽APK文件');
          }
        } else {
          message.warning('当前操作不支持拖拽文件');
        }
      }
    },
    [canUseAdb, selectedAction, handleInputChange]
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDownload = async () => {
    if (!downloadUrl.trim()) {
      message.warning('请输入下载链接');
      return;
    }

    setDownloading(true);
    setCommandLog('');

    try {
      const fileName = downloadUrl.split('/').pop() || 'download.apk';
      const downloadDir = 'D:\\barry\\Downloads';
      const localPath = `${downloadDir}\\${fileName}`;

      const downloadCmd = `powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri '${downloadUrl}' -OutFile '${localPath}'"`;
      setCommandLog(`正在下载: ${downloadUrl}\n保存到: ${localPath}\n`);

      const response = await executeAdbCommand(downloadCmd, 'adb_tool');
      if (response.stdout) {
        setCommandLog(prev => prev + response.stdout);
      }
      if (response.stderr) {
        setCommandLog(prev => prev + response.stderr);
      }

      setFormState(prev => ({ ...prev, apkPath: localPath }));
      message.success('下载完成，已自动填充APK路径');
    } catch (error) {
      console.error('下载失败:', error);
      message.error(`下载失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setDownloading(false);
    }
  };

  const handleExecute = async () => {
    let command = '';

    if (selectedAction === 'custom') {
      if (!customCommand.trim()) {
        message.warning('请输入自定义命令');
        return;
      }
      command = customCommand.trim();
    } else {
      const fields = formFieldsConfig[selectedAction];
      const values = fields.map(f => formState[f.keyName] || '');
      if (values.some(v => !v.trim())) {
        message.warning('请填写完整的路径信息');
        return;
      }

      if (selectedAction === 'pull') {
        command = `adb pull "${formState.remote}" "${formState.local}"`;
      } else if (selectedAction === 'push') {
        const remotePath = formState.remote.endsWith('/')
          ? formState.remote
          : `${formState.remote}/`;
        command = `adb push "${formState.local}" "${remotePath}"`;
      } else if (selectedAction === 'install') {
        command = `adb install -r -t -d "${formState.apkPath}"`;
      } else if (selectedAction === 'shell') {
        command = `adb shell ${formState.command}`;
      }
    }

    setLoading(true);
    setCommandLog('');

    try {
      console.log(`执行命令:`, command);
      const response = await executeAdbCommand(command, 'adb_tool');
      if (response.stdout) {
        setCommandLog(response.stdout);
      }
      if (selectedAction === 'pull' && formState.local) {
        setLastPullPath(formState.local);
        if (autoOpenFolder) {
          try {
            await openFolderAndSelectFile(formState.local);
          } catch {
            // ignore
          }
        } else {
          setShowPullSuccessModal(true);
        }
      }
      message.success('命令执行成功');
    } catch (error) {
      console.error('ADB 命令执行失败:', error);
      message.error(`执行失败: ${error instanceof Error ? error.message : '未知错误'}`);
    } finally {
      setLoading(false);
    }
  };

  const currentBtn = actionBtnConfig[selectedAction];

  return (
    <Card
      title="ADB 工具箱"
      extra={
        <Select
          value={selectedAction}
          onChange={handleActionChange}
          style={{ width: 180 }}
          options={actionOptions}
          optionLabelProp="label"
          disabled={!canUseAdb}
        />
      }
    >
      {!hasDevice && !isDev && (
        <Alert
          message="未检测到设备"
          description="请连接Android设备后使用ADB工具"
          type="warning"
          icon={<UsbOutlined />}
          style={{ marginBottom: 16 }}
        />
      )}
      <Space direction="vertical" style={{ width: '100%' }} size="large">
        {selectedAction === 'custom' ? (
          <div>
            <FavoriteInput
              label="自定义命令"
              placeholder="例如: adb devices"
              value={customCommand}
              onChange={setCustomCommand}
              storageKey="adb_custom_command_favorites"
              disabled={!canUseAdb}
            />
          </div>
        ) : selectedAction === 'install' ? (
          <>
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              style={{
                border: isDragOver ? '2px dashed #1890ff' : '2px dashed var(--ant-color-border)',
                borderRadius: 6,
                padding: '24px 16px',
                background: isDragOver
                  ? 'var(--ant-color-primary-bg)'
                  : 'var(--ant-color-fill-quaternary)',
                transition: 'all 0.3s',
                marginBottom: 16,
                textAlign: 'center',
                cursor: 'pointer',
              }}
            >
              <InboxOutlined
                style={{ fontSize: 48, color: 'var(--ant-color-primary)', marginBottom: 8 }}
              />
              <p style={{ color: 'var(--ant-color-text)', margin: '8px 0 4px' }}>
                拖拽APK文件到此处
              </p>
              <Text type="secondary" style={{ fontSize: 12 }}>
                支持 .apk 格式
              </Text>
            </div>
            <div>
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  value={downloadUrl}
                  onChange={e => setDownloadUrl(e.target.value)}
                  placeholder="https://example.com/app.apk"
                  prefix={
                    <span style={{ minWidth: '80px', color: 'var(--ant-color-text)' }}>
                      下载链接
                    </span>
                  }
                  disabled={!canUseAdb}
                />
                <Button
                  icon={<CloudDownloadOutlined />}
                  onClick={handleDownload}
                  loading={downloading}
                  disabled={!canUseAdb}
                >
                  下载
                </Button>
              </Space.Compact>
            </div>
            <FavoriteInput
              key="apkPath"
              label="APK 路径"
              placeholder="例如: C:\\Users\\Name\\Downloads\\app.apk"
              value={formState.apkPath || ''}
              onChange={newValue => handleInputChange('apkPath', newValue)}
              storageKey="adb_apkPath_favorites"
              disabled={!canUseAdb}
              pickerMode="file"
              pickerType="native"
            />
          </>
        ) : selectedAction === 'push' ? (
          <>
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              style={{
                border: isDragOver ? '2px dashed #1890ff' : '2px dashed var(--ant-color-border)',
                borderRadius: 6,
                padding: '24px 16px',
                background: isDragOver
                  ? 'var(--ant-color-primary-bg)'
                  : 'var(--ant-color-fill-quaternary)',
                transition: 'all 0.3s',
                marginBottom: 16,
                textAlign: 'center',
                cursor: 'pointer',
              }}
            >
              <InboxOutlined
                style={{ fontSize: 48, color: 'var(--ant-color-primary)', marginBottom: 8 }}
              />
              <p style={{ color: 'var(--ant-color-text)', margin: '8px 0 4px' }}>拖拽文件到此处</p>
              <Text type="secondary" style={{ fontSize: 12 }}>
                支持任意文件格式
              </Text>
            </div>
            {currentFields.map(field => {
              const effectiveDefault = field.defaultValue;

              const pickerMode: 'file' | 'folder' | 'none' =
                field.keyName === 'local' ? 'file' : 'folder';

              const isRemoteField = field.keyName === 'remote';

              return (
                <FavoriteInput
                  key={field.keyName}
                  label={field.label}
                  placeholder={field.placeholder}
                  value={formState[field.keyName] || ''}
                  onChange={newValue => handleInputChange(field.keyName, newValue)}
                  storageKey={`adb_${field.keyName}_favorites`}
                  defaultValue={effectiveDefault}
                  disabled={!canUseAdb}
                  pickerMode={pickerMode}
                  pickerType="native"
                  pickerSource={isRemoteField ? 'remote' : 'local'}
                  onRemotePickerClick={
                    isRemoteField ? () => handleOpenRemoteFileBrowser(field.keyName) : undefined
                  }
                />
              );
            })}
          </>
        ) : (
          <>
            {currentFields.map(field => {
              const effectiveDefault =
                selectedAction === 'pull' && field.keyName === 'local'
                  ? defaultPullPath
                  : field.defaultValue;

              let pickerMode: 'file' | 'folder' | 'none' = 'none';
              let pickerType: 'native' | 'html' = 'html';
              if (selectedAction === 'pull' && field.keyName === 'local') {
                pickerMode = 'folder';
                pickerType = 'native';
              }
              if (selectedAction === 'pull' && field.keyName === 'remote') {
                pickerMode = 'file';
              }

              const isRemoteField = field.keyName === 'remote';

              return (
                <FavoriteInput
                  key={field.keyName}
                  label={field.label}
                  placeholder={field.placeholder}
                  value={formState[field.keyName] || ''}
                  onChange={newValue => handleInputChange(field.keyName, newValue)}
                  storageKey={`adb_${field.keyName}_favorites`}
                  defaultValue={effectiveDefault}
                  disabled={!canUseAdb}
                  pickerMode={pickerMode}
                  pickerType={pickerType}
                  pickerSource={isRemoteField ? 'remote' : 'local'}
                  onRemotePickerClick={
                    isRemoteField ? () => handleOpenRemoteFileBrowser(field.keyName) : undefined
                  }
                />
              );
            })}
          </>
        )}

        <Button
          type="primary"
          icon={currentBtn.icon}
          onClick={handleExecute}
          loading={loading}
          disabled={!canUseAdb}
        >
          {currentBtn.text}
        </Button>
      </Space>
      {commandLog && (
        <div
          style={{
            marginTop: 16,
            padding: 8,
            background: 'var(--ant-color-fill-quaternary)',
            borderRadius: 4,
            fontFamily: 'monospace',
            fontSize: 12,
            color: 'var(--ant-color-text)',
            maxHeight: 150,
            overflowY: 'auto',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all',
          }}
        >
          {commandLog}
        </div>
      )}
      <AdbFileBrowser
        visible={fileBrowserVisible}
        onClose={() => setFileBrowserVisible(false)}
        onSelect={handleFileBrowserSelect}
        mode={fileBrowserMode}
      />
      <Modal
        title="Pull 成功"
        open={showPullSuccessModal}
        onOk={async () => {
          try {
            await openFolderAndSelectFile(lastPullPath);
          } catch {
            message.error('打开文件夹失败');
          }
          setShowPullSuccessModal(false);
        }}
        onCancel={() => setShowPullSuccessModal(false)}
        okText="打开文件夹"
        cancelText="关闭"
        okButtonProps={{ style: { display: autoOpenFolder ? 'none' : undefined } }}
      >
        <p>文件已成功拉取到：</p>
        <p style={{ wordBreak: 'break-all', color: '#1890ff' }}>{lastPullPath}</p>
      </Modal>
    </Card>
  );
};

export default AdbToolboxPage;
