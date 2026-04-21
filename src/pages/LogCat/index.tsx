/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, Input, message, Form, Button, Space, Checkbox } from 'antd';
import useAdbCommand from '@/hooks/useAdbCommand';
import { PlayCircleOutlined, ReloadOutlined, StopOutlined } from '@ant-design/icons';

const TAG_OPTIONS = ['CardMonitor', 'PackageFetchClient', 'CardDistribution', 'JsConsole'];

const PACKAGE_FILTER_TAGS = ['CardMonitor', 'PackageFetchClient', 'CardDistribution'];

interface NativeHostResponse {
  status: 'success' | 'error';
  type?: 'log_line' | 'process_end' | 'process_error' | 'spawn_error';
  line?: string;
  source?: 'stdout' | 'stderr';
  code?: number;
  message?: string;
}

const LogCat: React.FC = () => {
  const [selectedTags, setSelectedTags] = useState<string[]>(['CardMonitor']);
  const [packageName, setPackageName] = useState<string>('');
  const [logLines, setLogLines] = useState<string[]>([]);
  const [isLogging, setIsLogging] = useState<boolean>(false);

  const messageListenerRef = useRef<((msg: any) => void) | null>(null);
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = 0;
    }
  }, [logLines]);

  const { executeAdbCommand } = useAdbCommand();

  useEffect(() => {
    return () => {
      if (messageListenerRef.current && chrome?.runtime?.onMessage) {
        chrome.runtime.onMessage.removeListener(messageListenerRef.current);
      }
    };
  }, []);

  const shouldFilterByPackage = useCallback(
    (line: string) => {
      if (!packageName.trim()) return true;

      const hasFilterTag = PACKAGE_FILTER_TAGS.some(tag => selectedTags.includes(tag));
      if (!hasFilterTag) return true;

      const pattern = new RegExp(`(${PACKAGE_FILTER_TAGS.join('|')}).*${packageName}`);
      return pattern.test(line);
    },
    [packageName, selectedTags]
  );

  const handleStartLogcat = async () => {
    if (selectedTags.length === 0) {
      message.warning('请至少选择一个 TAG');
      return;
    }

    try {
      setIsLogging(true);
      setLogLines([]);

      if (messageListenerRef.current && chrome?.runtime?.onMessage) {
        chrome.runtime.onMessage.removeListener(messageListenerRef.current);
      }

      messageListenerRef.current = (msg: any) => {
        if (msg.type === 'ADB_LOG_LINE' && msg.category === 'logcat' && msg.data) {
          const data: NativeHostResponse = msg.data;

          if (data.type === 'log_line' && data.line) {
            if (shouldFilterByPackage(data.line)) {
              setLogLines(prev => {
                const newLines = [...prev, data.line!];
                if (newLines.length > 2000) {
                  return newLines.slice(newLines.length - 2000);
                }
                return newLines;
              });
            }
          } else if (data.type === 'process_end') {
            message.info('日志抓取已结束');
            setIsLogging(false);
          }
        }
      };

      chrome.runtime.onMessage.addListener(messageListenerRef.current);

      const tagsStr = selectedTags.join(' ');
      const cmd = `adb shell logcat -s ${tagsStr}`;
      executeAdbCommand(cmd, 'logcat').catch(err => {
        console.error('命令执行失败:', err);
        message.error('发送命令失败');
        setIsLogging(false);
      });

      message.success('开始抓取日志');
    } catch (e: any) {
      console.error(e);
      message.error(e.message || '启动失败');
      setIsLogging(false);
    }
  };

  const handleStopLogcat = () => {
    if (messageListenerRef.current && chrome?.runtime?.onMessage) {
      chrome.runtime.onMessage.removeListener(messageListenerRef.current);
    }
    setIsLogging(false);
    message.warning('已停止抓取');
  };

  const handleClearLog = () => {
    setLogLines([]);
  };

  return (
    <Card
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      extra={
        <Form layout="inline">
          <Form.Item label="TAG">
            <Checkbox.Group
              value={selectedTags}
              onChange={(checked: string[]) => setSelectedTags(checked)}
              options={TAG_OPTIONS.map(tag => ({ label: tag, value: tag }))}
              disabled={isLogging}
            />
          </Form.Item>
          <Form.Item label="包名">
            <Input
              value={packageName}
              onChange={e => setPackageName(e.target.value)}
              placeholder="过滤包名"
              style={{ width: 200 }}
              disabled={isLogging}
            />
          </Form.Item>
          <Form.Item>
            <Space>
              {!isLogging ? (
                <Button type="primary" icon={<PlayCircleOutlined />} onClick={handleStartLogcat}>
                  开始
                </Button>
              ) : (
                <Button danger icon={<StopOutlined />} onClick={handleStopLogcat}>
                  停止
                </Button>
              )}
              <Button icon={<ReloadOutlined />} onClick={handleClearLog}>
                清空
              </Button>
            </Space>
          </Form.Item>
        </Form>
      }
    >
      <div
        ref={logContainerRef}
        style={{
          height: 500,
          overflowY: 'auto',
          background: 'var(--ant-color-bg-layout)',
          color: 'var(--ant-color-text)',
          padding: '10px',
          fontFamily: '"Fira Code", "Consolas", monospace',
          fontSize: '12px',
          borderRadius: '4px',
          border: '1px solid var(--ant-color-border)',
        }}
      >
        {logLines.length === 0 ? (
          <div
            style={{
              color: 'var(--ant-color-text-tertiary)',
              textAlign: 'center',
              marginTop: '50px',
            }}
          >
            等待日志数据...
          </div>
        ) : (
          logLines
            .slice()
            .reverse()
            .map((line, i) => {
              const realIndex = logLines.length - i;
              return (
                <div
                  key={i}
                  style={{
                    borderBottom: '1px solid var(--ant-color-border-secondary)',
                    padding: '2px 0',
                    display: 'flex',
                  }}
                >
                  <span
                    style={{
                      color: 'var(--ant-color-text-tertiary)',
                      marginRight: '10px',
                      userSelect: 'none',
                      minWidth: '40px',
                    }}
                  >
                    {realIndex}
                  </span>
                  <span style={{ wordBreak: 'break-all' }}>{line}</span>
                </div>
              );
            })
        )}
      </div>
    </Card>
  );
};

export default LogCat;
