import React, { useEffect } from 'react';
import { Layout as AntLayout, Menu, Select, Tooltip } from 'antd';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
  SunOutlined,
  MoonOutlined,
  LaptopOutlined,
  AppstoreOutlined,
  ToolOutlined,
  FileTextOutlined,
  UsbOutlined,
  WarningOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectThemeMode, selectCurrentTheme, setThemeMode } from '@/store/themeSlice';
import { selectDevices, selectHasDevice } from '@/store/deviceSlice';
import useDeviceDetection from '@/hooks/useDeviceDetection';

const { Header, Sider, Content } = AntLayout;

const Layout: React.FC = () => {
  const location = useLocation();
  const currentPath = location.pathname;
  const dispatch = useAppDispatch();
  const themeMode = useAppSelector(selectThemeMode);
  const currentTheme = useAppSelector(selectCurrentTheme);
  const isDark = currentTheme === 'dark';
  const devices = useAppSelector(selectDevices);
  const hasDevice = useAppSelector(selectHasDevice);
  const { detectDevices } = useDeviceDetection();

  useEffect(() => {
    const interval = setInterval(() => {
      detectDevices();
    }, 10000);

    return () => clearInterval(interval);
  }, [detectDevices]);

  const menuItems = [
    {
      key: '/quickapp',
      icon: <AppstoreOutlined />,
      label: <Link to="/quickapp">快应用</Link>,
    },
    {
      key: '/adbtool',
      icon: <ToolOutlined />,
      label: <Link to="/adbtool">ADB工具</Link>,
    },
    {
      key: '/logcat',
      icon: <FileTextOutlined />,
      label: <Link to="/logcat">日志抓取</Link>,
    },
    {
      key: '/settings',
      icon: <SettingOutlined />,
      label: <Link to="/settings">设置</Link>,
    },
  ];

  const themeOptions = [
    { label: '跟随系统', value: 'system', icon: <LaptopOutlined /> },
    { label: '亮色', value: 'light', icon: <SunOutlined /> },
    { label: '暗色', value: 'dark', icon: <MoonOutlined /> },
  ];

  const deviceOptions = hasDevice
    ? devices.map((device: string) => ({
        label: device,
        value: device,
        icon: <UsbOutlined style={{ color: '#52c41a' }} />,
      }))
    : [
        {
          label: '未检测到设备',
          value: 'no_device',
          icon: <WarningOutlined style={{ color: '#faad14' }} />,
          disabled: true,
        },
      ];

  return (
    <AntLayout style={{ minHeight: '100vh' }}>
      <Sider theme={isDark ? 'dark' : 'light'}>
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
            background: isDark ? '#141414' : '#ffffff',
            color: isDark ? '#ffffff' : '#000000d9',
            height: 64,
            lineHeight: '64px',
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 'bold' }}>后台管理系统</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Tooltip
              title={
                import.meta.env.DEV
                  ? '开发模式：ADB工具可用'
                  : hasDevice
                    ? '已连接设备'
                    : '未检测到设备，ADB工具将不可用'
              }
            >
              <Select
                value={hasDevice && devices.length > 0 ? devices[0] : 'no_device'}
                style={{ width: 200 }}
                options={deviceOptions}
                optionLabelProp="label"
                disabled={!hasDevice && !import.meta.env.DEV}
                suffixIcon={
                  hasDevice || import.meta.env.DEV ? (
                    <UsbOutlined style={{ color: '#52c41a' }} />
                  ) : (
                    <WarningOutlined style={{ color: '#faad14' }} />
                  )
                }
              />
            </Tooltip>
            <Select
              value={themeMode}
              onChange={value => dispatch(setThemeMode(value))}
              style={{ width: 120 }}
              options={themeOptions}
              optionLabelProp="label"
            />
          </div>
        </Header>
        <Content style={{ padding: 16, borderRadius: 8, overflow: 'hidden' }}>
          <Outlet />
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
