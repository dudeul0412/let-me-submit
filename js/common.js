// Shared code for every page: navigation, date helpers and task rules.

const ONE_DAY = 24 * 60 * 60 * 1000;
const ONE_MINUTE = 60 * 1000;

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STATUS_LABELS = { todo: 'To do', doing: 'In progress', done: 'Done' };
const TYPE_LABELS = { lms: 'LMS', personal: 'Personal' };

const NAV_LINKS = [
  { page: 'dashboard', href: 'index.html', label: 'Dashboard' },
  { page: 'assignments', href: 'assignments.html', label: 'Assignments' },
  { page: 'courses', href: 'courses.html', label: 'Courses' },
  { page: 'calendar', href: 'calendar.html', label: 'Calendar' },
  { page: 'about', href: 'about.html', label: 'About' }
];

// Logo: a small check mark icon next to the wordmark.
const LOGO_HTML = `
  <svg class="logo-icon" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    <rect width="32" height="32" rx="8" fill="#0F766E"></rect>
    <path d="M9 16.5l4.5 4.5L23 11.5" fill="none" stroke="#FFFFFF" stroke-width="3.5"
      stroke-linecap="round" stroke-linejoin="round"></path>
  </svg>
  <span class="logo-text"><strong>LMS:</strong> Let Me Submit</span>`;


// ----- Navigation -----

// Draw the top bar. The current page comes from <body data-page="...">.
function renderNav() {
  const header = document.getElementById('site-header');
  const currentPage = document.body.dataset.page;

  let linksHtml = '';
  for (const link of NAV_LINKS) {
    if (link.page === currentPage) {
      linksHtml += `<li><a class="nav-link active" href="${link.href}" aria-current="page">${link.label}</a></li>`;
    } else {
      linksHtml += `<li><a class="nav-link" href="${link.href}">${link.label}</a></li>`;
    }
  }

  header.innerHTML = `
    <nav class="nav container">
      <a class="logo" href="index.html" aria-label="LMS: Let Me Submit, go to Dashboard">${LOGO_HTML}</a>
      <button class="menu-button" type="button" aria-expanded="false" aria-controls="nav-links">
        Menu
      </button>
      <ul class="nav-links" id="nav-links">${linksHtml}</ul>
    </nav>`;

  // On a phone, the menu button opens and closes the link list.
  const menuButton = header.querySelector('.menu-button');
  const linkList = header.querySelector('.nav-links');
  menuButton.addEventListener('click', function () {
    const isOpen = linkList.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
}


// ----- Small helpers -----

// Make text safe to put inside HTML.
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pad2(number) {
  return String(number).padStart(2, '0');
}

// Date object -> "2026-12-10"
function toDateString(date) {
  return date.getFullYear() + '-' + pad2(date.getMonth() + 1) + '-' + pad2(date.getDate());
}

// "2026-12-10T23:59" -> Date object in local time
function parseDue(due) {
  const parts = due.split('T');
  const dateParts = parts[0].split('-');
  const timeParts = parts[1].split(':');
  return new Date(
    Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]),
    Number(timeParts[0]), Number(timeParts[1])
  );
}

// Check that a due string looks like "2026-12-10T23:59" and is a real date.
function isValidDue(due) {
  if (typeof due !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(due)) {
    return false;
  }
  const date = parseDue(due);
  // new Date() quietly rolls over bad dates (Feb 30 -> Mar 2), so compare back.
  return toDateString(date) === due.slice(0, 10) && date.getHours() === Number(due.slice(11, 13));
}

// "2026-12-10T23:59" -> "Thu, Dec 10, 23:59" (year is added if it is not this year)
function formatDue(due) {
  const date = parseDue(due);
  let text = WEEKDAY_NAMES[date.getDay()] + ', ' + MONTH_NAMES[date.getMonth()] + ' ' + date.getDate();
  if (date.getFullYear() !== new Date().getFullYear()) {
    text += ', ' + date.getFullYear();
  }
  return text + ', ' + pad2(date.getHours()) + ':' + pad2(date.getMinutes());
}

function makeId(prefix) {
  return prefix + '-' + Date.now() + '-' + Math.floor(Math.random() * 100000);
}

function findCourse(courses, courseId) {
  for (const course of courses) {
    if (course.id === courseId) {
      return course;
    }
  }
  return null;
}

function getCourseName(courses, courseId) {
  const course = findCourse(courses, courseId);
  return course ? course.name : '';
}

function getCourseColor(courses, courseId) {
  const course = findCourse(courses, courseId);
  return course ? course.color : '#9CA3AF';
}


