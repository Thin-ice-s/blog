const bcrypt = require('bcryptjs');

async function exec(pool, sql, params = []) {
  await pool.query(sql, params);
}

async function tableExists(pool, tableName) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = ?`,
    [tableName]
  );
  return rows && rows[0] && Number(rows[0].count) > 0;
}

async function columnExists(pool, tableName, columnName) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS count
     FROM information_schema.columns
     WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?`,
    [tableName, columnName]
  );
  return rows && rows[0] && Number(rows[0].count) > 0;
}

async function indexExists(pool, tableName, indexName) {
  const [rows] = await pool.query(`SHOW INDEX FROM \`${tableName}\` WHERE Key_name = ?`, [indexName]);
  return Array.isArray(rows) && rows.length > 0;
}

async function ensureIndex(pool, tableName, indexName, columns) {
  if (await indexExists(pool, tableName, indexName)) {
    return;
  }
  await exec(pool, `ALTER TABLE \`${tableName}\` ADD INDEX \`${indexName}\` (${columns})`);
}

async function ensureCategoryColumns(pool) {
  const alters = [
    {
      name: 'access_type',
      sql: "ALTER TABLE categories ADD COLUMN access_type ENUM('public','vip','paid') NOT NULL DEFAULT 'public' AFTER required_level",
    },
    {
      name: 'vip_level_required',
      sql: "ALTER TABLE categories ADD COLUMN vip_level_required INT NOT NULL DEFAULT 0 AFTER access_type",
    },
    {
      name: 'price',
      sql: "ALTER TABLE categories ADD COLUMN price INT NOT NULL DEFAULT 0 AFTER vip_level_required",
    },
  ];

  for (const alter of alters) {
    if (!(await columnExists(pool, 'categories', alter.name))) {
      await exec(pool, alter.sql);
    }
  }
}

async function ensureAnnouncementColumns(pool) {
  if (!(await columnExists(pool, 'announcements', 'created_by'))) {
    await exec(
      pool,
      "ALTER TABLE announcements ADD COLUMN created_by INT NOT NULL DEFAULT 0 AFTER content"
    );
  }
}

async function ensureUserVipColumns(pool) {
  if (!(await columnExists(pool, 'users', 'is_vip'))) {
    await exec(
      pool,
      "ALTER TABLE users ADD COLUMN is_vip TINYINT(1) NOT NULL DEFAULT 0 AFTER status"
    );
  }
  if (!(await columnExists(pool, 'users', 'vip_expires_at'))) {
    await exec(
      pool,
      "ALTER TABLE users ADD COLUMN vip_expires_at DATETIME DEFAULT NULL AFTER is_vip"
    );
  }
  if (!(await columnExists(pool, 'users', 'balance_points'))) {
    await exec(
      pool,
      "ALTER TABLE users ADD COLUMN balance_points INT NOT NULL DEFAULT 0 AFTER vip_expires_at"
    );
  }
  if (!(await columnExists(pool, 'users', 'original_coins'))) {
    await exec(
      pool,
      "ALTER TABLE users ADD COLUMN original_coins DECIMAL(12,2) NOT NULL DEFAULT 0.00 AFTER balance_points"
    );
  }
}
async function ensureUserRestrictionColumns(pool) {
  const alters = [
    {
      name: 'login_disabled_reason',
      sql: "ALTER TABLE users ADD COLUMN login_disabled_reason TEXT DEFAULT NULL AFTER balance_points",
    },
    {
      name: 'login_disabled_at',
      sql: "ALTER TABLE users ADD COLUMN login_disabled_at DATETIME DEFAULT NULL AFTER login_disabled_reason",
    },
    {
      name: 'login_disabled_by',
      sql: "ALTER TABLE users ADD COLUMN login_disabled_by INT DEFAULT NULL AFTER login_disabled_at",
    },
  ];

  for (const alter of alters) {
    if (!(await columnExists(pool, 'users', alter.name))) {
      await exec(pool, alter.sql);
    }
  }
}

async function ensureUserPhoneNotNull(pool) {
  if (!(await columnExists(pool, 'users', 'email_verified'))) {
    await exec(pool, 'ALTER TABLE users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 0 AFTER phone');
  }
}

