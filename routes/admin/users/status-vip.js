function normalizeAdminUserVipRequest(body = {}) {
  return Boolean(body && (body.is_vip === true || body.is_vip === 'true' || body.is_vip === 1 || body.is_vip === '1'));
}

async function handleAdminUserVipStatus(pool, req, isVip) {
  await pool.query(
    'UPDATE users SET is_vip = ?, vip_expires_at = ? WHERE id = ?',
    [isVip ? 1 : 0, null, req.params.id]
  );

  return {
    success: true,
    message: isVip ? 'VIP enabled' : 'VIP disabled'
  };
}

module.exports = {
  normalizeAdminUserVipRequest,
  handleAdminUserVipStatus
};
