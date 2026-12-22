const http = require('http');
const fs = require('fs');
const path = require('path');
const { leaveDays } = require('./leaveDays');

const PUBLIC = path.join(__dirname, '..', 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml' };
const HEADERS = {
  'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

const json = (res, status, body) => {
  res.writeHead(status, { ...HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
};

/** The files of public/, read once at the start, so an address can never reach another file. */
const files = new Map(fs.readdirSync(PUBLIC).map((name) => [`/${name}`, { body: fs.readFileSync(path.join(PUBLIC, name)), type: TYPES[path.extname(name)] || 'application/octet-stream' }]));

const createApp = ({ commit = process.env.RENDER_GIT_COMMIT || null } = {}) =>
  http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { success: false, message: 'Only GET is allowed.' });
    if (url.pathname === '/health') return json(res, 200, { success: true, commit });
    if (url.pathname === '/health/ready') return json(res, 200, { success: true });
    if (url.pathname === '/api/leave-days') {
      try {
        return json(res, 200, { success: true, data: leaveDays(url.searchParams.get('from'), url.searchParams.get('to')) });
      } catch (err) {
        return json(res, 400, { success: false, message: err.message });
      }
    }
    const file = files.get(url.pathname === '/' ? '/index.html' : url.pathname);
    if (!file) return json(res, 404, { success: false, message: 'Not found.' });
    res.writeHead(200, { ...HEADERS, 'Content-Type': file.type, 'Cache-Control': 'no-cache' });
    return res.end(req.method === 'HEAD' ? undefined : file.body);
  });

module.exports = { createApp };

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  const server = createApp().listen(port, () => console.log(`Leave days runs on port ${port}`));
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}
