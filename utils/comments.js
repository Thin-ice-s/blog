function buildCommentTree(comments) {
  const nodeMap = new Map();
  const roots = [];
  const list = Array.isArray(comments) ? comments : [];

  list.forEach((comment) => {
    nodeMap.set(Number(comment.id), { ...comment, children: [] });
  });

  list.forEach((comment) => {
    const node = nodeMap.get(Number(comment.id));
    if (!node) return;

    const parentId = Number(comment.parent_id || 0);
    if (parentId > 0 && nodeMap.has(parentId)) {
      nodeMap.get(parentId).children.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

module.exports = {
  buildCommentTree,
};
