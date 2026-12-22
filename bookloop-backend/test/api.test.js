process.env.NODE_ENV = 'test';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const { after, before, test } = require('node:test');
const jwt = require('jsonwebtoken');
const app = require('../src/app');
const config = require('../src/config');

let server;
let baseUrl;
const uploadedFiles = [];

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await Promise.all(uploadedFiles.map((filePath) => fs.unlink(filePath)));
});

test('liveness check responds while dependencies are unavailable', async () => {
  const response = await fetch(`${baseUrl}/health/live`);

  assert.equal(response.status, 200);
  assert.equal((await response.json()).status, 'ok');
});

test('readiness check reports an unavailable database', async () => {
  const response = await fetch(`${baseUrl}/health`);
  const body = await response.json();

  assert.equal(response.status, 503);
  assert.equal(body.status, 'degraded');
  assert.equal(body.dependencies.database, 'disconnected');
});

test('cover upload requires authentication', async () => {
  const response = await fetch(`${baseUrl}/api/v1/listings/cover`, {
    method: 'POST',
    body: new FormData(),
  });

  assert.equal(response.status, 401);
});

test('cover upload rejects files with invalid image signatures', async () => {
  const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, config.jwt.accessSecret);
  const formData = new FormData();
  formData.append('image', new Blob(['not an image'], { type: 'image/png' }), 'cover.png');

  const response = await fetch(`${baseUrl}/api/v1/listings/cover`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.match(body.message, /valid JPEG, PNG, or WEBP/i);
});

test('cover upload stores and serves valid local image data', { skip: config.cloudinaryConfigured }, async () => {
  const token = jwt.sign({ id: '507f1f77bcf86cd799439011' }, config.jwt.accessSecret);
  const imageBytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3]);
  const formData = new FormData();
  formData.append('image', new Blob([imageBytes], { type: 'image/png' }), 'cover.png');

  const response = await fetch(`${baseUrl}/api/v1/listings/cover`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.match(body.data.coverImageUrl, /^\/uploads\/covers\/[\w-]+\.png$/);

  const filename = path.basename(body.data.coverImageUrl);
  const filePath = path.resolve(__dirname, '../uploads/covers', filename);
  uploadedFiles.push(filePath);

  const imageResponse = await fetch(`${baseUrl}${body.data.coverImageUrl}`);
  assert.equal(imageResponse.status, 200);
  assert.equal(imageResponse.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await imageResponse.arrayBuffer()), imageBytes);
});

test('startup rejects an out-of-range port', () => {
  const result = spawnSync(process.execPath, ['-e', "require('./src/config')"], {
    cwd: path.resolve(__dirname, '..'),
    env: { ...process.env, NODE_ENV: 'test', PORT: '70000' },
    encoding: 'utf8',
  });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Invalid environment configuration/);
  assert.match(result.stderr, /PORT/);
});
