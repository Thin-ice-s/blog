async function collectCommentDeleteIds(connection, rootCommentId) {
  const idsToDelete = new Set([Number(rootCommentId)]);
  let frontier = [Number(rootCommentId)];

  for (let depth = 0; depth < 3 && frontier.length > 0; depth += 1) {
    const placeholders = frontier.map(() => '?').join(',');
    const [childRows] = await connection.query(
      `SELECT id FROM comments WHERE parent_id IN (${placeholders})`,
      frontier
    );
    frontier = [];
    (childRows || []).forEach((child) => {
      const childId = Number(child.id);
      if (Number.isInteger(childId) && childId > 0 && !idsToDelete.has(childId)) {
        idsToDelete.add(childId);
        frontier.push(childId);
      }
    });
  }

  return Array.from(idsToDelete);
}

module.exports = {
  collectCommentDeleteIds
};
