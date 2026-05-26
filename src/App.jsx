import { Layout, Menu } from 'antd';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  TeamOutlined,
  SolutionOutlined,
} from '@ant-design/icons';
import TeachersPage from './pages/TeachersPage';
import PositionsPage from './pages/PositionsPage';


const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/teachers', icon: <TeamOutlined />, label: <Link to="/teachers">Danh sách giáo viên</Link> },
  {
    key: '/positions',
    icon: <SolutionOutlined />,
    label: <Link to="/positions">Vị trí công tác</Link>,
  },
];

function AppShell() {
  const location = useLocation();

  return (
    <Layout className="app-layout">
      <Sider width={240} theme="light" className="app-sider">
        <div className="app-sider-title">Quản lý giáo viên</div>
        <Menu mode="inline" selectedKeys={[location.pathname]} items={menuItems} />
      </Sider>
      <Layout>
        <Header className="app-header">
          <span className="app-logo">Hệ thống quản lý thông tin giáo viên</span>
        </Header>
        <Content className="app-content">
          <Routes>
            <Route path="/" element={<Navigate to="/teachers" replace />} />
            <Route path="/teachers" element={<TeachersPage />} />
            <Route path="/positions" element={<PositionsPage />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
