// Runs on Vercel at deploy time. Reads the ADMIN_PASS environment variable, turns it into a salted hash,
// and writes the site to ./dist with that hash inserted into admin.html. The plain password is never published.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ITER = 250000;
const skip = new Set(['dist', 'node_modules', 'build.js', 'package.json', 'vercel.json', '.git']);

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist');
for (const name of fs.readdirSync('.')) {
  if (skip.has(name) || name.startsWith('.')) continue;
  fs.cpSync(name, path.join('dist', name), { recursive: true });
}

let auth = '';
const pass = process.env.ADMIN_PASS;
if (pass) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(pass, salt, ITER, 32, 'sha256');
  auth = salt.toString('base64') + ':' + hash.toString('base64');
  console.log('ADMIN_PASS found: password hash written into admin.html');
} else {
  console.warn('WARNING: ADMIN_PASS is not set in Vercel Environment Variables. Admin login will stay locked.');
}
const file = path.join('dist', 'admin.html');
fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('__AUTH__', auth));
