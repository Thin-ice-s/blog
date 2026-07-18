const { parsePostBlocks } = require('./detail-queries');

function buildPostDetailContent(accessState, decoratePostCover) {
  const blocks = parsePostBlocks(accessState.postRecord.blocks);
  const post = decoratePostCover(Object.assign({}, accessState.postRecord, { blocks }));

  return {
    blocks,
    post
  };
}

module.exports = {
  buildPostDetailContent
};
