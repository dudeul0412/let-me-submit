// assignments.js
// the main list: filters, add / edit / delete, one-click status change

let data = loadData();
let doneOpen = false; // remember if the done group is open
let editingId = null; // null means the form is adding a new task

const listArea = document.getElementById("list-area");
const courseFilter = document.getElementById("filter-course");
const statusFilter = document.getElementById("filter-status");
const searchBox = document.getElementById("filter-search");

const dialog = document.getElementById("task-dialog");
const form = document.getElementById("task-form");
const titleInput = document.getElementById("input-title");
const courseInput = document.getElementById("input-course");
const dateInput = document.getElementById("input-date");
const timeInput = document.getElementById("input-time");
const typeInput = document.getElementById("input-type");

// ---------- course dropdowns ----------

function fillCourseOptions() {
  let filterHtml = '<option value="all">All courses</option>';
  let formHtml = "";
  for (const c of data.courses) {
    filterHtml += `<option value="${c.id}">${escapeHtml(c.name)}</option>`;
    formHtml += `<option value="${c.id}">${escapeHtml(c.name)}</option>`;
  }
  if (data.courses.length === 0) {
    formHtml = '<option value="">No course</option>';
  }
  courseFilter.innerHTML = filterHtml;
  courseInput.innerHTML = formHtml;
}

// ---------- list ----------

function isFiltering() {
  return courseFilter.value !== "all" || statusFilter.value !== "all" || searchBox.value.trim() !== "";
}

function getFilteredTasks() {
  const course = courseFilter.value;
  const status = statusFilter.value;
  const word = searchBox.value.trim().toLowerCase();

  return data.tasks.filter((task) => {
    if (course !== "all" && task.courseId !== course) return false;
    if (status !== "all" && task.status !== status) return false;
    if (word && !task.title.toLowerCase().includes(word)) return false;
    return true;
  });
}

function taskRow(task) {
  const course = findCourse(data, task.courseId);
  const urgency = urgencyText(task);
  let meta = escapeHtml(course.name) + " · " + formatDue(task) + " · " + TYPE_LABELS[task.type];
  if (urgency) {
    meta += ' · <span class="urgency">' + urgency + "</span>";
  }

  return `
    <li class="task ${urgencyClass(task)}" id="task-${task.id}">
      <span class="course-dot" style="background:${course.color}"></span>
      <div class="task-main">
        <p class="task-title" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</p>
        <p class="task-meta">${meta}</p>
      </div>
      <div class="task-side">
        <span class="dday">${dDayLabel(task)}</span>
        <button class="status-btn status-${task.status}" type="button" data-action="status" data-id="${task.id}"
          title="Click to change status">${STATUS_LABELS[task.status]}</button>
        <button class="text-btn" type="button" data-action="edit" data-id="${task.id}">Edit</button>
        <button class="text-btn danger" type="button" data-action="delete" data-id="${task.id}">Delete</button>
      </div>
    </li>`;
}

function groupBlock(title, tasks) {
  return `
    <section class="group">
      <h2 class="group-title">${title} <span class="count">(${tasks.length})</span></h2>
      <ul class="task-list">${tasks.map(taskRow).join("")}</ul>
    </section>`;
}

function render() {
  if (data.tasks.length === 0) {
    listArea.innerHTML = `
      <div class="empty">
        <p>No tasks yet.</p>
        <button class="btn btn-primary" type="button" data-action="add">+ Add task</button>
      </div>`;
    return;
  }

  const tasks = getFilteredTasks();
  if (tasks.length === 0) {
    listArea.innerHTML = `
      <div class="empty">
        <p>No tasks match.</p>
        <button class="btn" type="button" data-action="clear">Clear</button>
      </div>`;
    return;
  }

  const groups = groupTasks(tasks, data);
  let html = "";
  if (groups.overdue.length > 0) html += groupBlock("Overdue", groups.overdue);
  if (groups.upcoming.length > 0) html += groupBlock("Upcoming", groups.upcoming);

  // done is folded by default so the list stays short
  if (groups.done.length > 0) {
    html += `
      <details class="group" id="done-group" ${doneOpen ? "open" : ""}>
        <summary class="group-title">Done <span class="count">(${groups.done.length})</span></summary>
        <ul class="task-list">${groups.done.map(taskRow).join("")}</ul>
      </details>`;
  }
  listArea.innerHTML = html;

  // the toggle event does not bubble, so listen on the element itself
  const doneGroup = document.getElementById("done-group");
  if (doneGroup) {
    doneGroup.addEventListener("toggle", () => {
      doneOpen = doneGroup.open;
    });
  }
}