async function ensureUserProfileColumns(pool) {
  if (!(await columnExists(pool, 'users', 'phone'))) {
    await exec(pool, "ALTER TABLE users ADD COLUMN phone VARCHAR(20) DEFAULT NULL AFTER email");
  }
}

async function ensurePostModerationColumns(pool) {
  const alters = [
    {
      name: 'status',
      sql: "ALTER TABLE posts ADD COLUMN status ENUM('draft','published','hidden') NOT NULL DEFAULT 'published'",
    },
    {
      name: 'review_status',
      sql: "ALTER TABLE posts ADD COLUMN review_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'approved'",
    },
    {
      name: 'review_reason',
      sql: "ALTER TABLE posts ADD COLUMN review_reason TEXT DEFAULT NULL",
    },
    {
      name: 'reviewed_at',
      sql: "ALTER TABLE posts ADD COLUMN reviewed_at DATETIME DEFAULT NULL",
    },
    {
      name: 'reviewed_by',
      sql: "ALTER TABLE posts ADD COLUMN reviewed_by INT DEFAULT NULL",
    },
    {
      name: 'review_deadline',
      sql: "ALTER TABLE posts ADD COLUMN review_deadline DATETIME DEFAULT NULL",
    },
    {
      name: 'exp_awarded',
      sql: "ALTER TABLE posts ADD COLUMN exp_awarded TINYINT(1) NOT NULL DEFAULT 0",
    },
    {
      name: 'vip_level_required',
      sql: "ALTER TABLE posts ADD COLUMN vip_level_required INT NOT NULL DEFAULT 0 AFTER access_type",
    },
    {
      name: 'purchase_price',
      sql: "ALTER TABLE posts ADD COLUMN purchase_price INT NOT NULL DEFAULT 0 AFTER vip_level_required",
    },
  ];

  for (const alter of alters) {
    if (!(await columnExists(pool, 'posts', alter.name))) {
      await exec(pool, alter.sql);
    }
  }
}

async function ensureCommentThreadColumns(pool) {
  const alters = [
    {
      name: 'root_id',
      sql: "ALTER TABLE comments ADD COLUMN root_id INT NOT NULL DEFAULT 0 AFTER parent_id",
    },
    {
      name: 'reply_to',
      sql: "ALTER TABLE comments ADD COLUMN reply_to INT NOT NULL DEFAULT 0 AFTER root_id",
    },
    {
      name: 'floor',
      sql: "ALTER TABLE comments ADD COLUMN floor INT NOT NULL DEFAULT 0 AFTER reply_to",
    },
    {
      name: 'status',
      sql: "ALTER TABLE comments ADD COLUMN status ENUM('visible','hidden') NOT NULL DEFAULT 'visible' AFTER floor",
    },
  ];

  for (const alter of alters) {
    if (!(await columnExists(pool, 'comments', alter.name))) {
      await exec(pool, alter.sql);
    }
  }
}

async function ensurePostCommerceColumns(pool) {
  const alters = [
    {
      name: 'access_type',
      sql: "ALTER TABLE posts ADD COLUMN access_type ENUM('public','vip','paid') NOT NULL DEFAULT 'public' AFTER category_id",
    },
    {
      name: 'purchase_price',
      sql: "ALTER TABLE posts ADD COLUMN purchase_price INT NOT NULL DEFAULT 0 AFTER access_type",
    },
  ];

  for (const alter of alters) {
    if (!(await columnExists(pool, 'posts', alter.name))) {
      await exec(pool, alter.sql);
    }
  }
}

