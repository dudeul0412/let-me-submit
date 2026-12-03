# LMS: Let Me Submit

A personal deadline board for university students. It collects every assignment from every course into one list, sorted by how soon it is due.

Assignment 3, Introduction to AI Programming (2026 Fall). See [PRD.md](PRD.md) for the full requirements.

- Live site: https://let-me-submit.vercel.app

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Dashboard | `index.html` | Summary cards (Left, This week, Overdue, Done) and the 5 most urgent tasks |
| Assignments | `assignments.html` | Every task in Overdue, Upcoming and Done groups, with filter, search, add, edit, delete and one-click status |
| Courses | `courses.html` | One card per course with a progress bar, color picker, and an add course form |
| Calendar | `calendar.html` | Month view with tasks on their due dates, colored by course |
| About | `about.html` | Short guide, data notice and the Reset button |

## How to run

There is no build step. Open `index.html` in a browser, or serve the folder with any static server:

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Files

```
index.html, assignments.html, courses.html, calendar.html, about.html
css/style.css        one shared style sheet
js/storage.js        load, save, sample data
js/common.js         navigation, date and D-day helpers, task rules
js/dashboard.js      Dashboard page
js/assignments.js    Assignments page
js/courses.js        Courses page
js/calendar.js       Calendar page
```

## Data

All data is saved in the browser's localStorage under one key, `letMeSubmit`. Nothing is sent to a server. The first visit loads sample data (5 courses, 14 tasks) with due dates relative to that day. Reset on the About page restores the sample data.

Built with plain HTML, CSS and JavaScript. The only outside resource is the [Pretendard](https://github.com/orioncactus/pretendard) font.
