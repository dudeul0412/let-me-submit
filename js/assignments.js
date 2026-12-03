// Assignments: one list of every task, with filters, status buttons and the add/edit form.

let data = loadData();
let doneOpen = false;   // The Done group is folded by default.
let editingId = null;   // null = adding a new task, otherwise the id being edited.

const courseFilter = document.getElementById('course-filter');
const statusFilter = document.getElementById('status-filter');
const searchInput = document.getElementById('search-input');
const groupsBox = document.getElementById('task-groups');

const dialog = document.getElementById('task-dialog');
const form = document.getElementById('task-form');
const titleInput = document.getElementById('title-input');
const courseInput = document.getElementById('course-input');
const dateInput = document.getElementById('date-input');
const timeInput = document.getElementById('time-input');

setupPage();


// ----- Setup -----

function setupPage() {
  fillCourseFilter();

  // Courses page links here with ?course=<id> to show one course.
  const params = new URLSearchParams(location.search);
  const courseFromUrl = params.get('course');
  if (courseFromUrl && findCourse(data.courses, courseFromUrl)) {
    courseFilter.value = courseFromUrl;
  }

  courseFilter.addEventListener('change', renderList);
  statusFilter.addEventListener('change', renderList);
  searchInput.addEventListener('input', renderList);
  document.getElementById('clear-button').addEventListener('click', function () {
    clearFilters();
    renderList();
  });

  document.getElementById('add-button').addEventListener('click', function () {
    openForm(null);
  });
  document.getElementById('cancel-button').addEventListener('click', function () {
    dialog.close();
  });
  form.addEventListener('submit', saveForm);

  // One click listener for every button inside the list.
  groupsBox.addEventListener('click', handleListClick);

  renderList();
  handleHash();
}

// "#add" opens the form. "#<task id>" (from the Dashboard) shows that task.
function handleHash() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash === '') {
    return;
  }
  const task = findTask(hash);
  if (hash === 'add') {
    openForm(null);
  } else if (task) {
    // A done task is inside the folded Done group, so open it first.
    if (task.status === 'done') {
      doneOpen = true;
      renderList();
    }
    highlightTask(hash);
  }
  // Remove the hash so a refresh does not repeat it.
  history.replaceState(null, '', location.pathname + location.search);
}

function fillCourseFilter() {
  let html = '<option value="all">All courses</option>';
  for (const course of data.courses) {
    html += `<option value="${escapeHtml(course.id)}">${escapeHtml(course.name)}</option>`;
  }
  courseFilter.innerHTML = html;
}

function clearFilters() {
  courseFilter.value = 'all';
  statusFilter.value = 'all';
  searchInput.value = '';
}


// ----- Finding and filtering -----

function findTask(id) {
  for (const task of data.assignments) {
    if (task.id === id) {
      return task;
    }
  }
  return null;
}

// Course, status and search all work together.
function getFilteredTasks() {
  const courseId = courseFilter.value;
  const status = statusFilter.value;
  const keyword = searchInput.value.trim().toLowerCase();

  return data.assignments.filter(function (task) {
    if (courseId !== 'all' && task.courseId !== courseId) {
      return false;
    }
    if (status !== 'all' && task.status !== status) {
      return false;
    }
    if (keyword !== '' && !task.title.toLowerCase().includes(keyword)) {
      return false;
    }
    return true;
  });
}


// ----- Drawing the list -----

function renderList() {
  if (data.assignments.length === 0) {
    groupsBox.innerHTML = `
      <div class="empty-state">
        <p>No tasks yet</p>
        <button class="btn btn-primary" type="button" data-action="add">+ Add task</button>
      </div>`;
    return;
  }

  const tasks = getFilteredTasks();
  if (tasks.length === 0) {
    groupsBox.innerHTML = `
      <div class="empty-state">
        <p>No tasks match</p>
        <button class="btn btn-secondary" type="button" data-action="clear">Clear</button>
      </div>`;
    return;
  }

  const groups = groupTasks(tasks, data.courses);
  // Open Done by itself when the user filters for Done tasks.
  const showDone = doneOpen || statusFilter.value === 'done';

  groupsBox.innerHTML =
    renderGroup('overdue', 'Overdue', groups.overdue, true) +
    renderGroup('upcoming', 'Upcoming', groups.upcoming, true) +
    renderGroup('done', 'Done', groups.done, showDone);
}

function renderGroup(key, name, tasks, isOpen) {
  const title = name + ' (' + tasks.length + ')';

  // The Done group title is a button that folds and unfolds it.
  let head = `<h2 class="group-title">${title}</h2>`;
  if (key === 'done') {
    head = `
      <h2 class="group-title">
        <button class="group-toggle" type="button" data-action="toggle-done" aria-expanded="${isOpen}">
          <span class="arrow" aria-hidden="true">${isOpen ? '▾' : '▸'}</span> ${title}
        </button>
      </h2>`;
  }

  if (!isOpen) {
    return `<section class="group group-${key}">${head}</section>`;
  }

  let rows = '';
  for (const task of tasks) {
    rows += renderTaskRow(task);
  }
  if (tasks.length === 0) {
    rows = '<li class="group-empty">Nothing here.</li>';
  }
  return `<section class="group group-${key}">${head}<ul class="task-list">${rows}</ul></section>`;
}

