import React, { useEffect } from 'react';
import { Card, Form, Input, Switch, Button, message } from 'antd';
import { FolderAddOutlined, SaveOutlined } from '@ant-design/icons';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { selectSettings, setSettings } from '@/store/settingsSlice';
import useFilePicker from '@/hooks/useFilePicker';

const Settings: React.FC = () => {
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectSettings);
  const [form] = Form.useForm();
  const { openPicker } = useFilePicker();

  useEffect(() => {
    form.setFieldsValue(settings);
  }, [settings, form]);

  const handleSave = () => {
    form.validateFields().then(values => {
      dispatch(setSettings(values));
      message.success('设置已保存');
    });
  };

  const handleSelectFolder = async () => {
    try {
      const selectedPath = await openPicker('folder');
      if (selectedPath) {
        form.setFieldValue('pullLocalPath', selectedPath);
      }
    } catch (error) {
      message.error(`选择文件夹失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  };

  return (
    <Card title="设置" style={{ maxWidth: 600 }}>
      <Form form={form} layout="vertical" initialValues={settings} style={{ marginTop: 16 }}>
        <Form.Item
          label="Pull 本地默认存放路径"
          name="pullLocalPath"
          rules={[{ required: true, message: '请输入本地存放路径' }]}
        >
          <Input
            placeholder="例如: D:\barry\Pictures"
            suffix={
              <Button
                type="text"
                size="small"
                icon={<FolderAddOutlined />}
                onClick={handleSelectFolder}
                title="选择文件夹"
                style={{ padding: '0 4px' }}
              />
            }
          />
        </Form.Item>

        <Form.Item label="Pull 完成后自动打开文件夹" name="autoOpenFolder" valuePropName="checked">
          <Switch />
        </Form.Item>

        <Form.Item>
          <Button type="primary" icon={<SaveOutlined />} onClick={handleSave}>
            保存设置
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
};

export default Settings;
