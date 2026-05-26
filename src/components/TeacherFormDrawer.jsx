import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Button,
  Checkbox,
  DatePicker,
  Divider,
  Drawer,
  Empty,
  Form,
  Input,
  Select,
  message,
} from 'antd';
import {
  CloudUploadOutlined,
  DeleteOutlined,
  PlusOutlined,
  SaveOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { createTeacher } from '../api/teachers';
import { fetchTeacherPositions } from '../api/teacherPositions';
import { getDefaultAvatarUrl } from '../constants/avatar';
import { DEGREE_TYPES } from '../constants/degreeTypes';
import '../styles/teacher-drawer.css';

const defaultAvatar = getDefaultAvatarUrl('teacher');

const emptyDegreeRow = () => ({
  key: Date.now() + Math.random(),
  type: undefined,
  school: '',
  major: '',
  year: '',
  isGraduated: false,
});

function TeacherFormDrawer({ open, onClose, onSuccess }) {
  const [form] = Form.useForm();
  const [positions, setPositions] = useState([]);
  const [degrees, setDegrees] = useState([]);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(defaultAvatar);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const displayAvatar =
    avatarLoadFailed || !avatarPreview ? defaultAvatar : avatarPreview;

  useEffect(() => {
    if (open) {
      fetchTeacherPositions().then((res) => setPositions(res.data.data || []));
      form.resetFields();
      setDegrees([]);
      setAvatarFile(null);
      setAvatarPreview(defaultAvatar);
      setAvatarLoadFailed(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [open, form]);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setAvatarLoadFailed(false);
  };

  const addDegreeRow = () => {
    setDegrees((prev) => [...prev, emptyDegreeRow()]);
  };

  const updateDegree = (key, field, value) => {
    setDegrees((prev) =>
      prev.map((d) => (d.key === key ? { ...d, [field]: value } : d))
    );
  };

  const removeDegree = (key) => {
    setDegrees((prev) => prev.filter((d) => d.key !== key));
  };

  const validateDegrees = () => {
    const filled = degrees.filter((d) => d.type || d.school || d.major || d.year);
    for (const row of filled) {
      if (!row.type || !row.school || !row.major) {
        message.warning('Vui lòng điền đủ Bậc, Trường, Chuyên ngành cho từng học vị');
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (!validateDegrees()) return;

      setLoading(true);

      const degreePayload = degrees
        .filter((d) => d.type && d.school && d.major)
        .map(({ type, school, major, year, isGraduated }) => ({
          type,
          school,
          major,
          year: year ? Number(year) : undefined,
          isGraduated: Boolean(isGraduated),
        }));

      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('email', values.email);
      formData.append('phoneNumber', values.phoneNumber || '');
      formData.append('address', values.address || '');
      formData.append('identity', values.identity || '');
      formData.append('dob', values.dob ? values.dob.toISOString() : '');
      formData.append('isActive', 'true');
      formData.append(
        'teacherPositionsId',
        JSON.stringify(values.teacherPositionsId || [])
      );
      formData.append('degrees', JSON.stringify(degreePayload));

      if (avatarFile) {
        formData.append('avatar', avatarFile);
      }

      await createTeacher(formData);
      message.success('Lưu thông tin GV thành công!');
      onSuccess?.();
      onClose();
    } catch (err) {
      message.error(err.response?.data?.message || 'Thất bại! Không thể lưu giáo viên');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      title="Tạo thông tin giáo viên"
      width={860}
      open={open}
      onClose={onClose}
      destroyOnClose
      placement="right"
      className="teacher-drawer"
      closable
      footer={
        <div className="drawer-footer">
          <Button
            className="teacher-drawer-save"
            icon={<SaveOutlined />}
            loading={loading}
            onClick={handleSubmit}
          >
            Lưu
          </Button>
        </div>
      }
    >
      <Form form={form} layout="vertical" requiredMark className="teacher-drawer-form">
        {/* Hàng trên: Avatar + Upload | Thông tin cá nhân */}
        <div className="teacher-drawer-top">
          <div className="teacher-drawer-profile">
            <Avatar
              size={80}
              src={displayAvatar}
              icon={<UserOutlined />}
              className="teacher-drawer-avatar"
              onError={() => {
                setAvatarLoadFailed(true);
                return false;
              }}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="teacher-drawer-file-input"
              onChange={handleAvatarChange}
              tabIndex={-1}
              aria-hidden
            />
            <button
              type="button"
              className="teacher-drawer-upload"
              onClick={() => fileInputRef.current?.click()}
            >
              <CloudUploadOutlined className="teacher-drawer-upload-icon" />
              <span className="teacher-drawer-upload-text">Upload file</span>
              <span className="teacher-drawer-upload-link">Chọn ảnh</span>
            </button>
          </div>

          <div className="teacher-drawer-personal">
            <Divider plain className="teacher-drawer-divider">
              Thông tin cá nhân
            </Divider>
            <div className="teacher-drawer-grid">
              <Form.Item
                name="name"
                label="Họ và tên"
                rules={[{ required: true, message: 'Nhập họ tên' }]}
              >
                <Input placeholder="VD: Nguyễn Văn A" />
              </Form.Item>
              <Form.Item
                name="dob"
                label="Ngày sinh"
                rules={[{ required: true, message: 'Chọn ngày sinh' }]}
              >
                <DatePicker
                  style={{ width: '100%' }}
                  placeholder="Chọn ngày sinh"
                  format="DD/MM/YYYY"
                />
              </Form.Item>
              <Form.Item
                name="phoneNumber"
                label="Số điện thoại"
                rules={[{ required: true, message: 'Nhập SĐT' }]}
              >
                <Input placeholder="Nhập số điện thoại" />
              </Form.Item>
              <Form.Item
                name="email"
                label="Email"
                rules={[
                  { required: true, message: 'Nhập email' },
                  { type: 'email', message: 'Email không hợp lệ' },
                ]}
              >
                <Input placeholder="example@school.edu.vn" />
              </Form.Item>
              <Form.Item
                name="identity"
                label="Số CCCD"
                rules={[{ required: true, message: 'Nhập CCCD' }]}
              >
                <Input placeholder="Nhập số CCCD" />
              </Form.Item>
              <Form.Item
                name="address"
                label="Địa chỉ"
                rules={[{ required: true, message: 'Nhập địa chỉ' }]}
              >
                <Input placeholder="Địa chỉ thường trú" />
              </Form.Item>
            </div>
          </div>
        </div>

        <Divider plain className="teacher-drawer-divider">
          Thông tin công tác
        </Divider>

        <Form.Item
          name="teacherPositionsId"
          label="Vị trí công tác"
          rules={[{ required: true, message: 'Chọn vị trí công tác' }]}
          className="teacher-drawer-position"
        >
          <Select
            mode="multiple"
            placeholder="Chọn các vị trí công tác"
            optionFilterProp="label"
            options={positions.map((p) => ({
              value: p._id,
              label: `${p.code} - ${p.name}`,
            }))}
          />
        </Form.Item>

        {/* Học vị */}
        <div className="teacher-drawer-degree">
          <div className="teacher-drawer-degree-head">
            <Divider plain className="teacher-drawer-divider teacher-drawer-divider--degree">
              Học vị
            </Divider>
            <Button size="small" icon={<PlusOutlined />} onClick={addDegreeRow}>
              Thêm
            </Button>
          </div>

          <div className="teacher-degree-table">
            <div className="teacher-degree-thead">
              <span>Bậc</span>
              <span>Trường</span>
              <span>Chuyên ngành</span>
              <span>Trạng thái</span>
              <span>Tốt nghiệp</span>
              <span className="teacher-degree-col-action" />
            </div>

            {degrees.length === 0 ? (
              <div className="teacher-degree-empty">
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Trống" />
              </div>
            ) : (
              degrees.map((row) => (
                <div className="teacher-degree-trow" key={row.key}>
                  <Select
                    placeholder="Chọn bậc"
                    value={row.type}
                    options={DEGREE_TYPES}
                    onChange={(v) => updateDegree(row.key, 'type', v)}
                  />
                  <Input
                    placeholder="Trường theo học"
                    value={row.school}
                    onChange={(e) => updateDegree(row.key, 'school', e.target.value)}
                  />
                  <Input 
                    placeholder="Chuyên ngành"
                    value={row.major}
                    onChange={(e) => updateDegree(row.key, 'major', e.target.value)}
                  />
                  <Checkbox
                    checked={row.isGraduated}
                    onChange={(e) => updateDegree(row.key, 'isGraduated', e.target.checked)}
                  >
                    Hoàn thành
                  </Checkbox>
                  <Input
                    placeholder="Năm"
                    type="number"
                    value={row.year}
                    onChange={(e) => updateDegree(row.key, 'year', e.target.value)}
                  />
                  <Button
                    type="text"
                    className="teacher-degree-delete"
                    icon={<DeleteOutlined />}
                    onClick={() => removeDegree(row.key)}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </Form>
    </Drawer>
  );
}

export default TeacherFormDrawer;
