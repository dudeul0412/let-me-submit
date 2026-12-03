// storage.js
// all data lives in localStorage under one key

const STORAGE_KEY = "letMeSubmit";

// sample courses for the first visit
const SAMPLE_COURSES = [
  { id: "c1", name: "Data Structures", color: "#2563EB" },
  { id: "c2", name: "Linear Algebra", color: "#7C3AED" },
  { id: "c3", name: "General Physics", color: "#0891B2" },
  { id: "c4", name: "AI Programming", color: "#16A34A" },
  { id: "c5", name: "Team Project", color: "#64748B" },
];

// [title, courseId, type, days from today, time, status]
// due dates are relative so the demo always has overdue and upcoming tasks
const SAMPLE_TASKS = [
  ["Assignment 2", "c4", "lms", -8, "23:59", "done"],
  ["Lab report 3", "c3", "lms", -5, "23:59", "done"],
  ["Lab 6: Binary search tree", "c1", "lms", -1, "23:59", "todo"],
  ["Lab report 5", "c1", "lms", 1, "23:59", "todo"],
  ["Problem set 9", "c2", "lms", 2, "23:59", "doing"],
  ["Physics HW 10", "c3", "personal", 4, "18:00", "todo"],
  ["Assignment 3: Web project", "c4", "lms", 6, "23:59", "doing"],
  ["Problem set 10", "c2", "lms", 9, "23:59", "todo"],
  ["Lab report 4", "c3", "lms", 10, "23:59", "todo"],
  ["Exam review notes", "c4", "personal", 12, "20:00", "todo"],
  ["Final presentation slides", "c5", "personal", 13, "18:00", "todo"],
  ["Final project", "c1", "lms", 16, "23:59", "todo"],
  ["Final exam", "c2", "personal", 18, "09:00", "todo"],
  ["Team meeting notes", "c5", "personal", 20, "21:00", "todo"],
];

// date -> "2026-12-03" in local time
function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function makeSampleData() {
  const tasks = [];
  for (let i = 0; i < SAMPLE_TASKS.length; i++) {
    const t = SAMPLE_TASKS[i];
    const day = new Date();
    day.setDate(day.getDate() + t[3]);
    tasks.push({
      id: "t" + (i + 1),
      title: t[0],
      courseId: t[1],
      type: t[2],
      due: toDateString(day) + "T" + t[4],
      status: t[5],
    });
  }

  // copy the courses so the sample list itself never changes
  const courses = SAMPLE_COURSES.map((c) => ({ ...c }));
  return { courses: courses, tasks: tasks };
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    // private mode or full storage, the page still works until refresh
    console.warn("could not save data", e);
  }
}

function loadData() {
  let data = null;
  try {
    data = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (e) {
    data = null;
  }

  // first visit, or the saved data is broken
  if (!data || !Array.isArray(data.courses) || !Array.isArray(data.tasks)) {
    data = makeSampleData();
    saveData(data);
  }
  return data;
}

function resetData() {
  const data = makeSampleData();
  saveData(data);
  return data;
}

// short unique id like "t-lq3k9x2a"
function makeId(prefix) {
  return prefix + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}
