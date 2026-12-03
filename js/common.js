// common.js
// helpers shared by every page: d-day rules, sorting, formatting, nav menu

const STATUS_LABELS = { todo: "To do", doing: "In progress", done: "Done" };
const NEXT_STATUS = { todo: "doing", doing: "done", done: "todo" };
const TYPE_LABELS = { lms: "LMS", personal: "Personal" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_MS = 24 * 60 * 60 * 1000;

// "2026-12-10T23:59" is read as local time
function dueDate(task) {
  return new Date(task.due);
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

// calendar days from today to the due day, time is ignored
// round() keeps it right on daylight saving days
function daysLeft(task) {
  const today = startOfDay(new Date());
  const day = startOfDay(dueDate(task));
  return Math.round((day - today) / DAY_MS);
}

function isOverdue(task) {
  return task.status !== "done" && new Date() > dueDate(task);
}

// due today to D-3
function isDueSoon(task) {
  return task.status !== "done" && !isOverdue(task) && daysLeft(task) <= 3;
}

// rolling 7 days: today to 6 days later
function isThisWeek(task) {
  return task.status !== "done" && !isOverdue(task) && daysLeft(task) <= 6;
}

function dDayLabel(task) {
  if (task.status === "done") return "Done";
  const n = daysLeft(task);
  if (n === 0) return "D-day";
  if (n > 0) return "D-" + n;
  return "D+" + -n;
}

// css class for the urgency color
function urgencyClass(task) {
  if (task.status === "done") return "is-done";
  if (isOverdue(task)) return "is-overdue";
  if (isDueSoon(task)) return "is-soon";
  return "";
}

// text label so the color is never the only hint
function urgencyText(task) {
  if (task.status === "done") return "";
  if (isOverdue(task)) return "Overdue";
  if (isDueSoon(task)) return "Due soon";
  return "";
}

function findCourse(data, courseId) {
  const course = data.courses.find((c) => c.id === courseId);
  return course || { id: "", name: "No course", color: "#9CA3AF" };
}

// closest due first, then course name, then title
function sortByDue(tasks, data) {
  return tasks.slice().sort((a, b) => {
    const diff = dueDate(a) - dueDate(b);
    if (diff !== 0) return diff;
    const byCourse = findCourse(data, a.courseId).name.localeCompare(findCourse(data, b.courseId).name);
    if (byCourse !== 0) return byCourse;
    return a.title.localeCompare(b.title);
  });
}

// split into overdue / upcoming / done
// done is shown with the most recent due date first
function groupTasks(tasks, data) {
  const sorted = sortByDue(tasks, data);
  return {
    overdue: sorted.filter((t) => isOverdue(t)),
    upcoming: sorted.filter((t) => t.status !== "done" && !isOverdue(t)),
    done: sorted.filter((t) => t.status === "done").reverse(),
  };
}

// "Fri, Dec 4 · 23:59"
function formatDue(task) {
  const d = dueDate(task);
  return WEEKDAYS[d.getDay()] + ", " + MONTHS[d.getMonth()] + " " + d.getDate() + " · " + task.due.slice(11, 16);
}

// "Thursday, December 3"
function formatToday() {
  return new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

// task titles come from the user, so never put them in html as is
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// menu button on small screens
function setupNav() {
  const button = document.querySelector(".menu-button");
  const links = document.querySelector(".nav-links");
  if (!button || !links) return;

  button.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    button.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

setupNav();