function renderTaskRow(task) {
  const courseName = getCourseName(data.courses, task.courseId);
  const color = getCourseColor(data.courses, task.courseId);
  const title = escapeHtml(task.title);
  const id = escapeHtml(task.id);

  return `
    <li class="task-row urgency-${getUrgency(task)}" id="row-${id}">
      <span class="course-dot" style="background:${color}" aria-hidden="true"></span>
      <div class="task-main">
        <p class="task-title" title="${title}">${title}</p>
        <p class="task-meta">${escapeHtml(courseName)} · ${formatDue(task.due)} · ${TYPE_LABELS[task.type]}</p>
      </div>
      <div class="task-side">
        ${renderBadge(task)}
        <button class="status-btn status-${task.status}" type="button" data-action="status" data-id="${id}"
          title="Click to change the status">${STATUS_LABELS[task.status]}</button>
        <button class="btn-small" type="button" data-action="edit" data-id="${id}">Edit</button>
        <button class="btn-small btn-danger" type="button" data-action="delete" data-id="${id}">Delete</button>
      </div>
    </li>`;
}

// Scroll to a task row and flash it for a moment.
function highlightTask(id) {
  const row = document.getElementById('row-' + id);
  if (!row) {
    return;
  }
  row.scrollIntoView({ block: 'center', behavior: 'smooth' });
  row.classList.add('flash');
  setTimeout(function () {
    row.classList.remove('flash');
  }, 2000);
}


// ----- Buttons in the list -----

function handleListClick(event) {
  const button = event.target.closest('button[data-action]');
  if (!button) {
    return;
  }
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'status') {
    changeStatus(id);
  } else if (action === 'edit') {
    openForm(findTask(id));
  } else if (action === 'delete') {
    deleteTask(id);
  } else if (action === 'toggle-done') {
    doneOpen = !doneOpen;
    renderList();
  } else if (action === 'add') {
    openForm(null);
  } else if (action === 'clear') {
    clearFilters();
    renderList();
  }
}

// To do -> In progress -> Done -> To do
function changeStatus(id) {
  const task = findTask(id);
  if (task.status === 'todo') {
    task.status = 'doing';
  } else if (task.status === 'doing') {
    task.status = 'done';
  } else {
    task.status = 'todo';
  }
  saveData(data);
  renderList();

  // Keep keyboard focus on the same button if the row is still shown.
  const row = document.getElementById('row-' + id);
  if (row) {
    row.querySelector('.status-btn').focus();
  }
}

function deleteTask(id) {
  const task = findTask(id);
  const ok = confirm('Delete "' + task.title + '"?\nThis cannot be undone.');
  if (!ok) {
    return;
  }
  data.assignments = data.assignments.filter(function (item) {
    return item.id !== id;
  });
  saveData(data);
  renderList();
}


// ----- Add and edit form -----

function openForm(task) {
  clearErrors();
  fillCourseInput();
  editingId = task ? task.id : null;

  if (task) {
    document.getElementById('form-title').textContent = 'Edit task';
    titleInput.value = task.title;
    courseInput.value = task.courseId;
    dateInput.value = task.due.slice(0, 10);
    timeInput.value = task.due.slice(11, 16);
    form.querySelector(`input[name="type"][value="${task.type}"]`).checked = true;
  } else {
    document.getElementById('form-title').textContent = 'Add task';
    form.reset();
    // Start with the course that is being filtered, if any.
    if (courseFilter.value !== 'all') {
      courseInput.value = courseFilter.value;
    }
  }

  if (data.courses.length === 0) {
    showError(courseInput, 'course-error', 'Add a course on the Courses page first.');
  }

  dialog.showModal();
  titleInput.focus();
}

function fillCourseInput() {
  let html = '';
  for (const course of data.courses) {
    html += `<option value="${escapeHtml(course.id)}">${escapeHtml(course.name)}</option>`;
  }
  courseInput.innerHTML = html;
}

function showError(input, errorId, message) {
  input.classList.add('invalid');
  input.setAttribute('aria-invalid', 'true');
  document.getElementById(errorId).textContent = message;
}

function clearErrors() {
  for (const input of [titleInput, courseInput, dateInput]) {
    input.classList.remove('invalid');
    input.removeAttribute('aria-invalid');
  }
  document.getElementById('title-error').textContent = '';
  document.getElementById('course-error').textContent = '';
  document.getElementById('date-error').textContent = '';
}

function saveForm(event) {
  event.preventDefault();
  clearErrors();

  const title = titleInput.value.trim();
  const courseId = courseInput.value;
  const date = dateInput.value;
  const time = timeInput.value === '' ? '23:59' : timeInput.value.slice(0, 5);
  const type = form.querySelector('input[name="type"]:checked').value;

  // Show a red message under every empty field.
  let isValid = true;
  if (title === '') {
    showError(titleInput, 'title-error', 'Please enter a title.');
    isValid = false;
  }
  if (!findCourse(data.courses, courseId)) {
    showError(courseInput, 'course-error', 'Add a course on the Courses page first.');
    isValid = false;
  }
  if (date === '' || !isValidDue(date + 'T' + time)) {
    showError(dateInput, 'date-error', 'Please choose a due date.');
    isValid = false;
  }
  if (!isValid) {
    const firstInvalid = form.querySelector('.invalid');
    firstInvalid.focus();
    return;
  }

  const due = date + 'T' + time;
  let savedId = editingId;

  if (editingId) {
    const task = findTask(editingId);
    task.title = title;
    task.courseId = courseId;
    task.due = due;
    task.type = type;
  } else {
    savedId = makeId('task');
    data.assignments.push({
      id: savedId,
      title: title,
      courseId: courseId,
      due: due,
      type: type,
      status: 'todo'
    });
  }

  saveData(data);
  dialog.close();

  // If the filters would hide the new task, clear them so it can be seen.
  const isShown = getFilteredTasks().some(function (task) {
    return task.id === savedId;
  });
  if (!editingId && !isShown) {
    clearFilters();
  }

  renderList();
  highlightTask(savedId);
}
