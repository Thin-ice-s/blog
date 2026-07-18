function buildFeedSearchPageProps({ query, type, page, result, decoratePostCovers }) {
  const results = result.results || { posts: [], users: [], totalPosts: 0, totalUsers: 0 };

  return {
    title: `${query} - Search Results`,
    query,
    searchType: result.searchType || type,
    page: result.page || page,
    totalPages: result.totalPages || 1,
    terms: result.terms || [],
    results,
    posts: decoratePostCovers(results.posts || []),
    users: results.users || [],
    totalPosts: results.totalPosts || 0,
    totalUsers: results.totalUsers || 0,
    searchError: ''
  };
}

function buildFeedSearchErrorProps({ query, type, page }) {
  return {
    title: `${query || 'Search'} - Search Results`,
    query,
    searchType: type,
    page,
    totalPages: 1,
    terms: [],
    results: { posts: [], users: [], totalPosts: 0, totalUsers: 0 },
    posts: [],
    users: [],
    totalPosts: 0,
    totalUsers: 0,
    searchError: 'Search is temporarily unavailable, please try again later.'
  };
}

module.exports = {
  buildFeedSearchPageProps,
  buildFeedSearchErrorProps
};
