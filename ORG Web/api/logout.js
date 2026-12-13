const a = require('../lib/auth');
module.exports = (req, res) => a.json(res, 200, { ok: true }, a.clearCookie());
