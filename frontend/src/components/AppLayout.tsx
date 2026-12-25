import { Layout, Menu, Button, Space, Typography } from 'antd'
import {
  TeamOutlined, BarChartOutlined, SettingOutlined, LogoutOutlined,
  CalendarOutlined, MedicineBoxOutlined,
} from '@ant-design/icons'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../api'

const { Header, Sider, Content } = Layout
const { Text } = Typography

export default function AppLayout() {
  const nav = useNavigate()
  const loc = useLocation()
  const [me, setMe] = useState<any>(null)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    api.get('/auth/me/').then((r) => setMe(r.data)).catch(() => {})
  }, [])

  const logout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    nav('/login')
  }

  const selectedKey = loc.pathname.startsWith('/reports')
  ? 'reports'
  : loc.pathname.startsWith('/schedule')
    ? 'schedule'
    : loc.pathname.startsWith('/medications')
      ? 'medications'
      : loc.pathname.startsWith('/patients')
        ? 'patients'
        : ''

  return (
    <Layout style={{ height: '100vh', overflow: 'hidden' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="dark"
        style={{ height: '100vh', overflow: 'auto' }}
      >
        <div style={{ color: '#fff', padding: 16, fontWeight: 700, fontSize: 16 }}>
          {collapsed ? 'OR' : 'Onco Registry'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={[
            { key: 'patients', icon: <TeamOutlined />, label: 'Patients', onClick: () => nav('/patients') },
            { key: 'schedule', icon: <CalendarOutlined />, label: 'Schedule', onClick: () => nav('/schedule') },
            { key: 'reports', icon: <BarChartOutlined />, label: 'Reports', onClick: () => nav('/reports') },
            { key: 'medications', icon: <MedicineBoxOutlined />, label: 'Medications', onClick: () => nav('/medications') },
            { key: 'admin', icon: <SettingOutlined />, label: 'Admin', onClick: () => window.open('/admin/', '_blank') },
          ]}
        />
      </Sider>
      <Layout style={{ height: '100vh', overflow: 'hidden' }}>
        <Header
          style={{
            background: '#fff',
            padding: '0 16px',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            borderBottom: '1px solid #f0f0f0',
            position: 'sticky',
            top: 0,
            zIndex: 10,
            height: 56,
            lineHeight: '56px',
          }}
        >
          <Space>
            {me && <Text type="secondary">{me.username}{me.role ? ` (${me.role})` : ''}</Text>}
            <Button icon={<LogoutOutlined />} onClick={logout}>Log out</Button>
          </Space>
        </Header>
        <Content
          style={{
            padding: 16,
            overflow: 'auto',
            height: 'calc(100vh - 56px)',
            background: '#f5f5f5',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}