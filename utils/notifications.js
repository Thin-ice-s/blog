async function notifyUsersById(db, userIds, type, content, relatedId = null) {
  const ids = Array.from(new Set((Array.isArray(userIds) ? userIds : [userIds])
    .map(id => Number(id))
    .filter(id => Number.isFinite(id) && id > 0)));
  if (ids.length === 0) return 0;

  const queryTarget = db && typeof db.query === 'function' ? db : null;
  if (!queryTarget) return 0;

  const values = ids.map(userId => [userId, type, content, relatedId]);
  await queryTarget.query(
    'INSERT INTO notifications (user_id, type, content, related_id) VALUES ?',
    [values]
  );
  return ids.length;
}

async function notifyAdmins(db, type, content, relatedId = null) {
  const queryTarget = db && typeof db.query === 'function' ? db : null;
  if (!queryTarget) return;

  const [admins] = await queryTarget.query("SELECT id FROM users WHERE role = 'admin'");
  if (!admins || admins.length === 0) return;

  const values = admins.map(admin => [admin.id, type, content, relatedId]);
  await queryTarget.query(
    'INSERT INTO notifications (user_id, type, content, related_id) VALUES ?',
    [values]
  );
}

function getNotificationTargetUrl(notification, currentUser = null) {
  if (!notification) return '';

  const type = String(notification.type || '').toLowerCase();
  const relatedId = Number(notification.related_id);
  const hasRelatedId = Number.isFinite(relatedId) && relatedId > 0;
  const postUrl = hasRelatedId ? `/post/${relatedId}` : '';
  const isAdmin = String(currentUser?.role || '') === 'admin';

  if (['like', 'comment', 'reply', 'mention', 'tip', 'post_approved', 'post_auto_approved', 'post_rejected', 'post_hidden', 'post_deleted'].includes(type)) {
    return postUrl;
  }

  if (type === 'message') {
    return hasRelatedId ? `/messages?user=${relatedId}` : '/messages';
  }

  if (type === 'follow') {
    return '/followers';
  }

  if (['post_review', 'post_violation', 'post_report'].includes(type)) {
    return isAdmin ? '/admin/posts' : postUrl;
  }

  if (type === 'post_report_reviewed') {
    return postUrl || (isAdmin ? '/admin/posts' : '');
  }

  if (['global_reward', 'promo_approved', 'promo_rejected', 'redeem_gift', 'system'].includes(type)) {
    return '/profile';
  }

  return postUrl;
}

function enrichNotifications(notifications, currentUser = null) {
  return (Array.isArray(notifications) ? notifications : []).map(notification => ({
    ...notification,
    target_url: getNotificationTargetUrl(notification, currentUser)
  }));
}

module.exports = {
  notifyUsersById,
  notifyAdmins,
  getNotificationTargetUrl,
  enrichNotifications,
};