// short highlight so the user can see what changed
function flashTask(id, scroll) {
  const row = document.getElementById("task-" + id);
  if (!row) return;
  if (scroll) row.scrollIntoView({ block: "center", behavior: "smooth" });
  row.classList.remove("flash");
  void row.offsetWidth; // restart the animation
  row.classList.add("flash");
}

function clearFilters() {
  courseFilter.value = "all";
  statusFilter.value = "all";
  searchBox.value = "";
  render();
}

// ---------- actions on each row ----------

listArea.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const action = button.dataset.action;
  const task = data.tasks.find((t) => t.id === button.dataset.id);

  if (action === "add") {
    openForm(null);
  } else if (action === "clear") {
    clearFilters();
  } else if (action === "status" && task) {
    task.status = NEXT_STATUS[task.status];
    if (task.status === "done") doneOpen = true; // so the task does not disappear from view
    saveData(data);
    render();
    flashTask(task.id, false);
  } else if (action === "edit" && task) {
    openForm(task);
  } else if (action === "delete" && task) {
    if (confirm('Delete "' + task.title + '"?')) {
      data.tasks = data.tasks.filter((t) => t.id !== task.id);
      saveData(data);
      render();
    }
  }
});

courseFilter.addEventListener("change", render);
statusFilter.addEventListener("change", render);
searchBox.addEventListener("input", render);
document.getElementById("clear-filters").addEventListener("click", clearFilters);

// ---------- add / edit form ----------

function showError(fieldId, errorId, show) {
  document.getElementById(fieldId).classList.toggle("has-error", show);
  document.getElementById(errorId).hidden = !show;
}

function openForm(task) {
  editingId = task ? task.id : null;
  showError("field-title", "error-title", false);
  showError("field-date", "error-date", false);

  if (task) {
    document.getElementById("form-title").textContent = "Edit task";
    document.getElementById("save-button").textContent = "Save";
    titleInput.value = task.title;
    courseInput.value = task.courseId;
    dateInput.value = task.due.slice(0, 10);
    timeInput.value = task.due.slice(11, 16);
    typeInput.value = task.type;
  } else {
    document.getElementById("form-title").textContent = "Add task";
    document.getElementById("save-button").textContent = "Add";
    form.reset();
    // start with the course that is being filtered, it is usually the one you want
    if (courseFilter.value !== "all") courseInput.value = courseFilter.value;
  }

  dialog.showModal();
  titleInput.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const date = dateInput.value;
  const time = timeInput.value || "23:59";

  showError("field-title", "error-title", title === "");
  showError("field-date", "error-date", date === "");
  if (title === "" || date === "") return;

  let id = editingId;
  if (editingId) {
    const task = data.tasks.find((t) => t.id === editingId);
    task.title = title;
    task.courseId = courseInput.value;
    task.due = date + "T" + time;
    task.type = typeInput.value;
  } else {
    id = makeId("t");
    data.tasks.push({
      id: id,
      title: title,
      courseId: courseInput.value,
      due: date + "T" + time,
      type: typeInput.value,
      status: "todo",
    });
  }

  saveData(data);
  dialog.close();

  // a new task should be visible even if the filters would hide it
  if (!getFilteredTasks().some((t) => t.id === id)) {
    courseFilter.value = "all";
    statusFilter.value = "all";
    searchBox.value = "";
  }
  render();
  flashTask(id, true);
});

document.getElementById("cancel-button").addEventListener("click", () => dialog.close());
document.getElementById("add-button").addEventListener("click", () => openForm(null));

// ---------- first load ----------

fillCourseOptions();
render();

// coming from the dashboard "+ Add task" button
if (new URLSearchParams(location.search).get("add") === "1") {
  openForm(null);
}

// coming from a task in the dashboard urgent list
if (location.hash.startsWith("#task-")) {
  const id = location.hash.slice(6);
  const task = data.tasks.find((t) => t.id === id);
  if (task) {
    if (task.status === "done") {
      doneOpen = true;
      render();
    }
    flashTask(id, true);
  }
}
