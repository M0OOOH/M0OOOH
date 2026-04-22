const columns = {
  todo: document.getElementById('todo'),
  doing: document.getElementById('doing'),
  done: document.getElementById('done')
};

const form = document.getElementById('task-form');
const template = document.getElementById('task-template');
const stats = document.getElementById('stats');

let tasks = [
  {
    id: crypto.randomUUID(),
    title: 'تخطيط أسبوع العمل',
    desc: 'توزيع المهام الأساسية وتحديد أولويات الفريق.',
    priority: 'high',
    date: today(),
    column: 'todo'
  },
  {
    id: crypto.randomUUID(),
    title: 'تصميم واجهة التقرير',
    desc: 'إنشاء نموذج أولي مرئي تفاعلي.',
    priority: 'medium',
    date: today(2),
    column: 'doing'
  }
];

const priorityMap = {
  high: 'عالية',
  medium: 'متوسطة',
  low: 'منخفضة'
};

init();
initParticles();

function init() {
  render();
  bindForm();
  bindDnD();
}

function bindForm() {
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const title = document.getElementById('task-title').value.trim();
    if (!title) return;

    tasks.unshift({
      id: crypto.randomUUID(),
      title,
      desc: document.getElementById('task-desc').value.trim(),
      priority: document.getElementById('task-priority').value,
      date: document.getElementById('task-date').value || 'بدون تاريخ',
      column: 'todo'
    });

    form.reset();
    render();
  });
}

function bindDnD() {
  Object.entries(columns).forEach(([columnName, list]) => {
    list.closest('.column').addEventListener('dragover', (event) => {
      event.preventDefault();
      event.currentTarget.classList.add('drag-over');
    });

    list.closest('.column').addEventListener('dragleave', (event) => {
      event.currentTarget.classList.remove('drag-over');
    });

    list.closest('.column').addEventListener('drop', (event) => {
      event.preventDefault();
      event.currentTarget.classList.remove('drag-over');
      const id = event.dataTransfer.getData('text/plain');
      moveTask(id, columnName);
    });
  });
}

function moveTask(id, destination) {
  tasks = tasks.map((task) =>
    task.id === id
      ? {
          ...task,
          column: destination
        }
      : task
  );

  render();

  if (destination === 'done') {
    celebrate();
  }
}

function removeTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  render();
}

function render() {
  Object.values(columns).forEach((list) => (list.innerHTML = ''));

  tasks.forEach((task) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.id = task.id;

    node.querySelector('h4').textContent = task.title;
    node.querySelector('.desc').textContent = task.desc || 'لا يوجد وصف';
    node.querySelector('time').textContent = `📅 ${task.date}`;

    const badge = node.querySelector('.priority');
    badge.textContent = priorityMap[task.priority];
    badge.classList.add(task.priority);

    node.addEventListener('dragstart', (event) => {
      event.dataTransfer.setData('text/plain', task.id);
      node.style.opacity = '0.4';
    });

    node.addEventListener('dragend', () => {
      node.style.opacity = '1';
    });

    node.querySelector('.delete-btn').addEventListener('click', () => removeTask(task.id));

    columns[task.column].appendChild(node);
  });

  renderStats();
}

function renderStats() {
  const total = tasks.length;
  const done = tasks.filter((task) => task.column === 'done').length;
  const doing = tasks.filter((task) => task.column === 'doing').length;

  stats.innerHTML = `
    <span class="stat">إجمالي المهام: <strong>${total}</strong></span>
    <span class="stat">قيد التنفيذ: <strong>${doing}</strong></span>
    <span class="stat">المكتملة: <strong>${done}</strong></span>
  `;
}

function today(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
}

function celebrate() {
  document.body.animate(
    [
      { filter: 'brightness(1)' },
      { filter: 'brightness(1.18)' },
      { filter: 'brightness(1)' }
    ],
    { duration: 550, easing: 'ease-out' }
  );
}

function initParticles() {
  const canvas = document.getElementById('bg-particles');
  const ctx = canvas.getContext('2d');
  const particles = [];

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };

  resize();
  window.addEventListener('resize', resize);

  for (let i = 0; i < 70; i += 1) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 2 + 0.5,
      dx: Math.random() * 0.6 - 0.3,
      dy: Math.random() * 0.6 - 0.3
    });
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.dx;
      p.y += p.dy;

      if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
      if (p.y < 0 || p.y > canvas.height) p.dy *= -1;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(173, 205, 255, 0.45)';
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  draw();
}
