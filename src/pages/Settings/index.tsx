import React from 'react';
import { Form, Input, Button, Select, Switch } from 'antd';

const Settings: React.FC = () => {
  const [form] = Form.useForm();

  const onFinish = (values: { siteName: string; theme: string; enableNotifications: boolean }) => {
    console.log('Success:', values);
  };

  return (
    <div>
      <h1>系统设置</h1>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{
          siteName: '后台管理系统',
          theme: 'light',
          enableNotifications: true,
        }}
      >
        <Form.Item
          name="siteName"
          label="网站名称"
          rules={[{ required: true, message: '请输入网站名称' }]}
        >
          <Input />
        </Form.Item>

        <Form.Item name="theme" label="主题" rules={[{ required: true, message: '请选择主题' }]}>
          <Select
            options={[
              { value: 'light', label: '浅色' },
              { value: 'dark', label: '深色' },
            ]}
          />
        </Form.Item>

        <Form.Item name="enableNotifications" label="启用通知" valuePropName="checked">
          <Switch />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">
            保存设置
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
};

export default Settings;