// ----- Task rules (PRD section 5, Behavior rules) -----

// Days from today to the due date, counted in calendar days (time ignored).
function getDayDiff(due) {
  const dueDate = parseDue(due);
  const now = new Date();
  const dueDay = new Date(dueDate.getFullYear(), dueDate.getMonth(), dueDate.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Math.round keeps the count right on days with a daylight saving change.
  return Math.round((dueDay - today) / ONE_DAY);
}

// Overdue = not done and the due minute has fully passed.
// A task due 23:59 becomes overdue at 00:00 the next day.
function isOverdue(task) {
  if (task.status === 'done') {
    return false;
  }
  const dueTime = parseDue(task.due).getTime();
  return Date.now() >= dueTime + ONE_MINUTE;
}

// Due soon = not done, not overdue, due from today to 3 days later.
function isDueSoon(task) {
  if (task.status === 'done' || isOverdue(task)) {
    return false;
  }
  const diff = getDayDiff(task.due);
  return diff >= 0 && diff <= 3;
}

// Due this week = not done, not overdue, due from today to 6 days later.
function isDueThisWeek(task) {
  if (task.status === 'done' || isOverdue(task)) {
    return false;
  }
  const diff = getDayDiff(task.due);
  return diff >= 0 && diff <= 6;
}

// "D-day", "D-2", "D+1", or "Done".
function getDdayLabel(task) {
  if (task.status === 'done') {
    return 'Done';
  }
  const diff = getDayDiff(task.due);
  if (diff === 0) {
    return 'D-day';
  }
  if (diff > 0) {
    return 'D-' + diff;
  }
  return 'D+' + (-diff);
}

// One word for the color of a task: done, overdue, soon or normal.
function getUrgency(task) {
  if (task.status === 'done') {
    return 'done';
  }
  if (isOverdue(task)) {
    return 'overdue';
  }
  if (isDueSoon(task)) {
    return 'soon';
  }
  return 'normal';
}

// D-day badge. Red and amber badges also say "Overdue" or "Due soon" in words.
function renderBadge(task) {
  const urgency = getUrgency(task);
  let text = getDdayLabel(task);
  if (urgency === 'overdue') {
    text += ' · Overdue';
  } else if (urgency === 'soon') {
    text += ' · Due soon';
  }
  return `<span class="badge badge-${urgency}">${text}</span>`;
}

// Sort by due time. Same due time: by course name, then by title.
// newestFirst = true is used for the Done group.
function sortTasks(tasks, courses, newestFirst) {
  const sorted = tasks.slice();
  sorted.sort(function (a, b) {
    let diff = parseDue(a.due) - parseDue(b.due);
    if (newestFirst) {
      diff = -diff;
    }
    if (diff !== 0) {
      return diff;
    }
    const byCourse = getCourseName(courses, a.courseId).localeCompare(getCourseName(courses, b.courseId));
    if (byCourse !== 0) {
      return byCourse;
    }
    return a.title.localeCompare(b.title);
  });
  return sorted;
}

// Split tasks into the three groups, each one already sorted.
function groupTasks(tasks, courses) {
  const overdue = [];
  const upcoming = [];
  const done = [];
  for (const task of tasks) {
    if (task.status === 'done') {
      done.push(task);
    } else if (isOverdue(task)) {
      overdue.push(task);
    } else {
      upcoming.push(task);
    }
  }
  return {
    overdue: sortTasks(overdue, courses, false),
    upcoming: sortTasks(upcoming, courses, false),
    done: sortTasks(done, courses, true)
  };
}

// Numbers for the 4 Dashboard cards.
function getSummary(tasks) {
  const summary = { left: 0, thisWeek: 0, overdue: 0, done: 0 };
  for (const task of tasks) {
    if (task.status === 'done') {
      summary.done += 1;
    } else {
      summary.left += 1;
    }
    if (isOverdue(task)) {
      summary.overdue += 1;
    }
    if (isDueThisWeek(task)) {
      summary.thisWeek += 1;
    }
  }
  return summary;
}


// ----- Reset button (About page) -----

function setupResetButton() {
  const resetButton = document.getElementById('reset-button');
  if (!resetButton) {
    return;
  }
  const message = document.getElementById('reset-message');
  resetButton.addEventListener('click', function () {
    const ok = confirm('Reset all data?\nYour courses and tasks will be replaced with the sample data. This cannot be undone.');
    if (!ok) {
      return;
    }
    resetData();
    message.textContent = 'Sample data restored. Open the Dashboard to see it.';
  });
}


// Every page gets the top bar.
renderNav();
setupResetButton();
