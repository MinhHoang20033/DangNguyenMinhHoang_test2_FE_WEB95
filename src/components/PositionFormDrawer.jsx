import { useEffect, useState } from 'react';
import { Button, Drawer, Form, Input, Segmented, message } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import { createTeacherPosition } from '../api/teacherPositions';

function PositionFormDrawer({ open, onClose, onSuccess }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      form.resetFields();
      form.setFieldsValue({ isActive: 'active' });
    }
  }, [open, form]);

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      await createTeacherPosition({
        code: values.code,
        name: values.name,
        des: values.des,
        isActive: values.isActive === 'active',
      });
      message.success('Tạo vị trí công tác thành công');
      onSuccess?.();
      onClose();
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể tạo vị trí');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      title="Vị trí công tác"
      width={480}
      open={open}
      onClose={onClose}
      destroyOnClose
      footer={
        <div className="drawer-footer">
          <Button icon={<SaveOutlined />} loading={loading} onClick={handleSubmit}>
            Lưu
          </Button>
        </div>
      }
    >
      <Form form={form} layout="vertical" initialValues={{ isActive: 'active' }}>
        <Form.Item name="code" label="Mã" rules={[{ required: true, message: 'Nhập mã' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="name" label="Tên" rules={[{ required: true, message: 'Nhập tên' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="des" label="Mô tả" rules={[{ required: true, message: 'Nhập mô tả' }]}>
          <Input.TextArea rows={4} />
        </Form.Item>
        <Form.Item name="isActive" label="Trạng thái" rules={[{ required: true }]}>
          <Segmented
            options={[
              { label: 'Hoạt động', value: 'active' },
              { label: 'Ngừng', value: 'inactive' },
            ]}
          />
        </Form.Item>
      </Form>
    </Drawer>
  );
}

export default PositionFormDrawer;
