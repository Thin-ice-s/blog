async function loadHotAnnouncements(pool) {
  const [announcements] = await pool.query(
    "SELECT id, title, content, created_at FROM announcements WHERE is_active = 1 ORDER BY created_at DESC LIMIT 5"
  );
  return announcements || [];
}

module.exports = {
  loadHotAnnouncements
};
