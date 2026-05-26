/** Avatar mặc định — dùng PNG để hiển thị đúng trong Ant Design Avatar (tránh SVG bị méo) */
export const getDefaultAvatarUrl = (seed = 'default') =>
  `https://api.dicebear.com/7.x/avataaars/png?seed=${encodeURIComponent(String(seed))}&size=96`;
