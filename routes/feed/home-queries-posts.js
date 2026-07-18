const { loadHomeStickyPosts } = require('./home-queries-sticky');
const { loadHomeFeedPosts } = require('./home-queries-feed');
const { loadHomeFeedTotalPosts } = require('./home-queries-total');
const { loadHomeFeaturedPosts } = require('./home-queries-featured');

module.exports = {
  loadHomeStickyPosts,
  loadHomeFeedPosts,
  loadHomeFeedTotalPosts,
  loadHomeFeaturedPosts
};
