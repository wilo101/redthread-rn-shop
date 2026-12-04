const {createApp} = require('./app');
const key = process.env.TAP_SECRET_KEY;
if (!key || !key.startsWith('sk_')) { console.error('Set TAP_SECRET_KEY (see .env.example).'); process.exit(1); }
const port = Number(process.env.PORT || 8787);
createApp({secretKey: key, apiBase: process.env.TAP_API_BASE || undefined, publicUrl: process.env.PUBLIC_URL || 'http://localhost:' + port})
  .listen(port, () => console.log('Redthread payment server on :' + port + ' (' + (key.startsWith('sk_test_') ? 'test' : 'live') + ' mode)'));
