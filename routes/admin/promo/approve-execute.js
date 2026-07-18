const { loadPromoRequest } = require('./shared');

async function executePromoApproval(pool, addExp, requestId, expReward, adminNote) {
  const request = await loadPromoRequest(pool, requestId);
  if (!request) {
    return { ok: false, status: 404, message: 'Promo request not found' };
  }
  if (String(request.status || '').toLowerCase() !== 'pending') {
    return { ok: false, status: 400, message: 'Request already processed' };
  }

  await pool.query(
    `UPDATE promo_requests
     SET status = 'approved',
         exp_reward = ?,
         admin_note = ?,
         updated_at = NOW()
     WHERE id = ?`,
    [expReward, adminNote || '', requestId]
  );

  await addExp(request.user_id, 'promo_reward', expReward, `promo reward +${expReward}`);
  await pool.query(
    'INSERT INTO notifications (user_id, type, content, related_id) VALUES (?, ?, ?, ?)',
    [
      request.user_id,
      'promo_approved',
      `Promo request approved. Earned exp +${expReward}${adminNote ? `, note: ${adminNote}` : ''}`,
      requestId
    ]
  );

  return { ok: true };
}

module.exports = {
  executePromoApproval
};
