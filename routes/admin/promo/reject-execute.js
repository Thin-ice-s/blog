const { loadPromoRequest } = require('./shared');

async function executePromoRejection(pool, requestId, adminNote) {
  const request = await loadPromoRequest(pool, requestId);
  if (!request) {
    return { ok: false, status: 404, message: 'Promo request not found' };
  }
  if (String(request.status || '').toLowerCase() !== 'pending') {
    return { ok: false, status: 400, message: 'Request already processed' };
  }

  await pool.query(
    `UPDATE promo_requests
     SET status = 'rejected',
         exp_reward = 0,
         admin_note = ?,
         updated_at = NOW()
     WHERE id = ?`,
    [adminNote, requestId]
  );

  await pool.query(
    'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
    [
      request.user_id,
      'promo_rejected',
      `Promo request rejected. Note: ${adminNote}`,
      requestId
    ]
  );

  return { ok: true };
}

module.exports = {
  executePromoRejection
};
