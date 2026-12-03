// Courses: one card per course with a progress bar, plus the add course form.

let data = loadData();

// Colors offered for a new course, in this order.
const COLOR_CHOICES = ['#2563EB', '#7C3AED', '#0891B2', '#16A34A', '#64748B', '#1E3A8A', '#9333EA', '#4F46E5'];

const courseList = document.getElementById('course-list');
const courseForm = document.getElementById('course-form');
const nameInput = document.getElementById('course-name');
const colorInput = document.getElementById('course-color');

courseForm.addEventListener('submit', addCourse);
courseList.addEventListener('click', handleCardClick);
courseList.addEventListener('change', handleColorChange);

renderCourses();
colorInput.value = getNextColor();


function getTasksOfCourse(courseId) {
  return data.assignments.filter(function (task) {
    return task.courseId === courseId;
  });
}

function renderCourses() {
  if (data.courses.length === 0) {
    courseList.innerHTML = `
      <div class="empty-state">
        <p>No courses yet</p>
        <p class="muted">Add your first course with the form below.</p>
      </div>`;
    return;
  }

  let html = '';
  for (const course of data.courses) {
    html += renderCourseCard(course);
  }
  courseList.innerHTML = html;
}

function renderCourseCard(course) {
  const tasks = getTasksOfCourse(course.id);
  let doneCount = 0;
  let overdueCount = 0;
  for (const task of tasks) {
    if (task.status === 'done') {
      doneCount += 1;
    }
    if (isOverdue(task)) {
      overdueCount += 1;
    }
  }

  // Completion rate = done / all, rounded to a whole percent.
  let percent = 0;
  let countText = 'No tasks';
  let percentText = 'No tasks';
  if (tasks.length > 0) {
    percent = Math.round((doneCount / tasks.length) * 100);
    countText = doneCount + ' / ' + tasks.length + ' done';
    percentText = percent + '%';
  }

  let overdueText = '';
  if (overdueCount > 0) {
    overdueText = `<p class="course-overdue">${overdueCount} overdue</p>`;
  }

  const name = escapeHtml(course.name);
  const id = escapeHtml(course.id);

  return `
    <article class="course-card" style="border-top-color:${course.color}">
      <div class="course-card-head">
        <h2 class="course-name" title="${name}">${name}</h2>
        <label class="color-picker" title="Change color">
          <span class="visually-hidden">Color for ${name}</span>
          <input type="color" value="${course.color}" data-id="${id}">
        </label>
      </div>
      <p class="course-count">${countText}</p>
      <div class="progress" role="progressbar" aria-label="${name} completion"
        aria-valuemin="0" aria-valuemax="100" aria-valuenow="${percent}">
        <div class="progress-fill" style="width:${percent}%; background:${course.color}"></div>
      </div>
      <p class="course-percent">${percentText}</p>
      ${overdueText}
      <div class="course-actions">
        <a class="text-link" href="assignments.html?course=${encodeURIComponent(course.id)}">View tasks</a>
        <button class="btn-small btn-danger" type="button" data-action="delete" data-id="${id}">Delete</button>
      </div>
    </article>`;
}

function handleCardClick(event) {
  const button = event.target.closest('button[data-action="delete"]');
  if (button) {
    deleteCourse(button.dataset.id);
  }
}

// Pick a new color for an existing course.
function handleColorChange(event) {
  if (event.target.type !== 'color') {
    return;
  }
  const course = findCourse(data.courses, event.target.dataset.id);
  course.color = event.target.value;
  saveData(data);
  renderCourses();
}

// Deleting a course also deletes its tasks, so the message says how many.
function deleteCourse(id) {
  const course = findCourse(data.courses, id);
  const taskCount = getTasksOfCourse(id).length;

  let message = 'Delete the course "' + course.name + '"?';
  if (taskCount === 1) {
    message += '\n1 task in this course will also be deleted.';
  } else if (taskCount > 1) {
    message += '\n' + taskCount + ' tasks in this course will also be deleted.';
  }
  if (!confirm(message)) {
    return;
  }

  data.courses = data.courses.filter(function (item) {
    return item.id !== id;
  });
  data.assignments = data.assignments.filter(function (task) {
    return task.courseId !== id;
  });
  saveData(data);
  renderCourses();
  colorInput.value = getNextColor();
}

function addCourse(event) {
  event.preventDefault();
  const name = nameInput.value.trim();
  const error = document.getElementById('course-name-error');

  let message = '';
  if (name === '') {
    message = 'Please enter a course name.';
  } else if (hasCourseName(name)) {
    message = 'This course already exists.';
  }
  if (message !== '') {
    error.textContent = message;
    nameInput.classList.add('invalid');
    nameInput.setAttribute('aria-invalid', 'true');
    nameInput.focus();
    return;
  }

  error.textContent = '';
  nameInput.classList.remove('invalid');
  nameInput.removeAttribute('aria-invalid');

  data.courses.push({ id: makeId('course'), name: name, color: colorInput.value.toUpperCase() });
  saveData(data);
  renderCourses();

  nameInput.value = '';
  colorInput.value = getNextColor();
}

// Course names are compared without upper and lower case.
function hasCourseName(name) {
  for (const course of data.courses) {
    if (course.name.toLowerCase() === name.toLowerCase()) {
      return true;
    }
  }
  return false;
}

// The first color in the list that no course is using yet.
function getNextColor() {
  for (const color of COLOR_CHOICES) {
    const used = data.courses.some(function (course) {
      return course.color.toUpperCase() === color;
    });
    if (!used) {
      return color;
    }
  }
  return COLOR_CHOICES[0];
}
