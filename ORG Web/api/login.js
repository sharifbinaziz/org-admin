const a = require('../lib/auth');
module.exports = async (req, res) => {
  if (req.method !== 'POST') return a.json(res, 405, { ok: false });
  if (!process.env.ADMIN_PASS) return a.json(res, 503, { ok: false, error: 'not_configured' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  if (a.passwordOk((body && body.password) || '')) return a.json(res, 200, { ok: true }, a.makeCookie());
  await new Promise((r) => setTimeout(r, 800)); // slow down guessing
  return a.json(res, 401, { ok: false });
};
