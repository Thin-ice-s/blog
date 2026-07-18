const { loadHotTotals } = require('./hot-queries-stats');
const { loadHotPosts } = require('./hot-queries-posts');
const { loadHotRandomPosts } = require('./hot-queries-random');
const { loadHotRecommendedUsers } = require('./hot-queries-users');
const { loadHotAnnouncements } = require('./hot-queries-announcements');

module.exports = {
  loadHotTotals,
  loadHotPosts,
  loadHotRandomPosts,
  loadHotRecommendedUsers,
  loadHotAnnouncements
};
