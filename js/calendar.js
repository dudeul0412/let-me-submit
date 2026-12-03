// Calendar: month view with tasks on their due dates, colored by course.

const data = loadData();
const FULL_MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const MAX_CHIPS = 3;   // Tasks shown in one day before "+N more".

const today = new Date();
let viewYear = today.getFullYear();
let viewMonth = today.getMonth();          // 0 = January
let selectedDate = toDateString(today);    // The day listed under the grid.

const grid = document.getElementById('cal-grid');

document.getElementById('prev-month').addEventListener('click', function () {
  moveMonth(-1);
});
document.getElementById('next-month').addEventListener('click', function () {
  moveMonth(1);
});
document.getElementById('today-button').addEventListener('click', function () {
  viewYear = today.getFullYear();
  viewMonth = today.getMonth();
  selectedDate = toDateString(today);
  renderAll();
});
grid.addEventListener('click', function (event) {
  const cell = event.target.closest('button[data-date]');
  if (cell) {
    selectedDate = cell.dataset.date;
    renderAll();
  }
});

renderLegend();
renderAll();


function moveMonth(step) {
  viewMonth += step;
  if (viewMonth < 0) {
    viewMonth = 11;
    viewYear -= 1;
  } else if (viewMonth > 11) {
    viewMonth = 0;
    viewYear += 1;
  }
  renderAll();
}

function renderAll() {
  renderGrid();
  renderDayList();
}

// Tasks due on one date ("2026-12-10"), earliest time first.
function getTasksOnDate(dateString) {
  const tasks = data.assignments.filter(function (task) {
    return task.due.slice(0, 10) === dateString;
  });
  return sortTasks(tasks, data.courses, false);
}

function renderGrid() {
  document.getElementById('month-title').textContent = FULL_MONTH_NAMES[viewMonth] + ' ' + viewYear;

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayString = toDateString(today);

  let html = '';
  // Empty cells before the 1st.
  for (let i = 0; i < firstWeekday; i++) {
    html += '<div class="cal-cell cal-empty"></div>';
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateString = viewYear + '-' + pad2(viewMonth + 1) + '-' + pad2(day);
    const tasks = getTasksOnDate(dateString);

    let classes = 'cal-cell';
    if (dateString === todayString) {
      classes += ' cal-today-cell';
    }
    if (dateString === selectedDate) {
      classes += ' cal-selected';
    }

    let chips = '';
    for (const task of tasks.slice(0, MAX_CHIPS)) {
      const color = getCourseColor(data.courses, task.courseId);
      const doneClass = task.status === 'done' ? ' chip-done' : '';
      chips += `<span class="chip${doneClass}" style="background:${color}22; border-color:${color}">${escapeHtml(task.title)}</span>`;
    }
    if (tasks.length > MAX_CHIPS) {
      chips += `<span class="chip-more">+${tasks.length - MAX_CHIPS} more</span>`;
    }

    const label = FULL_MONTH_NAMES[viewMonth] + ' ' + day + ', ' + tasks.length + (tasks.length === 1 ? ' task' : ' tasks');
    html += `
      <button class="${classes}" type="button" data-date="${dateString}" aria-label="${label}">
        <span class="cal-day">${day}</span>
        ${chips}
      </button>`;
  }

  // Empty cells after the last day, to finish the week.
  const usedCells = firstWeekday + daysInMonth;
  const extraCells = (7 - (usedCells % 7)) % 7;
  for (let i = 0; i < extraCells; i++) {
    html += '<div class="cal-cell cal-empty"></div>';
  }

  grid.innerHTML = html;
}

// Full list for the selected day, under the grid.
function renderDayList() {
  const date = parseDue(selectedDate + 'T00:00');
  document.getElementById('day-title').textContent =
    'Tasks on ' + WEEKDAY_NAMES[date.getDay()] + ', ' + MONTH_NAMES[date.getMonth()] + ' ' + date.getDate();

  const list = document.getElementById('day-list');
  const tasks = getTasksOnDate(selectedDate);
  if (tasks.length === 0) {
    list.innerHTML = '<li class="group-empty">No tasks on this day.</li>';
    return;
  }

  let html = '';
  for (const task of tasks) {
    const title = escapeHtml(task.title);
    const courseName = escapeHtml(getCourseName(data.courses, task.courseId));
    const color = getCourseColor(data.courses, task.courseId);
    html += `
      <li>
        <a class="task-row task-link urgency-${getUrgency(task)}" href="assignments.html#${encodeURIComponent(task.id)}">
          <span class="course-dot" style="background:${color}" aria-hidden="true"></span>
          <span class="task-main">
            <span class="task-title" title="${title}">${title}</span>
            <span class="task-meta">${courseName} · ${formatDue(task.due)} · ${TYPE_LABELS[task.type]}</span>
          </span>
          <span class="task-side">
            ${renderBadge(task)}
            <span class="status-text status-${task.status}">${STATUS_LABELS[task.status]}</span>
          </span>
        </a>
      </li>`;
  }
  list.innerHTML = html;
}

// Course names next to their colors, so color is not the only clue.
function renderLegend() {
  let html = '';
  for (const course of data.courses) {
    html += `<li><span class="course-dot" style="background:${course.color}" aria-hidden="true"></span>${escapeHtml(course.name)}</li>`;
  }
  document.getElementById('legend').innerHTML = html;
}
