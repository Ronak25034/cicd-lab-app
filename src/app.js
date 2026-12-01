'use strict';

const http = require('node:http');

function json(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8'
  });
  res.end(JSON.stringify(payload));
}

const app = http.createServer((req, res) => {
  if (req.method !== 'GET') {
    return json(res, 405, { error: 'Method Not Allowed' });
  }

  if (req.url === '/health') {
    return json(res, 200, {
      status: 'ok',
      version: process.env.APP_VERSION || 'development'
    });
  }

  if (req.url === '/api/message') {
    return json(res, 200, {
      message: 'Hello from a CI/CD deployed application!'
    });
  }

  if (req.url === '/') {
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8'
    });

    
    return res.end(`
      <!doctype html>
      <html>
      <head>
        <title>CI/CD Lab</title>
      </head>
      <body>
        <h1>CI/CD Deployment Successful</h1>
        <p>Application deployed using GitHub Actions and Docker.</p>
        <a href="/health">Health Status</a>
        <br>
        <a href="/api/message">Message API</a>
      </body>
      </html>
    `);
  }

  return json(res, 404, { error: 'Not Found' });
});

module.exports = app;