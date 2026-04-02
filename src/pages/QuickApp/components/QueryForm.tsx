import React from 'react';
import { Form, Input, Radio, Button } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import type { QueryParams } from '../types';

interface QueryFormProps {
  onQuery: (params: QueryParams) => void;
  loading?: boolean;
}

const QueryForm: React.FC<QueryFormProps> = ({ onQuery, loading = false }) => {
  const [form] = Form.useForm();

  const onFinish = (values: { packageName: string; environment: string }) => {
    onQuery({
      packageName: values.packageName,
      environment: values.environment as 'production' | 'test',
    });
  };

  return (
    <Form
      form={form}
      layout="inline"
      onFinish={onFinish}
      initialValues={{ environment: 'production' }}
      style={{ marginBottom: 24 }}
    >
      <Form.Item name="packageName" rules={[{ required: true, message: '请输入快应用包名' }]}>
        <Input placeholder="请输入快应用包名" style={{ width: 300 }} allowClear />
      </Form.Item>
      <Form.Item name="environment">
        <Radio.Group>
          <Radio.Button value="production">正式环境</Radio.Button>
          <Radio.Button value="test">测试环境</Radio.Button>
        </Radio.Group>
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" icon={<SearchOutlined />} loading={loading}>
          查询
        </Button>
      </Form.Item>
    </Form>
  );
};

export default QueryForm;
