import React from 'react';
import { Layout as AntLayout, Menu, Select } from 'antd';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { SunOutlined, MoonOutlined, LaptopOutlined, AppstoreOutlined } from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectThemeMode, setThemeMode } from '@/store/themeSlice';

const { Header, Sider, Content } = AntLayout;

const Layout: React.FC = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(selectThemeMode);

  const menuItems = [
    {
      key: '/quickapp',
      icon: <AppstoreOutlined />,
      label: <Link to="/quickapp">快应用</Link>,
    },
  ];

  const themeOptions = [
    { label: '跟随系统', value: 'system', icon: <LaptopOutlined /> },
    { label: '亮色', value: 'light', icon: <SunOutlined /> },
    { label: '暗色', value: 'dark', icon: <MoonOutlined /> },
  ];

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider theme={themeMode === 'dark' ? 'dark' : 'light'}>
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            fontWeight: 'bold',
          }}
        >
          后台管理系统
        </div>
        <Menu
          mode="inline"
          selectedKeys={[currentPath]}
          items={menuItems}
          style={{ height: '100%', borderRight: 0 }}
        />
      </Sider>
      <AntLayout>
        <Header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '0 24px',
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 'bold' }}>后台管理系统</div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Select
              defaultValue={themeMode}
              onChange={value => dispatch(setThemeMode(value))}
              style={{ width: 120 }}
              options={themeOptions}
              optionLabelProp="label"
            />
          </div>
        </Header>
        <Content style={{ padding: 24, margin: 16, borderRadius: 8, overflow: 'hidden' }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
