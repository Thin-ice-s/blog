// 账号公共上下文：登录、注册和找回密码会共用这些 helper
function createAuthContext(helpers = {}) {
  const hashSecretValue = typeof helpers.hashSecretValue === 'function'
    ? helpers.hashSecretValue
    : async (value) => String(value || '');
  const verifySecretValue = typeof helpers.verifySecretValue === 'function'
    ? helpers.verifySecretValue
    : async (input, storedValue) => String(input || '') === String(storedValue || '');
  const isBcryptHash = typeof helpers.isBcryptHash === 'function'
    ? helpers.isBcryptHash
    : (value) => typeof value === 'string' && /^\$2[aby]\$\d{2}\$/.test(value);
  const addExp = typeof helpers.addExp === 'function'
    ? helpers.addExp
    : async () => {};

  return {
    hashSecretValue,
    verifySecretValue,
    isBcryptHash,
    addExp
  };
}

module.exports = { createAuthContext };
