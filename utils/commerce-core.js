const crypto = require('crypto');

function isVipMembershipActive(user = null, now = new Date()) {
  if (!user || !user.id) return false;
  if (String(user.role || '') === 'admin') return true;
  if (!Number(user.is_vip)) return false;
  const expiresAt = user.vip_expires_at ? new Date(user.vip_expires_at) : null;
  if (!expiresAt || Number.isNaN(expiresAt.getTime())) {
    return true;
  }
  return expiresAt.getTime() > now.getTime();
}

function getVipExpireDateValue(user = null) {
  if (!user || !user.vip_expires_at) return null;
  const expiresAt = new Date(user.vip_expires_at);
  return Number.isNaN(expiresAt.getTime()) ? null : expiresAt;
}

function generateOrderNo(prefix = 'ORD') {
  const stamp = Date.now().toString(36);
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `${prefix}${stamp}${random}`;
}

function normalizePaymentMethod(value) {
  const raw = String(value || 'manual').toLowerCase().trim();
  return ['redeem', 'manual', 'points'].includes(raw) ? raw : 'manual';
}

function normalizeKeyText(value) {
  return String(value || '')
    .replace(/\r\n/g, '\n')
    .replace(/\\n/g, '\n')
    .trim();
}

function getSiteBaseUrl(settings = {}, req = null) {
  const configured = String(settings?.site?.publicUrl || settings?.site?.baseUrl || '').trim().replace(/\/+$/, '');
  if (configured) {
    return configured;
  }

  if (req) {
    const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
    const proto = forwardedProto || req.protocol || 'http';
    const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
    const host = forwardedHost || req.get('host') || '';
    if (host) {
      return `${proto}://${host}`;
    }
  }

  return `http://localhost:${process.env.PORT || 3000}`;
}

function joinUrlPath(baseUrl, routePath = '') {
  const base = String(baseUrl || '').trim().replace(/\/+$/, '');
  const suffix = String(routePath || '').trim();
  if (!suffix) {
    return base;
  }
  return `${base}${suffix.startsWith('/') ? suffix : `/${suffix}`}`;
}

function getRechargeMinAmountYuan(settings = {}) {
  return Math.max(1, Number(settings?.commerce?.rechargeMinAmountYuan || 1));
}

function calculatePointAmount(amountYuan, pointsPerYuan) {
  const safeAmount = Math.max(0, Number(amountYuan) || 0);
  const safeRate = Math.max(1, Number(pointsPerYuan) || 1);
  return Math.max(0, Math.round(safeAmount * safeRate));
}

function formatRechargeOrderRow(row = {}) {
  return {
    orderNo: String(row.order_no || row.orderNo || '').trim(),
    userId: Number(row.user_id || row.userId || 0),
    amountYuan: Number(row.amount_yuan || row.amountYuan || 0),
    points: Number(row.points || 0),
    paymentMethod: String(row.payment_method || row.paymentMethod || 'manual'),
    status: String(row.status || 'pending').toLowerCase(),
    paidAt: row.paid_at || row.paidAt || null,
    tradeNo: row.trade_no || row.tradeNo || null,
    note: String(row.note || '').trim(),
    createdAt: row.created_at || row.createdAt || null
  };
}


module.exports = {
  isVipMembershipActive,
  getVipExpireDateValue,
  generateOrderNo,
  normalizePaymentMethod,
  normalizeKeyText,
  getSiteBaseUrl,
  joinUrlPath,
  getRechargeMinAmountYuan,
  calculatePointAmount,
  formatRechargeOrderRow,
};
