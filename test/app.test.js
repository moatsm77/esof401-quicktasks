const test = require('node:test');
const assert = require('node:assert');
const app = require('../server');

test('GET /health returns status UP and student info', async () => {
  const server = app.listen(0);
  const port = server.address().port;
  try {
    const res = await fetch(`http://localhost:${port}/health`);
    const body = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(body.status, 'UP');
    assert.ok(body.student.includes('ALMOTASEMBELLAH KELANY'));
  } finally {
    server.close();
  }
});

test('POST /api/tasks creates a new task', async () => {
  const server = app.listen(0);
  const port = server.address().port;
  try {
    const res = await fetch(`http://localhost:${port}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'CI/CD Pipeline Test Task' })
    });
    const body = await res.json();
    assert.strictEqual(res.status, 201);
    assert.strictEqual(body.title, 'CI/CD Pipeline Test Task');
  } finally {
    server.close();
  }
});
