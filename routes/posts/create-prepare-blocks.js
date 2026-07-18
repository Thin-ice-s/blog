function extractPostCreatePlainText(blocks) {
  return (Array.isArray(blocks) ? blocks : [])
    .filter(block => block && block.type === 'text')
    .map(block => String(block.content || ''))
    .join('');
}

function buildPostCreateReviewState(title, plainText, forbiddenWords, detectForbiddenWords) {
  const matchedForbiddenWords = detectForbiddenWords(String(title || '').trim() + ' ' + plainText, forbiddenWords);
  return {
    reviewStatus: matchedForbiddenWords.length > 0 ? 'rejected' : 'pending',
    reviewReason: matchedForbiddenWords.length > 0
      ? '命中违规词：' + matchedForbiddenWords.join('、')
      : null
  };
}

module.exports = {
  extractPostCreatePlainText,
  buildPostCreateReviewState
};
