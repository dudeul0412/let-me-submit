// Dashboard: 4 summary cards and the 5 most urgent tasks.

const data = loadData();

renderDashboard();

function renderDashboard() {
  const today = new Date();
  document.getElementById('today-text').textContent =
    'Today is ' + WEEKDAY_NAMES[today.getDay()] + ', ' + MONTH_NAMES[today.getMonth()] + ' ' + today.getDate() + '.';

  const summary = getSummary(data.assignments);
  document.getElementById('count-left').textContent = summary.left;
  document.getElementById('count-week').textContent = summary.thisWeek;
  document.getElementById('count-overdue').textContent = summary.overdue;
  document.getElementById('count-done').textContent = summary.done;

  renderUrgentList();
}

// The 5 closest tasks that are not done, overdue ones first.
function renderUrgentList() {
  const list = document.getElementById('urgent-list');

  if (data.assignments.length === 0) {
    list.innerHTML = `
      <li class="empty-state">
        <p>No tasks yet</p>
        <a class="btn btn-primary" href="assignments.html#add">+ Add task</a>
      </li>`;
    return;
  }

  const groups = groupTasks(data.assignments, data.courses);
  const urgent = groups.overdue.concat(groups.upcoming).slice(0, 5);

  if (urgent.length === 0) {
    list.innerHTML = `
      <li class="empty-state">
        <p>All done. Nothing left to submit.</p>
        <a class="btn btn-primary" href="assignments.html#add">+ Add task</a>
      </li>`;
    return;
  }

  let html = '';
  for (const task of urgent) {
    html += renderUrgentRow(task);
  }
  list.innerHTML = html;
}

// The whole row is a link to the task on the Assignments page.
function renderUrgentRow(task) {
  const courseName = getCourseName(data.courses, task.courseId);
  const color = getCourseColor(data.courses, task.courseId);
  const title = escapeHtml(task.title);

  return `
    <li>
      <a class="task-row task-link urgency-${getUrgency(task)}" href="assignments.html#${encodeURIComponent(task.id)}">
        <span class="course-dot" style="background:${color}" aria-hidden="true"></span>
        <span class="task-main">
          <span class="task-title" title="${title}">${title}</span>
          <span class="task-meta">${escapeHtml(courseName)} · ${formatDue(task.due)} · ${TYPE_LABELS[task.type]}</span>
        </span>
        <span class="task-side">
          ${renderBadge(task)}
          <span class="status-text status-${task.status}">${STATUS_LABELS[task.status]}</span>
        </span>
      </a>
    </li>`;
}