async function ensurePostAccessTriggers(pool) {
  await exec(pool, 'DROP TRIGGER IF EXISTS posts_before_insert_access_sync');
  await exec(pool, 'DROP TRIGGER IF EXISTS posts_before_update_access_sync');

  await exec(
    pool,
    `CREATE TRIGGER posts_before_insert_access_sync
     BEFORE INSERT ON posts
     FOR EACH ROW
     BEGIN
       DECLARE access_path VARCHAR(255) DEFAULT NULL;
       DECLARE access_type_value VARCHAR(20) DEFAULT LOWER(COALESCE(NEW.access_type, 'public'));
       DECLARE vip_level_value INT DEFAULT COALESCE(NEW.vip_level_required, 0);
       DECLARE purchase_price_value INT DEFAULT COALESCE(NEW.purchase_price, 0);

       IF NEW.blocks IS NOT NULL AND JSON_VALID(NEW.blocks) THEN
         SET access_path = JSON_UNQUOTE(JSON_SEARCH(NEW.blocks, 'one', 'access', NULL, '$[*].type'));
         IF access_path IS NOT NULL THEN
           SET access_type_value = LOWER(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(NEW.blocks, REPLACE(access_path, '.type', '.accessType'))), access_type_value));
           SET vip_level_value = CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(NEW.blocks, REPLACE(access_path, '.type', '.vipLevelRequired'))), vip_level_value) AS SIGNED);
           SET purchase_price_value = CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(NEW.blocks, REPLACE(access_path, '.type', '.purchasePrice'))), purchase_price_value) AS SIGNED);
         END IF;
       END IF;

       IF access_type_value NOT IN ('public', 'vip', 'paid') THEN
         SET access_type_value = 'public';
       END IF;

       SET NEW.access_type = access_type_value;
       SET NEW.vip_level_required = GREATEST(0, COALESCE(vip_level_value, 0));
       SET NEW.purchase_price = GREATEST(0, COALESCE(purchase_price_value, 0));
     END`
  );

  await exec(
    pool,
    `CREATE TRIGGER posts_before_update_access_sync
     BEFORE UPDATE ON posts
     FOR EACH ROW
     BEGIN
       DECLARE access_path VARCHAR(255) DEFAULT NULL;
       DECLARE access_type_value VARCHAR(20) DEFAULT LOWER(COALESCE(NEW.access_type, 'public'));
       DECLARE vip_level_value INT DEFAULT COALESCE(NEW.vip_level_required, 0);
       DECLARE purchase_price_value INT DEFAULT COALESCE(NEW.purchase_price, 0);

       IF NEW.blocks IS NOT NULL AND JSON_VALID(NEW.blocks) THEN
         SET access_path = JSON_UNQUOTE(JSON_SEARCH(NEW.blocks, 'one', 'access', NULL, '$[*].type'));
         IF access_path IS NOT NULL THEN
           SET access_type_value = LOWER(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(NEW.blocks, REPLACE(access_path, '.type', '.accessType'))), access_type_value));
           SET vip_level_value = CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(NEW.blocks, REPLACE(access_path, '.type', '.vipLevelRequired'))), vip_level_value) AS SIGNED);
           SET purchase_price_value = CAST(COALESCE(JSON_UNQUOTE(JSON_EXTRACT(NEW.blocks, REPLACE(access_path, '.type', '.purchasePrice'))), purchase_price_value) AS SIGNED);
         END IF;
       END IF;

       IF access_type_value NOT IN ('public', 'vip', 'paid') THEN
         SET access_type_value = 'public';
       END IF;

       SET NEW.access_type = access_type_value;
       SET NEW.vip_level_required = GREATEST(0, COALESCE(vip_level_value, 0));
       SET NEW.purchase_price = GREATEST(0, COALESCE(purchase_price_value, 0));
     END`
  );
}

