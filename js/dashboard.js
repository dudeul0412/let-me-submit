// dashboard.js
// summary cards and the 5 most urgent tasks

const data = loadData();
const groups = groupTasks(data.tasks, data);

function showCounts() {
  const left = data.tasks.filter((t) => t.status !== "done").length;
  const week = data.tasks.filter((t) => isThisWeek(t)).length;

  document.getElementById("count-left").textContent = left;
  document.getElementById("count-week").textContent = week;
  document.getElementById("count-overdue").textContent = groups.overdue.length;
  document.getElementById("count-done").textContent = groups.done.length;

  // the overdue card only turns red when something is actually late
  if (groups.overdue.length > 0) {
    document.getElementById("card-overdue").classList.add("is-overdue");
  }

  let line = formatToday() + " · ";
  if (week === 1) {
    line += "1 task due in the next 7 days";
  } else {
    line += week + " tasks due in the next 7 days";
  }
  document.getElementById("today-line").textContent = line;
}

function urgentRow(task) {
  const course = findCourse(data, task.courseId);
  const urgency = urgencyText(task);
  let meta = escapeHtml(course.name) + " · " + formatDue(task);
  if (urgency) {
    meta += ' · <span class="urgency">' + urgency + "</span>";
  }

  return `
    <li>
      <a class="task ${urgencyClass(task)}" href="assignments.html#task-${task.id}">
        <span class="course-dot" style="background:${course.color}"></span>
        <div class="task-main">
          <p class="task-title" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</p>
          <p class="task-meta">${meta}</p>
        </div>
        <div class="task-side">
          <span class="dday">${dDayLabel(task)}</span>
          <span class="status-text">${STATUS_LABELS[task.status]}</span>
        </div>
      </a>
    </li>`;
}

function showUrgent() {
  const list = document.getElementById("urgent-list");
  // overdue ones first, then the closest upcoming ones
  const urgent = groups.overdue.concat(groups.upcoming).slice(0, 5);

  if (urgent.length === 0) {
    let message = "Nothing left to do. Nice work!";
    if (data.tasks.length === 0) message = "No tasks yet.";
    list.innerHTML = `
      <li class="empty">
        <p>${message}</p>
        <a class="btn btn-primary" href="assignments.html?add=1">+ Add task</a>
      </li>`;
    return;
  }

  list.innerHTML = urgent.map(urgentRow).join("");
}

showCounts();
showUrgent();
