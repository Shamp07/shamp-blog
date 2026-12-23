const https = require('https');
// eslint-disable-next-line import/no-extraneous-dependencies
const { loadEnvConfig } = require('@next/env');

const next = require('next');

const path = require('path');
const fs = require('fs');

loadEnvConfig(process.cwd(), true);

const SSL_PORT = 443;

const app = next({ dev: true });
const handle = app.getRequestHandler();

const options = {
  key: fs.readFileSync(path.join(__dirname, process.env.SSL_KEY_PATH), 'utf8'),
  cert: fs.readFileSync(path.join(__dirname, process.env.SSL_CERT_PATH), 'utf8'),
};

app.prepare().then(() => {
  https.createServer(options, (req, res) => {
    handle(req, res);
  }).listen(SSL_PORT, (err) => {
    if (err) throw err;
  });
});
