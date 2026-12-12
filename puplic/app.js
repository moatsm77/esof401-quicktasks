async function checkHealth() {
  const res = await fetch('/health');
  const data = await res.json();
  document.getElementById('health-badge').textContent = `Status: ${data.status}`;
}

async function loadTasks() {
  const res = await fetch('/api/tasks');
  const tasks = await res.json();
  const list = document.getElementById('task-list');
  list.innerHTML = '';
  tasks.forEach(task => {
    const li = document.createElement('li');
    if (task.done) li.classList.add('done');
    li.innerHTML = `<span>${task.title}</span><small>${task.done ? 'Done' : 'Pending'}</small>`;
    li.onclick = async () => {
      await fetch(`/api/tasks/${task.id}`, { method: 'PATCH' });
      loadTasks();
    };
    list.appendChild(li);
  });
}

document.getElementById('task-form').onsubmit = async (e) => {
  e.preventDefault();
  const input = document.getElementById('task-input');
  await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: input.value })
  });
  input.value = '';
  loadTasks();
};

document.getElementById('test-error-btn').onclick = async () => {
  await fetch('/api/error');
  alert('500 Error triggered! Check Grafana Loki logs & Prometheus metrics.');
};

checkHealth();
loadTasks();
