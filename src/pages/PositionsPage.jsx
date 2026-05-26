import { useCallback, useEffect, useState } from 'react';
import { Button, Space, Table, Tag, message } from 'antd';
import { PlusOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { fetchTeacherPositions } from '../api/teacherPositions';
import PositionFormDrawer from '../components/PositionFormDrawer';

function PositionsPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loadPositions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchTeacherPositions();
      setData(res.data.data || []);
    } catch {
      message.error('Không tải được danh sách vị trí');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPositions();
  }, [loadPositions]);

  const columns = [
    {
      title: 'STT',
      width: 70,
      render: (_, __, index) => index + 1,
    },
    { title: 'Mã', dataIndex: 'code', width: 100 },
    { title: 'Tên', dataIndex: 'name' },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      width: 130,
      render: (active) => (
        <Tag color={active ? 'green' : 'default'}>{active ? 'Hoạt động' : 'Ngừng'}</Tag>
      ),
    },
    { title: 'Mô tả', dataIndex: 'des', ellipsis: true },
    {
      title: '',
      width: 60,
      render: () => <Button type="text" icon={<SettingOutlined />} />,
    },
  ];

  return (
    <div className="page-card">
      <div className="page-toolbar">
        <Space>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setDrawerOpen(true)}>
            Tạo
          </Button>
          <Button icon={<ReloadOutlined />} onClick={loadPositions}>
            Làm mới
          </Button>
        </Space>
      </div>

      <Table
        className="positions-table"
        rowKey="_id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={false}
      />

      <PositionFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSuccess={loadPositions}
      />
    </div>
  );
}

export default PositionsPage;
