'use strict';

const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const app = require('../src/app');

let baseUrl;

before(async () => {
  app.listen(0, '127.0.0.1');
  await once(app, 'listening');
  baseUrl = `http://127.0.0.1:${app.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    app.close((error) => (error ? reject(error) : resolve()));
  });
});

test('GET /health returns successful health status', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);

  const payload = await response.json();
  assert.equal(payload.status, 'ok');
});

test('GET /api/message returns expected message', async () => {
  const response = await fetch(`${baseUrl}/api/message`);
  assert.equal(response.status, 200);

  const payload = await response.json();
  assert.match(payload.message, /CI\/CD deployed application/);
});

test('GET / returns HTML landing page', async () => {
  const response = await fetch(baseUrl);
  assert.equal(response.status, 200);

  assert.match(await response.text(), /Deployment Successful/);
});

test('Unknown endpoint returns 404', async () => {
  const response = await fetch(`${baseUrl}/missing`);
  assert.equal(response.status, 404);
});