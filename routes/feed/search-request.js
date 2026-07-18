function normalizeFeedSearchRequest(req) {
  const query = String(req.query.q || '').trim();
  const type = String(req.query.type || 'all').trim() || 'all';
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);

  return {
    query,
    type,
    page,
    redirectHome: !query
  };
}

module.exports = {
  normalizeFeedSearchRequest
};