async function ensureModerationTables(pool) {
  await exec(
    pool,
    `CREATE TABLE IF NOT EXISTS forbidden_words (
      id INT AUTO_INCREMENT PRIMARY KEY,
      word VARCHAR(100) NOT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uk_forbidden_words_word (word),
      INDEX idx_forbidden_words_active (is_active)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  await exec(
    pool,
    `CREATE TABLE IF NOT EXISTS post_reports (
      id INT AUTO_INCREMENT PRIMARY KEY,
      post_id INT NOT NULL,
      reporter_id INT NOT NULL,
      reason TEXT NOT NULL,
      status ENUM('pending','reviewed') NOT NULL DEFAULT 'pending',
      handled_action ENUM('hide','delete','reject') DEFAULT NULL,
      handled_by INT DEFAULT NULL,
      handled_at DATETIME DEFAULT NULL,
      admin_note TEXT DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_post_reports_post (post_id),
      INDEX idx_post_reports_reporter (reporter_id),
      INDEX idx_post_reports_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );
}

async function ensureCommerceTables(pool) {
  await exec(
    pool,
    `CREATE TABLE IF NOT EXISTS vip_orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_no VARCHAR(64) NOT NULL UNIQUE,
      user_id INT NOT NULL,
      months INT NOT NULL DEFAULT 1,
      amount_points INT NOT NULL DEFAULT 0,
      payment_method ENUM('redeem','points') NOT NULL DEFAULT 'redeem',
      source ENUM('purchase','admin_grant') NOT NULL DEFAULT 'purchase',
      status ENUM('pending','paid','cancelled','expired') NOT NULL DEFAULT 'paid',
      start_at DATETIME DEFAULT NULL,
      expire_at DATETIME DEFAULT NULL,
      granted_by INT DEFAULT NULL,
      note TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_vip_orders_user (user_id),
      INDEX idx_vip_orders_status (status),
      INDEX idx_vip_orders_expire_at (expire_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  await exec(
    pool,
    `CREATE TABLE IF NOT EXISTS recharge_orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_no VARCHAR(64) NOT NULL UNIQUE,
      user_id INT NOT NULL,
      amount_yuan DECIMAL(10,2) NOT NULL DEFAULT 0.00,
      points INT NOT NULL DEFAULT 0,
      payment_method ENUM('redeem','points') NOT NULL DEFAULT 'redeem',
      status ENUM('pending','paid','cancelled','refunded') NOT NULL DEFAULT 'pending',
      paid_at DATETIME DEFAULT NULL,
      note TEXT,
      created_by INT DEFAULT NULL,
      trade_no VARCHAR(64) DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_recharge_orders_user (user_id),
      INDEX idx_recharge_orders_status (status),
      INDEX idx_recharge_orders_paid_at (paid_at),
      INDEX idx_recharge_orders_trade_no (trade_no)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  await exec(
    pool,
    `CREATE TABLE IF NOT EXISTS post_purchases (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_no VARCHAR(64) NOT NULL UNIQUE,
      user_id INT NOT NULL,
      post_id INT NOT NULL,
      paid_points INT NOT NULL DEFAULT 0,
      payment_method ENUM('points','redeem') NOT NULL DEFAULT 'points',
      status ENUM('pending','paid','cancelled','refunded') NOT NULL DEFAULT 'paid',
      purchased_at DATETIME DEFAULT NULL,
      note TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uk_post_purchases_user_post (user_id, post_id),
      INDEX idx_post_purchases_user (user_id),
      INDEX idx_post_purchases_post (post_id),
      INDEX idx_post_purchases_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  await exec(
    pool,
    `CREATE TABLE IF NOT EXISTS balance_point_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      action VARCHAR(100) NOT NULL,
      point_change INT NOT NULL DEFAULT 0,
      description TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_balance_point_logs_user (user_id),
      INDEX idx_balance_point_logs_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );

  await exec(
    pool,
    `CREATE TABLE IF NOT EXISTS original_coin_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      action VARCHAR(100) NOT NULL,
      coin_change DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      balance_after DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      description TEXT,
      operator_id INT DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_original_coin_logs_user (user_id),
      INDEX idx_original_coin_logs_action (action)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  );
}

async function ensureBanColumns(pool) {
  const alters = [
    {
      name: 'is_active',
      sql: "ALTER TABLE bans ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1 AFTER expires_at",
    },
    {
      name: 'is_permanent',
      sql: "ALTER TABLE bans ADD COLUMN is_permanent TINYINT(1) NOT NULL DEFAULT 0 AFTER is_active",
    },
    {
      name: 'banned_by',
      sql: "ALTER TABLE bans ADD COLUMN banned_by INT DEFAULT NULL AFTER is_permanent",
    },
    {
      name: 'ended_at',
      sql: "ALTER TABLE bans ADD COLUMN ended_at DATETIME DEFAULT NULL AFTER banned_by",
    },
  ];

  for (const alter of alters) {
    if (!(await columnExists(pool, 'bans', alter.name))) {
      await exec(pool, alter.sql);
    }
  }
}

async function ensurePostReportColumns(pool) {
  const alters = [
    {
      name: 'handled_action',
      sql: "ALTER TABLE post_reports ADD COLUMN handled_action ENUM('hide','delete','reject') DEFAULT NULL AFTER status",
    },
    {
      name: 'handled_by',
      sql: 'ALTER TABLE post_reports ADD COLUMN handled_by INT DEFAULT NULL AFTER handled_action',
    },
    {
      name: 'handled_at',
      sql: 'ALTER TABLE post_reports ADD COLUMN handled_at DATETIME DEFAULT NULL AFTER handled_by',
    },
  ];

  for (const alter of alters) {
    if (!(await columnExists(pool, 'post_reports', alter.name))) {
      await exec(pool, alter.sql);
    }
  }
}

async function ensureRechargeOrderColumns(pool) {
  const alters = [
    {
      name: 'trade_no',
      sql: 'ALTER TABLE recharge_orders ADD COLUMN trade_no VARCHAR(64) DEFAULT NULL AFTER created_by',
    },
  ];

  for (const alter of alters) {
    if (!(await columnExists(pool, 'recharge_orders', alter.name))) {
      await exec(pool, alter.sql);
    }
  }
}

async function ensurePerformanceIndexes(pool) {
  const indexes = [
    ['posts', 'idx_posts_public_feed', '`status`, `review_status`, `is_sticky`, `created_at`'],
    ['posts', 'idx_posts_public_category', '`category_id`, `status`, `review_status`, `created_at`'],
    ['posts', 'idx_posts_review_deadline', '`review_status`, `review_deadline`'],
    ['posts', 'idx_posts_public_featured', '`status`, `review_status`, `is_featured`, `created_at`'],
    ['category_access_grants', 'idx_category_access_user', '`user_id`, `category_id`'],
    ['category_access_grants', 'idx_category_access_category', '`category_id`, `user_id`'],
    ['comments', 'idx_comments_post_created', '`post_id`, `created_at`'],
    ['notifications', 'idx_notifications_user_read_created', '`user_id`, `is_read`, `created_at`'],
    ['messages', 'idx_messages_to_read_created', '`to_user_id`, `is_read`, `created_at`'],
    ['messages', 'idx_messages_from_created', '`from_user_id`, `created_at`'],
    ['vip_orders', 'idx_vip_orders_user_status', '`user_id`, `status`, `expire_at`'],
    ['recharge_orders', 'idx_recharge_orders_user_status', '`user_id`, `status`, `created_at`'],
    ['post_purchases', 'idx_post_purchases_user_status', '`user_id`, `status`, `created_at`'],
    ['post_purchases', 'idx_post_purchases_post_status', '`post_id`, `status`, `created_at`'],
    ['post_reports', 'idx_post_reports_status_created', '`status`, `created_at`'],
    ['post_reports', 'idx_post_reports_post_status', '`post_id`, `status`'],
    ['bans', 'idx_bans_user_active', '`user_id`, `is_active`, `expires_at`'],
    ['verification_codes', 'idx_verification_email_type_used', '`email`, `type`, `used`, `expires_at`'],
    ['users', 'idx_users_role_status', '`role`, `status`'],
    ['users', 'idx_users_original_coins', '`original_coins`']
  ];

  for (const [tableName, indexName, columns] of indexes) {
    await ensureIndex(pool, tableName, indexName, columns);
  }
}

async function ensureCommerceMigration(pool) {
  // Add reward_type/reward_value columns to existing tables if missing
  if (!(await columnExists(pool, 'redemption_codes', 'reward_type'))) {
    await exec(pool, "ALTER TABLE redemption_codes ADD COLUMN reward_type ENUM(\'exp\',\'points\',\'vip\') NOT NULL DEFAULT \'exp\' AFTER exp_value");
  }
  if (!(await columnExists(pool, 'redemption_codes', 'reward_value'))) {
    await exec(pool, "ALTER TABLE redemption_codes ADD COLUMN reward_value INT NOT NULL DEFAULT 0 AFTER reward_type");
  }
  if (!(await columnExists(pool, 'redemption_logs', 'reward_type'))) {
    await exec(pool, "ALTER TABLE redemption_logs ADD COLUMN reward_type VARCHAR(20) NOT NULL DEFAULT \'exp\' AFTER exp_value");
  }
  if (!(await columnExists(pool, 'redemption_logs', 'reward_value'))) {
    await exec(pool, "ALTER TABLE redemption_logs ADD COLUMN reward_value INT NOT NULL DEFAULT 0 AFTER reward_type");
  }
  // Migrate existing data
  try {
    const [rcRows] = await pool.query("SELECT COUNT(*) AS cnt FROM redemption_codes WHERE reward_value = 0");
    if (rcRows && rcRows[0] && Number(rcRows[0].cnt) > 0) {
      await exec(pool, "UPDATE redemption_codes SET reward_type = \'exp\', reward_value = exp_value WHERE reward_value = 0");
    }
  } catch (_) {}
  try {
    const [rlRows] = await pool.query("SELECT COUNT(*) AS cnt FROM redemption_logs WHERE reward_value = 0");
    if (rlRows && rlRows[0] && Number(rlRows[0].cnt) > 0) {
      await exec(pool, "UPDATE redemption_logs SET reward_type = \'exp\', reward_value = exp_value WHERE reward_value = 0");
    }
  } catch (_) {}
}

async function initDatabase(pool) {
  if (!pool || typeof pool.query !== 'function') {
    throw new Error('鏁版嵁搴撹繛鎺ユ睜鏃犳晥');
  }

  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) NOT NULL UNIQUE,
      email VARCHAR(100) NOT NULL UNIQUE,
      phone VARCHAR(20) DEFAULT NULL,
      password VARCHAR(255) NOT NULL,
      nickname VARCHAR(100) DEFAULT NULL,
      avatar VARCHAR(255) DEFAULT NULL,
      bio TEXT,
      location VARCHAR(255) DEFAULT NULL,
      role ENUM('user','admin','moderator') NOT NULL DEFAULT 'user',
      status ENUM('active','inactive','banned') NOT NULL DEFAULT 'active',
      is_vip TINYINT(1) NOT NULL DEFAULT 0,
      level INT NOT NULL DEFAULT 1,
      exp INT NOT NULL DEFAULT 0,
      security_question VARCHAR(255) DEFAULT NULL,
      security_answer VARCHAR(255) DEFAULT NULL,
      last_login_at DATETIME DEFAULT NULL,
      last_login_ip VARCHAR(64) DEFAULT NULL,
      remember_token VARCHAR(255) DEFAULT NULL,
      email_verified TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_users_status (status),
      INDEX idx_users_level (level)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS categories (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      icon VARCHAR(50) DEFAULT '馃摎',
      color VARCHAR(20) DEFAULT '#667eea',
      sort_order INT NOT NULL DEFAULT 0,
      required_level INT NOT NULL DEFAULT 1,
      post_count INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uk_categories_name (name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS category_access_grants (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      category_id INT NOT NULL,
      access_source ENUM('purchase','admin_grant') NOT NULL DEFAULT 'purchase',
      paid_amount INT NOT NULL DEFAULT 0,
      granted_by INT DEFAULT NULL,
      granted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY uk_category_access_user_category (user_id, category_id),
      INDEX idx_category_access_user (user_id),
      INDEX idx_category_access_category (category_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      category_id INT DEFAULT NULL,
      title VARCHAR(255) NOT NULL,
      content LONGTEXT,
      blocks LONGTEXT,
      summary TEXT,
      cover_image VARCHAR(255) DEFAULT NULL,
      views INT NOT NULL DEFAULT 0,
      likes INT NOT NULL DEFAULT 0,
      is_sticky TINYINT(1) NOT NULL DEFAULT 0,
      is_featured TINYINT(1) NOT NULL DEFAULT 0,
      status ENUM('draft','published','hidden') NOT NULL DEFAULT 'published',
      review_status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'approved',
      review_reason TEXT DEFAULT NULL,
      reviewed_at DATETIME DEFAULT NULL,
      reviewed_by INT DEFAULT NULL,
      review_deadline DATETIME DEFAULT NULL,
      exp_awarded TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_posts_user (user_id),
      INDEX idx_posts_category (category_id),
      INDEX idx_posts_created (created_at),
      INDEX idx_posts_flags (is_sticky, is_featured)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS comments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      post_id INT NOT NULL,
      user_id INT NOT NULL,
      content TEXT NOT NULL,
      likes INT NOT NULL DEFAULT 0,
      parent_id INT NOT NULL DEFAULT 0,
      root_id INT NOT NULL DEFAULT 0,
      reply_to INT NOT NULL DEFAULT 0,
      floor INT NOT NULL DEFAULT 0,
      status ENUM('visible','hidden') NOT NULL DEFAULT 'visible',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_comments_post (post_id),
      INDEX idx_comments_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS post_likes (
      post_id INT NOT NULL,
      user_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (post_id, user_id),
      INDEX idx_post_likes_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS favorites (
      id INT AUTO_INCREMENT PRIMARY KEY,
      post_id INT NOT NULL,
      user_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_favorites_post_user (post_id, user_id),
      INDEX idx_favorites_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS follows (
      id INT AUTO_INCREMENT PRIMARY KEY,
      follower_id INT NOT NULL,
      following_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_follows_pair (follower_id, following_id),
      INDEX idx_follows_follower (follower_id),
      INDEX idx_follows_following (following_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS force_follows (
      id INT AUTO_INCREMENT PRIMARY KEY,
      follower_id INT NOT NULL,
      following_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_force_follows_pair (follower_id, following_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS messages (
      id INT AUTO_INCREMENT PRIMARY KEY,
      from_user_id INT NOT NULL,
      to_user_id INT NOT NULL,
      content TEXT NOT NULL,
      is_read TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_messages_to_user (to_user_id),
      INDEX idx_messages_from_user (from_user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      type VARCHAR(50) NOT NULL DEFAULT 'system',
      content TEXT NOT NULL,
      related_id INT DEFAULT NULL,
      is_read TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_notifications_user (user_id),
      INDEX idx_notifications_read (user_id, is_read)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS permissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(100) NOT NULL UNIQUE,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS user_permissions (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      permission_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_user_permissions (user_id, permission_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS exp_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      action VARCHAR(100) NOT NULL,
      exp_change INT NOT NULL DEFAULT 0,
      description TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_exp_logs_user (user_id),
      INDEX idx_exp_logs_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS balance_point_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      action VARCHAR(100) NOT NULL,
      point_change INT NOT NULL DEFAULT 0,
      description TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_balance_point_logs_user (user_id),
      INDEX idx_balance_point_logs_created (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS announcements (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      created_by INT NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_announcements_active (is_active, created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS tips (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      post_id INT NOT NULL,
      amount INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_tips_post (post_id),
      INDEX idx_tips_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS bans (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      reason TEXT,
      expires_at DATETIME DEFAULT NULL,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      is_permanent TINYINT(1) NOT NULL DEFAULT 0,
      banned_by INT DEFAULT NULL,
      ended_at DATETIME DEFAULT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_bans_user (user_id),
      INDEX idx_bans_active (user_id, is_active, expires_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS verification_codes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(100) NOT NULL,
      code VARCHAR(20) NOT NULL,
      type VARCHAR(50) NOT NULL DEFAULT 'register',
      used TINYINT(1) NOT NULL DEFAULT 0,
      expires_at DATETIME NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_verification_email (email),
      INDEX idx_verification_type (type)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS promo_requests (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      platforms TEXT,
      description TEXT,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      exp_reward INT NOT NULL DEFAULT 0,
      admin_note TEXT,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      INDEX idx_promo_requests_user (user_id),
      INDEX idx_promo_requests_status (status)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS redemption_codes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(100) NOT NULL UNIQUE,
      exp_value INT NOT NULL DEFAULT 0,
      reward_type ENUM('exp','points','vip') NOT NULL DEFAULT 'exp',
      reward_value INT NOT NULL DEFAULT 0,
      max_uses INT NOT NULL DEFAULT 1,
      max_per_user INT NOT NULL DEFAULT 1,
      used_count INT NOT NULL DEFAULT 0,
      is_active TINYINT(1) NOT NULL DEFAULT 1,
      created_by INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS redemption_logs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code_id INT NOT NULL,
      user_id INT NOT NULL,
      exp_value INT NOT NULL DEFAULT 0,
      reward_type VARCHAR(20) NOT NULL DEFAULT 'exp',
      reward_value INT NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_redemption_logs_code (code_id),
      INDEX idx_redemption_logs_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS redemption_gifts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code_id INT NOT NULL,
      user_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_redemption_gifts_code (code_id),
      INDEX idx_redemption_gifts_user (user_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
    `CREATE TABLE IF NOT EXISTS friends (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      friend_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uk_friends_pair (user_id, friend_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
  ];

  for (const sql of tables) {
    await exec(pool, sql);
  }

  await ensureCategoryColumns(pool);
  await ensureAnnouncementColumns(pool);
  await ensureUserProfileColumns(pool);
  await ensureUserPhoneNotNull(pool);
  await ensureUserVipColumns(pool);
  await ensureUserRestrictionColumns(pool);
  await ensurePostModerationColumns(pool);
  await ensureCommentThreadColumns(pool);
  await ensurePostCommerceColumns(pool);
  await ensurePostAccessTriggers(pool);
  await ensureModerationTables(pool);
  await ensureCommerceTables(pool);
  await ensureCommerceMigration(pool);
  await ensureBanColumns(pool);
  await ensurePostReportColumns(pool);
  await ensureRechargeOrderColumns(pool);
  await ensurePerformanceIndexes(pool);

  return true;
}

async function seedDatabase(pool) {
  const [adminRows] = await pool.query('SELECT id FROM users WHERE username = ? LIMIT 1', ['admin']);
  if (!adminRows || adminRows.length === 0) {
    const defaultAdminPassword = String(process.env.DEFAULT_ADMIN_PASSWORD || 'admin123');
    const defaultAdminSecurityAnswer = String(process.env.DEFAULT_ADMIN_SECURITY_ANSWER || 'admin123');
    const password = await bcrypt.hash(defaultAdminPassword, 10);
    const securityAnswer = await bcrypt.hash(defaultAdminSecurityAnswer, 10);
    await pool.query(
      `INSERT INTO users (username, email, password, nickname, role, status, level, exp, bio, security_question, security_answer)
       VALUES (?, ?, ?, ?, 'admin', 'active', 10, 1000, ?, ?, ?)`,
      ['admin', 'admin@example.com', password, '管理员', '欢迎来到论坛社区。', '默认管理员密码是什么？', securityAnswer]
    );
  }

  const defaultCategories = [
    ['公告', '站点公告与通知', '📙', '#ef4444', 0, 1],
    ['技术交流', '编程、开发、工具与架构讨论', '🪇', '#6366f1', 1, 1],
    ['问答互助', '提问、答疑、经验分享', '❓', '#10b981', 2, 1],
    ['资源分享', '教程、资料、模板与下载', '📝', '#f59e0b', 3, 1],
    ['生活闲聊', '轻松交流、分享日常', '💬', '#8b5cf6', 4, 1],
  ];
  for (const [name, description, icon, color, sortOrder, requiredLevel] of defaultCategories) {
    await pool.query(
      `INSERT IGNORE INTO categories (name, description, icon, color, sort_order, required_level)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [name, description, icon, color, sortOrder, requiredLevel]
    );
  }

  const defaultPermissions = [
    ['manage_users', '用户管理', '管理用户账号和状态'],
    ['manage_posts', '帖子管理', '管理帖子的发布、编辑和删除'],
    ['manage_categories', '分类管理', '管理板块分类'],
    ['manage_comments', '评论管理', '管理帖子评论'],
    ['manage_reports', '举报管理', '处理用户举报'],
    ['view_logs', '查看日志', '查看系统日志记录'],
    ['manage_settings', '系统设置', '管理系统参数'],
  ];
  for (const [code, name, description] of defaultPermissions) {
    await pool.query(
      `INSERT IGNORE INTO permissions (code, name, description) VALUES (?, ?, ?)`,
      [code, name, description]
    );
  }

  await pool.query(
    `INSERT IGNORE INTO permissions (code, name, description) VALUES (?, ?, ?)`,
    ['manage_vip', 'VIP 绠＄悊', '鍗囩骇鎴栧彇娑堢敤鎴?VIP 韬唤']
  );

  const [announcements] = await pool.query('SELECT id FROM announcements LIMIT 1');
  if (!announcements || announcements.length === 0) {
    const [adminIds] = await pool.query('SELECT id FROM users WHERE username = ? LIMIT 1', ['admin']);
    const createdBy = adminIds && adminIds.length > 0 ? adminIds[0].id : 0;
    await pool.query(
      `INSERT INTO announcements (title, content, created_by, is_active)
       VALUES (?, ?, ?, 1)`,
      ['娆㈣繋鏉ュ埌 sudocg 涓荤珯', '', createdBy]
    );
  }

  return true;
}

module.exports = {
  initDatabase,
  seedDatabase,
};
