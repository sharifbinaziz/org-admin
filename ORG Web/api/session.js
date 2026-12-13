const a = require('../lib/auth');
module.exports = (req, res) => a.json(res, a.isLoggedIn(req) ? 200 : 401, { ok: a.isLoggedIn(req) });
