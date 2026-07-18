const fs = require('fs');

const path = 'app.js';
const lines = fs.readFileSync(path, 'utf8').split(/\r?\n/);

lines[3297] = '    if (users.length === 0) {';
lines[3298] = "      return res.json({ success: false, message: '接收者不存在' });";
lines[3299] = '    }';
lines[3301] = "    if (parseInt(toUserId) === req.session.user.id) {";
lines[3302] = "      return res.json({ success: false, message: '不能给自己发送消息' });";
lines[3303] = '    }';
lines[3305] = '    const me = req.session.user.id;';
lines[3306] = "    const [friends] = await pool.query(";
lines[3307] = "      'SELECT COUNT(*) as cnt FROM follows f1 JOIN follows f2 ON f1.follower_id = ? AND f1.following_id = ? AND f2.follower_id = ? AND f2.following_id = ?',";
lines[3308] = '      [me, toUserId, toUserId, me]';
lines[3309] = '    );';
lines[3310] = "    if (friends[0].cnt === 0) {";
lines[3311] = "      return res.json({ success: false, message: '只有互关好友才能发送消息' });";
lines[3312] = '    }';

fs.writeFileSync(path, lines.join('\n'), 'utf8');
console.log('message route fixed');
