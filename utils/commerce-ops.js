function createCommerceOperationHelpers({
  pool,
  generateOrderNo,
  normalizePaymentMethod
} = {}) {
  async function loadPostPurchaseSet(targetPool, userId, postIds = []) {
    const queryTarget = targetPool || pool;
    const safeUserId = Math.max(0, Number(userId) || 0);
    const uniquePostIds = Array.from(new Set(
      Array.isArray(postIds)
        ? postIds.map(id => Math.max(0, Number(id) || 0)).filter(id => id > 0)
        : []
    ));

    if (!queryTarget || !safeUserId || uniquePostIds.length === 0) {
      return new Set();
    }

    const placeholders = uniquePostIds.map(() => '?').join(',');
    const [rows] = await queryTarget.query(
      `SELECT post_id FROM post_purchases
       WHERE user_id = ? AND status = 'paid' AND post_id IN (${placeholders})`,
      [safeUserId, ...uniquePostIds]
    );

    return new Set((rows || []).map(row => Number(row.post_id)));
  }

  async function writeBalancePointLog(target, {
    userId,
    action,
    pointChange,
    description
  }) {
    const queryTarget = target && typeof target.query === 'function' ? target : pool;
    const safeUserId = Math.max(0, Number(userId) || 0);
    const safePointChange = Number(pointChange) || 0;
    const safeAction = String(action || '').trim();
    const safeDescription = String(description || '').trim();
    if (!queryTarget || !safeUserId || !safeAction || !safePointChange) {
      return;
    }
    await queryTarget.query(
      'INSERT INTO balance_point_logs (user_id, action, point_change, description) VALUES (?, ?, ?, ?)',
      [safeUserId, safeAction, safePointChange, safeDescription]
    );
  }

  async function extendUserVipMembership(targetPool, {
    userId,
    months = 1,
    amountPoints = 0,
    paymentMethod = 'manual',
    source = 'purchase',
    grantedBy = null,
    note = '',
    orderNo = null
  }) {
    const queryTarget = targetPool || pool;
    const safeUserId = Math.max(0, Number(userId) || 0);
    const safeMonths = Math.max(1, Number(months) || 1);
    const safeAmountPoints = Math.max(0, Number(amountPoints) || 0);
    const safeGrantedBy = grantedBy ? Math.max(0, Number(grantedBy) || 0) : null;
    if (!queryTarget || !safeUserId) {
      throw new Error('用户 ID 无效');
    }

    const connection = await queryTarget.getConnection();
    try {
      await connection.beginTransaction();
      const [userRows] = await connection.query(
        'SELECT id, vip_expires_at, is_vip, balance_points FROM users WHERE id = ? LIMIT 1 FOR UPDATE',
        [safeUserId]
      );
      if (!userRows || userRows.length === 0) {
        throw new Error('用户不存在');
      }

      const currentUser = userRows[0];
      const shouldChargePoints = source !== 'admin_grant' && safeAmountPoints > 0;
      const currentPoints = Number(currentUser.balance_points || 0);
      if (shouldChargePoints && currentPoints < safeAmountPoints) {
        throw new Error('积分余额不足');
      }

      const now = new Date();
      const currentExpire = currentUser.vip_expires_at ? new Date(currentUser.vip_expires_at) : null;
      const baseDate = currentExpire && !Number.isNaN(currentExpire.getTime()) && currentExpire.getTime() > now.getTime()
        ? currentExpire
        : now;
      const expireAt = new Date(baseDate.getTime());
      expireAt.setMonth(expireAt.getMonth() + safeMonths);
      const startAt = baseDate;
      const vipOrderNo = orderNo || (typeof generateOrderNo === 'function' ? generateOrderNo('VIP') : `VIP${Date.now()}`);

      if (shouldChargePoints) {
        await connection.query(
          'UPDATE users SET is_vip = 1, vip_expires_at = ?, balance_points = balance_points - ? WHERE id = ?',
          [expireAt, safeAmountPoints, safeUserId]
        );
        await writeBalancePointLog(connection, {
          userId: safeUserId,
          action: 'vip_purchase',
          pointChange: -safeAmountPoints,
          description: `开通 VIP ${safeMonths} 个月，消耗 ${safeAmountPoints} 积分`
        });
      } else {
        await connection.query(
          'UPDATE users SET is_vip = 1, vip_expires_at = ? WHERE id = ?',
          [expireAt, safeUserId]
        );
      }
      await connection.query(
        `INSERT INTO vip_orders (
          order_no, user_id, months, amount_points, payment_method, source, status,
          start_at, expire_at, granted_by, note
        ) VALUES (?, ?, ?, ?, ?, ?, 'paid', ?, ?, ?, ?)`,
        [
          vipOrderNo,
          safeUserId,
          safeMonths,
          safeAmountPoints,
          typeof normalizePaymentMethod === 'function' ? normalizePaymentMethod(paymentMethod) : String(paymentMethod || 'manual'),
          source === 'admin_grant' ? 'admin_grant' : 'purchase',
          startAt,
          expireAt,
          safeGrantedBy,
          note || ''
        ]
      );
      await connection.commit();
      return { orderNo: vipOrderNo, startAt, expireAt };
    } catch (err) {
      try {
        await connection.rollback();
      } catch (_) {}
      throw err;
    } finally {
      connection.release();
    }
  }

  async function createPointRecharge(targetPool, {
    userId,
    amountYuan,
    points,
    paymentMethod = 'manual',
    createdBy = null,
    note = '',
    orderNo = null,
    status = 'paid',
    tradeNo = null,
    paidAt = null
  }) {
    const queryTarget = targetPool || pool;
    const safeUserId = Math.max(0, Number(userId) || 0);
    const safeAmountYuan = Number(amountYuan) || 0;
    const safePoints = Math.max(0, Number(points) || 0);
    const safeCreatedBy = createdBy ? Math.max(0, Number(createdBy) || 0) : null;
    const safeStatus = ['pending', 'paid', 'cancelled', 'refunded'].includes(String(status || '').toLowerCase())
      ? String(status).toLowerCase()
      : 'paid';
    const safeTradeNo = String(tradeNo || '').trim() || null;
    if (!queryTarget || !safeUserId || safeAmountYuan <= 0 || safePoints <= 0) {
      throw new Error('充值参数无效');
    }

    const connection = await queryTarget.getConnection();
    try {
      await connection.beginTransaction();
      const [userRows] = await connection.query(
        'SELECT id, balance_points FROM users WHERE id = ? LIMIT 1 FOR UPDATE',
        [safeUserId]
      );
      if (!userRows || userRows.length === 0) {
        throw new Error('用户不存在');
      }

      const rechargeOrderNo = orderNo || (typeof generateOrderNo === 'function' ? generateOrderNo('RC') : `RC${Date.now()}`);
      await connection.query(
        `INSERT INTO recharge_orders (
          order_no, user_id, amount_yuan, points, payment_method, status, paid_at, note, created_by, trade_no
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          rechargeOrderNo,
          safeUserId,
          safeAmountYuan,
          safePoints,
          typeof normalizePaymentMethod === 'function' ? normalizePaymentMethod(paymentMethod) : String(paymentMethod || 'manual'),
          safeStatus,
          safeStatus === 'paid' ? (paidAt || new Date()) : (paidAt || null),
          note || '',
          safeCreatedBy,
          safeTradeNo
        ]
      );
      if (safeStatus === 'paid') {
        await connection.query(
          'UPDATE users SET balance_points = COALESCE(balance_points, 0) + ? WHERE id = ?',
          [safePoints, safeUserId]
        );
        await writeBalancePointLog(connection, {
          userId: safeUserId,
          action: 'recharge',
          pointChange: safePoints,
          description: `充值订单 ${rechargeOrderNo}，充值 ${safeAmountYuan} 元获得 ${safePoints} 积分`
        });
      }
      await connection.commit();
      return { orderNo: rechargeOrderNo };
    } catch (err) {
      try {
        await connection.rollback();
      } catch (_) {}
      throw err;
    } finally {
      connection.release();
    }
  }

  async function finalizeRechargeOrder(targetPool, {
    orderNo,
    tradeNo = null,
    paidAt = new Date()
  }) {
    const queryTarget = targetPool || pool;
    const safeOrderNo = String(orderNo || '').trim();
    const safeTradeNo = String(tradeNo || '').trim() || null;
    if (!queryTarget || !safeOrderNo) {
      throw new Error('充值订单号无效');
    }

    const connection = await queryTarget.getConnection();
    try {
      await connection.beginTransaction();
      const [orderRows] = await connection.query(
        `SELECT id, order_no, user_id, amount_yuan, points, payment_method, status, paid_at, trade_no
         FROM recharge_orders
         WHERE order_no = ? LIMIT 1 FOR UPDATE`,
        [safeOrderNo]
      );
      if (!orderRows || orderRows.length === 0) {
        throw new Error('充值订单不存在');
      }

      const order = orderRows[0];
      if (String(order.status || '').toLowerCase() === 'paid') {
        await connection.commit();
        return { orderNo: safeOrderNo, alreadyPaid: true, userId: order.user_id, points: Number(order.points || 0) };
      }

      if (String(order.status || '').toLowerCase() !== 'pending') {
        throw new Error('充值订单状态无效');
      }

      const [userRows] = await connection.query(
        'SELECT id, balance_points FROM users WHERE id = ? LIMIT 1 FOR UPDATE',
        [order.user_id]
      );
      if (!userRows || userRows.length === 0) {
        throw new Error('用户不存在');
      }

      const safePoints = Math.max(1, Number(order.points || 0));
      await connection.query(
        `UPDATE recharge_orders
         SET status = 'paid', paid_at = COALESCE(paid_at, ?), trade_no = COALESCE(trade_no, ?), payment_method = 'alipay'
         WHERE id = ?`,
        [paidAt || new Date(), safeTradeNo, order.id]
      );
      await connection.query(
        'UPDATE users SET balance_points = COALESCE(balance_points, 0) + ? WHERE id = ?',
        [safePoints, order.user_id]
      );
      await writeBalancePointLog(connection, {
        userId: order.user_id,
        action: 'recharge',
        pointChange: safePoints,
        description: `支付订单 ${order.order_no}，充值 ${Number(order.amount_yuan || 0)} 元获得 ${safePoints} 积分`
      });
      await connection.commit();
      return {
        orderNo: safeOrderNo,
        alreadyPaid: false,
        userId: order.user_id,
        points: safePoints,
        amountYuan: Number(order.amount_yuan || 0)
      };
    } catch (err) {
      try {
        await connection.rollback();
      } catch (_) {}
      throw err;
    } finally {
      connection.release();
    }
  }

  async function findRechargeOrderByNo(targetPool, orderNo, userId = null) {
    const queryTarget = targetPool || pool;
    const safeOrderNo = String(orderNo || '').trim();
    if (!queryTarget || !safeOrderNo) {
      return null;
    }

    const params = [safeOrderNo];
    let whereSql = 'order_no = ?';
    if (userId !== null && userId !== undefined) {
      whereSql += ' AND user_id = ?';
      params.push(Math.max(0, Number(userId) || 0));
    }

    const [rows] = await queryTarget.query(
      `SELECT id, order_no, user_id, amount_yuan, points, payment_method, status, paid_at, trade_no, note, created_at, updated_at
       FROM recharge_orders
       WHERE ${whereSql}
       LIMIT 1`,
      params
    );
    return rows && rows[0] ? rows[0] : null;
  }

  async function createPostPurchase(targetPool, {
    userId,
    postId,
    paidPoints,
    paymentMethod = 'points',
    note = '',
    orderNo = null
  }) {
    const queryTarget = targetPool || pool;
    const safeUserId = Math.max(0, Number(userId) || 0);
    const safePostId = Math.max(0, Number(postId) || 0);
    const safePaidPoints = Math.max(0, Number(paidPoints) || 0);
    if (!queryTarget || !safeUserId || !safePostId || safePaidPoints <= 0) {
      throw new Error('购买参数无效');
    }

    const connection = await queryTarget.getConnection();
    try {
      await connection.beginTransaction();
      const [postRows] = await connection.query(
        'SELECT id, title, access_type, purchase_price, user_id FROM posts WHERE id = ? LIMIT 1 FOR UPDATE',
        [safePostId]
      );
      if (!postRows || postRows.length === 0) {
        throw new Error('帖子不存在');
      }
      const post = postRows[0];
      if (String(post.access_type || 'public') !== 'paid') {
        throw new Error('该帖子不是付费内容');
      }

      const [purchaseRows] = await connection.query(
        'SELECT id FROM post_purchases WHERE user_id = ? AND post_id = ? AND status = \'paid\' LIMIT 1 FOR UPDATE',
        [safeUserId, safePostId]
      );
      if (purchaseRows && purchaseRows.length > 0) {
        return { orderNo: null, alreadyPurchased: true };
      }

      const [userRows] = await connection.query(
        'SELECT id, balance_points FROM users WHERE id = ? LIMIT 1 FOR UPDATE',
        [safeUserId]
      );
      if (!userRows || userRows.length === 0) {
        throw new Error('用户不存在');
      }
      const currentPoints = Number(userRows[0].balance_points || 0);
      if (currentPoints < safePaidPoints) {
        throw new Error('积分余额不足');
      }

      const purchaseOrderNo = orderNo || (typeof generateOrderNo === 'function' ? generateOrderNo('PP') : `PP${Date.now()}`);
      await connection.query(
        `INSERT INTO post_purchases (
          order_no, user_id, post_id, paid_points, payment_method, status, purchased_at, note
        ) VALUES (?, ?, ?, ?, ?, 'paid', NOW(), ?)`,
        [
          purchaseOrderNo,
          safeUserId,
          safePostId,
          safePaidPoints,
          typeof normalizePaymentMethod === 'function' ? normalizePaymentMethod(paymentMethod) : String(paymentMethod || 'points'),
          note || ''
        ]
      );
      await connection.query(
        'UPDATE users SET balance_points = balance_points - ? WHERE id = ?',
        [safePaidPoints, safeUserId]
      );
      await writeBalancePointLog(connection, {
        userId: safeUserId,
        action: 'purchase_post',
        pointChange: -safePaidPoints,
        description: `购买帖子 ${post.title}，消耗 ${safePaidPoints} 积分`
      });
      await connection.commit();
      return { orderNo: purchaseOrderNo, alreadyPurchased: false };
    } catch (err) {
      try {
        await connection.rollback();
      } catch (_) {}
      throw err;
    } finally {
      connection.release();
    }
  }


  async function addOriginalCoins(targetPool, { userId, coinChange, action, description = '', operatorId = null }) {
    const queryTarget = targetPool || pool;
    const safeUserId = Math.max(0, Number(userId) || 0);
    const safeCoinChange = Number(coinChange) || 0;
    const safeAction = String(action || '').trim();
    if (!queryTarget || !safeUserId || !safeAction || safeCoinChange === 0) {
      throw new Error('参数无效');
    }
    const connection = await queryTarget.getConnection();
    try {
      await connection.beginTransaction();
      const [userRows] = await connection.query(
        'SELECT id, original_coins FROM users WHERE id = ? LIMIT 1 FOR UPDATE',
        [safeUserId]
      );
      if (!userRows || userRows.length === 0) {
        throw new Error('用户不存在');
      }
      const currentBalance = Number(userRows[0].original_coins || 0);
      const newBalance = Math.max(0, currentBalance + safeCoinChange);
      await connection.query(
        'UPDATE users SET original_coins = ? WHERE id = ?',
        [newBalance, safeUserId]
      );
      await connection.query(
        'INSERT INTO original_coin_logs (user_id, action, coin_change, balance_after, description, operator_id) VALUES (?, ?, ?, ?, ?, ?)',
        [safeUserId, safeAction, safeCoinChange, newBalance, description, operatorId ? Math.max(0, Number(operatorId) || 0) : null]
      );
      await connection.commit();
      return { userId: safeUserId, coinChange: safeCoinChange, newBalance };
    } catch (err) {
      try { await connection.rollback(); } catch (_) {}
      throw err;
    } finally {
      connection.release();
    }
  }

  async function getOriginalCoinBalance(targetPool, userId) {
    const queryTarget = targetPool || pool;
    const safeUserId = Math.max(0, Number(userId) || 0);
    if (!queryTarget || !safeUserId) return 0;
    const [rows] = await queryTarget.query('SELECT original_coins FROM users WHERE id = ?', [safeUserId]);
    return rows && rows[0] ? Number(rows[0].original_coins || 0) : 0;
  }

  async function getOriginalCoinLogs(targetPool, userId, limit = 50) {
    const queryTarget = targetPool || pool;
    const safeUserId = Math.max(0, Number(userId) || 0);
    const safeLimit = Math.min(200, Math.max(1, Number(limit) || 50));
    if (!queryTarget || !safeUserId) return [];
    const [rows] = await queryTarget.query(
      'SELECT * FROM original_coin_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ?',
      [safeUserId, safeLimit]
    );
    return rows || [];
  }

  return {
    loadPostPurchaseSet,
    extendUserVipMembership,
    createPointRecharge,
    finalizeRechargeOrder,
    findRechargeOrderByNo,
    writeBalancePointLog,
    createPostPurchase,
    addOriginalCoins,
    getOriginalCoinBalance,
    getOriginalCoinLogs,
  };
}

module.exports = {
  createCommerceOperationHelpers,
};
