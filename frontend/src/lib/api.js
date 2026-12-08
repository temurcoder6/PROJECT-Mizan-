async function call(method, path, body) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'same-origin',
    });
  } catch {
    throw Object.assign(new Error('Server bilan aloqa yo\'q.'), { code: 'network' });
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    // Not JSON: a static host without the API answers with HTML or 404.
  }
  if (!res.ok) {
    if (data === null) throw Object.assign(new Error('Server ulanmagan.'), { code: 'noserver' });
    throw Object.assign(new Error(data?.error || 'Xatolik.'), { status: res.status, data });
  }
  if (data === null) throw Object.assign(new Error('Server ulanmagan.'), { code: 'noserver' });
  return data;
}

export const api = {
  me: () => call('GET', '/me'),
  authProviders: () => call('GET', '/auth/providers'),
  unlinkOAuth: (provider) => call('DELETE', `/auth/oauth/${provider}`),
  register: (username, password) => call('POST', '/register', { username, password }),
  login: (username, password) => call('POST', '/login', { username, password }),
  logout: () => call('POST', '/logout', {}),
  getData: () => call('GET', '/data'),
  putData: (payload) => call('PUT', '/data', payload),
  deleteAccount: (payload) => call('DELETE', '/account', typeof payload === 'string' ? { password: payload } : payload),
  changePassword: (oldPassword, newPassword) => call('POST', '/password', { oldPassword, newPassword }),
  sessions: () => call('GET', '/sessions'),
  revokeSession: (id) => call('DELETE', `/sessions/${id}`),
  logoutAll: () => call('POST', '/logout-all', {}),
  revision: () => call('GET', '/revision'),
  telegramStatus: () => call('GET', '/telegram/status'),
  telegramLink: () => call('POST', '/telegram/link', {}),
  telegramUnlink: () => call('POST', '/telegram/unlink', {}),
  recover: (username, code, newPassword) => call('POST', '/recover', { username, code, newPassword }),
  recoveryCode: (password) => call('POST', '/recovery-code', { password }),
  support: (payload) => call('POST', '/support', payload),
  mySupport: () => call('GET', '/support/mine'),
  rate: (payload) => call('POST', '/rating', payload),
  ratings: () => call('GET', '/rating'),
  adminOverview: () => call('GET', '/admin/overview'),
  adminTickets: () => call('GET', '/admin/tickets'),
  adminUsers: (q = '') => call('GET', `/admin/users${q ? `?q=${encodeURIComponent(q)}` : ''}`),
  adminSetRole: (userId, isAdmin) => call('POST', '/admin/users/role', { userId, isAdmin }),
  adminBackups: () => call('GET', '/admin/backups'),
  adminBackupNow: () => call('POST', '/admin/backup', {}),
  adminClaim: (passcode) => call('POST', '/admin/claim', { passcode }),
  adminDirectLogin: (passcode, username) => call('POST', '/admin/login', { passcode, username }),
  askJarvis: (prompt, context, history = [], imageBase64, mimeType) =>
    call('POST', '/ai/jarvis', { prompt, context, history, ...(imageBase64 ? { imageBase64, mimeType } : {}) }),
  checkScam: (payload) => call('POST', '/ai/check-scam', payload),
  scanReceipt: (payload) => call('POST', '/ai/scan-receipt', payload),
  partners: () => call('GET', '/partners'),
  trackPartnerClick: (partnerId, source = 'assistant') => call('POST', '/partners/click', { partnerId, source }),
  aiHealthScore: (payload) => call('POST', '/ai/health-score', payload),
  adminReply: (payload) => call('POST', '/admin/tickets/reply', payload),
  adminSetPro: (userId, action, days) => call('POST', '/admin/users/pro', { userId, action, days }),
  proOptions: () => call('GET', '/pro/options'),
  proCheckout: (plan, provider) => call('POST', '/pro/checkout', { plan, provider }),
  proDemo: () => call('POST', '/pro/demo', {}),
  referral: () => call('GET', '/referral'),
  claimReferral: (code) => call('POST', '/referral/claim', { code }),
};
