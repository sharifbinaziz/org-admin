// Shared helpers for the admin login (password comes from the ADMIN_PASS environment variable).
const crypto = require('crypto');
const COOKIE = 'oykotan_admin';
const DAYS = 180;

const sign = (value) => crypto.createHmac('sha256', 'oykotan-admin|' + process.env.ADMIN_PASS).update(value).digest('hex');
const sameText = (a, b) => {
  const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};
exports.passwordOk = (given) => !!process.env.ADMIN_PASS && sameText(given, process.env.ADMIN_PASS);
exports.makeCookie = () => {
  const exp = Date.now() + DAYS * 864e5;
  return `${COOKIE}=${exp}.${sign(String(exp))}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`;
};
exports.clearCookie = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;
exports.isLoggedIn = (req) => {
  if (!process.env.ADMIN_PASS) return false;
  const m = (req.headers.cookie || '').match(new RegExp('(?:^|; )' + COOKIE + '=([^;]+)'));
  if (!m) return false;
  const [exp, sig] = m[1].split('.');
  return !!sig && Number(exp) > Date.now() && sameText(sig, sign(exp));
};
exports.json = (res, status, body, cookie) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  if (cookie) res.setHeader('Set-Cookie', cookie);
  res.end(JSON.stringify(body));
};
