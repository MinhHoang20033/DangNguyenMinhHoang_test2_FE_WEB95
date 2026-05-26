import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Input,
  Pagination,
  Space,
  Table,
  Tag,
  message,
} from 'antd';
import {
  EyeOutlined,
  ReloadOutlined,
  SearchOutlined,
  UserAddOutlined,
} from '@ant-design/icons';
import { fetchTeachers } from '../api/teachers';
import TeacherAvatar from '../components/TeacherAvatar';
import TeacherFormDrawer from '../components/TeacherFormDrawer';

function TeachersPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchTeachers({ page, limit });
      setData(res.data.data || []);
      setTotal(res.data.pagination?.total || 0);
    } catch {
      message.error('Không tải được danh sách giáo viên');
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return data;
    return data.filter(
      (item) =>
        item.name?.toLowerCase().includes(keyword) ||
        item.email?.toLowerCase().includes(keyword) ||
        item.code?.includes(keyword) ||
        item.phoneNumber?.includes(keyword)
    );
  }, [data, search]);

  const columns = [
    {
      title: 'Mã',
      dataIndex: 'code',
      width: 120,
    },
    {
      title: 'Giáo viên',
      key: 'teacher',
      render: (_, record) => (
        <div className="teacher-cell">
          <TeacherAvatar src={record.avatar} seed={record._id || record.name} size={48} />
          <div className="teacher-meta">
            <div className="name">{record.name}</div>
            <div className="email">{record.email}</div>
            <div className="phone">{record.phoneNumber}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Trình độ (cao nhất)',
      key: 'degree',
      render: (_, record) => {
        const d = record.highestDegree;
        if (!d) return 'N/A';
        return (
          <div className="degree-cell">
            <div>
              <strong>Bậc:</strong> {d.type}
            </div>
            <div>
              <strong>Chuyên ngành:</strong> {d.major}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Bộ môn',
      key: 'department',
      render: () => <span style={{ color: '#bfbfbf' }}>N/A</span>,
    },
    {
      title: 'TT Công tác',
      dataIndex: 'positions',
      render: (positions) => positions?.join(', ') || '—',
    },
    {
      title: 'Địa chỉ',
      dataIndex: 'address',
      ellipsis: true,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      width: 140,
      render: (active) => (
        <Tag color={active ? 'green' : 'default'}>
          {active ? 'Đang công tác' : 'Ngừng công tác'}
        </Tag>
      ),
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 120,
      render: () => (
        <Button type="text" icon={<EyeOutlined />}>
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <div className="page-card">
      <div className="page-toolbar">
        <Space>
          <Input
            prefix={<SearchOutlined />}
            placeholder="Tìm kiếm thông tin"
            allowClear
            style={{ width: 260 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button icon={<ReloadOutlined />} onClick={loadTeachers}>
            Tải lại
          </Button>
          <Button type="primary" icon={<UserAddOutlined />} onClick={() => setDrawerOpen(true)}>
            Tạo mới
          </Button>
        </Space>
      </div>

      <Table
        className="teachers-table"
        rowKey="_id"
        columns={columns}
        dataSource={filteredData}
        loading={loading}
        pagination={false}
      />

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
        <Space size="large">
          <span>Tổng: {total}</span>
          <Pagination
            current={page}
            pageSize={limit}
            total={total}
            showSizeChanger
            pageSizeOptions={[5, 10, 20, 50, 100]}
            onChange={(p, size) => {
              setPage(p);
              setLimit(size);
            }}
          />
        </Space>
      </div>

      <TeacherFormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onSuccess={() => {
          setPage(1);
          loadTeachers();
        }}
      />
    </div>
  );
}

export default TeachersPage;
