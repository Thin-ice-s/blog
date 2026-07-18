function parseGiftUserIds(value) {
  return Array.from(new Set(
    String(value || '')
      .split(/[\s,;|]+/)
      .map(item => Number.parseInt(item, 10))
      .filter(id => Number.isInteger(id) && id > 0)
  ));
}

module.exports = {
  parseGiftUserIds
};
