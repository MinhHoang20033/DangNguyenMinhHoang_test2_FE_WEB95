import { useEffect, useMemo, useState } from 'react';
import { Avatar } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { getDefaultAvatarUrl } from '../constants/avatar';

function TeacherAvatar({ src, seed, size = 48 }) {
  const fallback = useMemo(() => getDefaultAvatarUrl(seed), [seed]);
  const [imgSrc, setImgSrc] = useState(() => src?.trim() || fallback);

  useEffect(() => {
    setImgSrc(src?.trim() || fallback);
  }, [src, fallback]);

  return (
    <Avatar
      size={size}
      src={imgSrc}
      icon={<UserOutlined />}
      className="teacher-list-avatar"
      onError={() => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        }
        return false;
      }}
    />
  );
}

export default TeacherAvatar;
