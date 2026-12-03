// Load and save all data under one localStorage key, and build the sample data.
//
// Saved shape:
// {
//   courses:     [{ id, name, color }],
//   assignments: [{ id, title, courseId, due, type, status }]
// }

const STORAGE_KEY = 'letMeSubmit';

// Read the saved data. Missing or broken data is replaced by the sample data.
function loadData() {
  let text = null;
  try {
    text = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    console.warn('localStorage is not available.', error);
  }

  if (text !== null) {
    try {
      const data = JSON.parse(text);
      if (isValidData(data)) {
        return data;
      }
    } catch (error) {
      console.warn('Saved data is broken. Loading the sample data.', error);
    }
  }

  // First visit, or the saved data could not be used.
  const sample = createSampleData();
  saveData(sample);
  return sample;
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    alert('Could not save your data in this browser.');
  }
}

// Clear the key and start again with fresh sample data.
function resetData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.warn('localStorage is not available.', error);
  }
  const sample = createSampleData();
  saveData(sample);
  return sample;
}

function isHexColor(value) {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value);
}

// Check every field, so one bad item cannot break a page.
function isValidData(data) {
  if (typeof data !== 'object' || data === null) {
    return false;
  }
  if (!Array.isArray(data.courses) || !Array.isArray(data.assignments)) {
    return false;
  }

  const courseIds = [];
  for (const course of data.courses) {
    if (typeof course !== 'object' || course === null) {
      return false;
    }
    if (typeof course.id !== 'string' || typeof course.name !== 'string' || !isHexColor(course.color)) {
      return false;
    }
    courseIds.push(course.id);
  }

  for (const task of data.assignments) {
    if (typeof task !== 'object' || task === null) {
      return false;
    }
    if (typeof task.id !== 'string' || typeof task.title !== 'string') {
      return false;
    }
    if (!courseIds.includes(task.courseId) || !isValidDue(task.due)) {
      return false;
    }
    if (task.type !== 'lms' && task.type !== 'personal') {
      return false;
    }
    if (task.status !== 'todo' && task.status !== 'doing' && task.status !== 'done') {
      return false;
    }
  }
  return true;
}

// Due date a number of days from today, e.g. makeDue(2, '23:59').
function makeDue(dayOffset, time) {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  return toDateString(date) + 'T' + time;
}

// Sample data from PRD section 7. Dates are relative to today.
function createSampleData() {
  const courses = [
    { id: 'course-ds', name: 'Data Structures', color: '#2563EB' },
    { id: 'course-la', name: 'Linear Algebra', color: '#7C3AED' },
    { id: 'course-phys', name: 'General Physics', color: '#0891B2' },
    { id: 'course-ai', name: 'AI Programming', color: '#16A34A' },
    { id: 'course-team', name: 'Team Project', color: '#64748B' }
  ];

  // [title, courseId, type, days from today, time, status]
  const rows = [
    ['Assignment 2', 'course-ai', 'lms', -8, '23:59', 'done'],
    ['Lab report 3', 'course-phys', 'lms', -5, '23:59', 'done'],
    ['Lab 6: Binary search tree', 'course-ds', 'lms', -1, '23:59', 'todo'],
    ['Lab report 5', 'course-ds', 'lms', 1, '23:59', 'todo'],
    ['Problem set 9', 'course-la', 'lms', 2, '23:59', 'doing'],
    ['Physics HW 10', 'course-phys', 'personal', 4, '18:00', 'todo'],
    ['Assignment 3: Web project', 'course-ai', 'lms', 6, '23:59', 'doing'],
    ['Problem set 10', 'course-la', 'lms', 9, '23:59', 'todo'],
    ['Lab report 4', 'course-phys', 'lms', 10, '23:59', 'todo'],
    ['Exam review notes', 'course-ai', 'personal', 12, '20:00', 'todo'],
    ['Final presentation slides', 'course-team', 'personal', 13, '18:00', 'todo'],
    ['Final project', 'course-ds', 'lms', 16, '23:59', 'todo'],
    ['Final exam', 'course-la', 'personal', 18, '09:00', 'todo'],
    ['Team meeting notes', 'course-team', 'personal', 20, '21:00', 'todo']
  ];

  const assignments = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    assignments.push({
      id: 'task-' + (i + 1),
      title: row[0],
      courseId: row[1],
      type: row[2],
      due: makeDue(row[3], row[4]),
      status: row[5]
    });
  }

  return { courses: courses, assignments: assignments };
}
