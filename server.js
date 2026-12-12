const express = require('express');
const path = require('path');
const client = require('prom-client');

const app = express();
const PORT = process.env.PORT || 3000;
const STUDENT_INFO = 'ALMOTASEMBELLAH KELANY (20222022800)';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Structured JSON Logger ---
function log(level, message, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    student: STUDENT_INFO,
    message,
    ...meta
  };
  console.log(JSON.stringify(entry));
}

// --- Prometheus Metrics Setup ---
const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status'],
  registers: [register]
});

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.005, 0.01, 0.05, 0.1, 0.5, 1],
  registers: [register]
});

// Middleware to track metrics & log requests
app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    const route = req.route ? req.route.path : req.path;
    httpRequestsTotal.inc({ method: req.method, route, status: res.statusCode });
    end({ method: req.method, route, status: res.statusCode });
  });
  next();
});

// --- In-Memory Tasks Data ---
let tasks = [
  { id: 1, title: 'Complete ESOF401 Deployment Assignment', done: false },
  { id: 2, title: 'Verify Prometheus & Grafana Dashboards', done: false }
];
let nextId = 3;

// --- Endpoints ---
// 1. Health Endpoint
app.get('/health', (req, res) => {
  log('info', 'Health check requested');
  res.status(200).json({
    status: 'UP',
    student: STUDENT_INFO,
    uptime: process.uptime()
  });
});

// 2. Metrics Endpoint for Prometheus
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// 3. Get all tasks
app.get('/api/tasks', (req, res) => {
  log('info', 'Fetched all tasks', { count: tasks.length });
  res.json(tasks);
});

// 4. Create a new task
app.post('/api/tasks', (req, res) => {
  const { title } = req.body;
  if (!title || title.trim() === '') {
    log('warn', 'Attempted to create a task with empty title');
    return res.status(400).json({ error: 'Task title is required' });
  }
  const newTask = { id: nextId++, title: title.trim(), done: false };
  tasks.push(newTask);
  log('info', 'Created new task', { taskId: newTask.id, title: newTask.title });
  res.status(201).json(newTask);
});

// 5. Toggle task completion
app.patch('/api/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const task = tasks.find(t => t.id === id);
  if (!task) {
    log('error', 'Task not found for update', { taskId: id });
    return res.status(404).json({ error: 'Task not found' });
  }
  task.done = !task.done;
  log('info', 'Toggled task status', { taskId: id, done: task.done });
  res.json(task);
});

// 6. Simulate Error Endpoint (for testing error logs & metrics)
app.get('/api/error', (req, res) => {
  log('error', 'Simulated internal server error triggered for observability test');
  res.status(500).json({ error: 'Simulated Internal Server Error' });
});

if (require.main === module) {
  app.listen(PORT, () => {
    log('info', `QuickTasks server running on port ${PORT}`);
  });
}

module.exports = app;