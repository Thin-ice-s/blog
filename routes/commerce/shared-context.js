const { createCommerceContextBase } = require('./shared-context-base');
const { createCommerceContextPayments } = require('./shared-context-payments');
const { createCommerceContextTransactions } = require('./shared-context-transactions');

function createCommerceContext(helpers = {}) {
  return {
    ...createCommerceContextBase(helpers),
    ...createCommerceContextPayments(helpers),
    ...createCommerceContextTransactions(helpers)
  };
}

module.exports = {
  createCommerceContext
};
