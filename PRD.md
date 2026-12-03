# LMS: Let Me Submit

Product Requirements Document for Assignment 3, Introduction to AI Programming (2026 Fall).
Written by Dudeul Kim, student ID 20230838. Dec 3, 2026.

## 1. Product Overview

LMS: Let Me Submit is a personal deadline board that collects every assignment from every course into one list, sorted by how soon it is due. It is made for undergraduate students who take several courses and lose track of deadlines spread across them. It does not replace the school LMS. Students still submit work on the LMS, and use Let Me Submit to see what to do next.

The school LMS is good at storing course materials and receiving submissions, but it is hard to use for planning a week. The table below shows the gaps this service fills.

| What the current LMS does | What Let Me Submit does |
| --- | --- |
| The dashboard shows only the number of assignments, not which one is urgent | Shows every upcoming deadline in one list, closest first, with a D-day label |
| Deadlines are checked by opening each course one by one | Collects deadlines from all courses on one page |
| "Sort by deadline" works only inside a single course | Sorts across all courses at once |
| The calendar shows titles but not my progress | Each task has a status: To do, In progress or Done |
| Only LMS assignments can be tracked | Personal tasks (team meetings, quizzes on other sites, my own goals) can be added too |

**Out of scope:** login and user accounts, a server or database, automatic sync with the school LMS, and push notifications. All data is entered by the user and saved in the browser.

## 2. Target Users

The main users are undergraduate students who take 5 to 6 courses in one semester and have deadlines spread across several places: the school LMS, homework sites such as MyMathLab or Gradescope, and team projects.

**Pain points**

- They check each course page one by one to find out what is due this week.
- They miss deadlines that are not on the LMS, such as team meetings or self-set goals.
- They cannot see at a glance how much work is left in each course.
- Near the end of the semester, many deadlines pile up in the same few days.

**Persona (fictional)**

Jiwoo is a third-year student taking 6 courses. On Monday morning she wants to know what is due this week and which task to start first. Right now she opens 6 course pages, writes the dates in a notes app, and still forgets the team meeting on Wednesday. She wants one page that shows everything in order.

## 3. Project Goals

Each goal below can be checked on the final deployed site.

| # | Goal | How it is checked |
| --- | --- | --- |
| G1 | See all upcoming deadlines in one place | The Dashboard shows the most urgent tasks within 5 seconds of opening the site |
| G2 | Add a new task quickly | A task with title, course and due date can be added in under 30 seconds |
| G3 | Track progress, not just dates | Every task has 3 statuses (To do, In progress, Done) and each course shows a completion rate |
| G4 | Keep data without an account | Tasks remain after refreshing or reopening the browser (localStorage), no login needed |
| G5 | Anyone can use it | The site is deployed on Vercel with a public URL and works on both a laptop and a phone |

## 4. Core User Scenario

Jiwoo plans her week on Monday morning in about 3 minutes.

1. She opens Let Me Submit. The Dashboard shows summary cards: 12 tasks left, 4 due this week, 1 overdue.
2. Below the cards, she sees the 5 most urgent tasks. The overdue one is marked in red, and one due tomorrow shows "D-1" in amber.
3. She goes to the Assignments page and filters by "Data Structures" to see only that course.
4. She remembers a team meeting on Wednesday, so she adds it as a personal task with the course "Team Project" and a due time of 19:00.
5. She starts the lab report and changes its status from To do to In progress with one click.
6. On Thursday she submits the report on the school LMS, then marks it Done on Let Me Submit.
7. The course progress bar goes up, and the Dashboard card "This week" goes down by one.

## 5. Feature List

All Must-have features will be in the final site. Should-have features are planned and will be added after the Must-haves work. Nice-to-have features are added only if time allows.

| ID | Feature | Description | Priority |
| --- | --- | --- | --- |
| F1 | Unified task list | All tasks from all courses in one list, grouped into Overdue, Upcoming and Done, sorted by due date | Must |
| F2 | Add and delete tasks | Form with title, course, due date and time, and type (LMS assignment or personal task). Delete asks for confirmation | Must |
| F3 | Status change | One click moves a task between To do, In progress and Done | Must |
| F4 | D-day and urgency colors | Each task shows D-day (D-3, D-day, D+1). Overdue is red, due within 3 days is amber, done is gray | Must |
| F5 | Filter and search | Filter by course and status, search by title | Must |
| F6 | Saved data and sample data | Data is saved in localStorage. First visit loads sample tasks, and a reset button restores them | Must |
| F7 | Dashboard summary | Cards for total left, due this week, overdue and done, plus the top 5 urgent tasks | Must |
| F8 | Course management | Add or remove courses, pick a color, see a progress bar per course | Should |
| F9 | Edit a task | Change the title, course or due date of an existing task | Should |
| F10 | Calendar view | Month view with tasks on their due dates, colored by course | Should |
| F11 | Responsive layout | Works on screens from 360 px (phone) to desktop | Should |
| F12 | Import from LMS calendar | Load deadlines from an .ics file exported from the LMS calendar | Nice-to-have |
| F13 | Backup | Export and import all data as a JSON file | Nice-to-have |

### Behavior rules

These rules decide how every list, badge and card is calculated. All times use the device's local time.

| Rule | Definition |
| --- | --- |
| Default due time | If no time is entered, the due time is 23:59 |
| Overdue | Status is not Done and the current time is past the due date and time. A task due 23:59 becomes overdue at 00:00 the next day |
| D-day label | Counted in calendar days, time ignored. Due today = "D-day", 2 days left = "D-2", 1 day late = "D+1". Done tasks show "Done" instead |
| Due soon (amber) | Not Done, not overdue, and due within 3 days (D-day to D-3) |
| Due this week | Not Done, not overdue, and due from today to 6 days later (a rolling 7 days, not Monday to Sunday) |
| Sort order | Overdue and Upcoming: closest due first. Same due time: by course name, then title. Done: most recently due first |
| Status cycle | Each click moves To do → In progress → Done → To do |
| Completion rate | Done tasks ÷ all tasks in the course, rounded to a whole percent. A course with no tasks shows "No tasks" |

### Acceptance criteria (Must features)

A Must feature is finished only when every check below passes on the deployed site.

- **F1 Unified task list**
  - Tasks from all courses appear in one list, split into Overdue, Upcoming and Done.
  - Each group follows the sort order in the rules above.
  - The group title shows its count, e.g. "Upcoming (11)".
- **F2 Add and delete**
  - A task is saved only when the title and due date are filled in.
  - The new task appears in the right place in the list without reloading the page.
  - Delete shows a confirm message with the task title, and nothing is deleted on Cancel.
- **F3 Status change**
  - One click on the status button moves the task to the next status.
  - A task marked Done moves to the Done group right away.
- **F4 D-day and urgency colors**
  - Every task shows a D-day label calculated by the rules above.
  - Overdue tasks are red and due soon tasks are amber, and both also have the text label.
- **F5 Filter and search**
  - Course and status filters can be used together.
  - Search matches part of the title and ignores upper and lower case.
  - A "Clear" button resets the filters and the search box.
- **F6 Saved data and sample data**
  - After adding, editing or deleting, a page refresh shows the same data.
  - The first visit shows the sample data from section 7.
  - Reset asks for confirmation, then restores the sample data.
- **F7 Dashboard summary**
  - The 4 cards (Left, This week, Overdue, Done) match the counts on the Assignments page.
  - The urgent list shows the 5 closest tasks that are not Done, overdue ones first.
  - Clicking a task in the urgent list opens the Assignments page.

### Edge cases

| Situation | What the site does |
| --- | --- |
| No tasks at all | The list shows "No tasks yet" and an Add task button. Dashboard cards show 0 |
| Title or due date is empty | The form is not saved and a red message appears under the empty field |
| Due date in the past | Allowed, so late work can still be tracked. The task shows as overdue right away |
| Filter or search finds nothing | Shows "No tasks match" and the Clear button |
| A course with tasks is deleted | The confirm message says how many tasks will be deleted with it. Cancel keeps everything |
| Very long title | Cut to one line with "...". The full title shows on hover and in the edit form |
| Saved data is broken or missing | The site loads the sample data again instead of showing a blank page |

## 6. Page Structure

The site has 5 pages. A top navigation bar is shared by every page, the current page is highlighted, and the logo always goes back to the Dashboard. On a phone, the menu folds into a button.

| Page | File | Purpose | Main features |
| --- | --- | --- | --- |
| Dashboard | index.html | See what is urgent right now | F7 summary cards, top 5 urgent tasks, quick add button |
| Assignments | assignments.html | Manage every task in one list | F1 to F5, F9 |
| Courses | courses.html | See progress by course | F8 course list, colors, progress bars |
| Calendar | calendar.html | See deadlines by date | F10 month view, move between months |
| About | about.html | Explain the service and how to use it | Short guide, data notice (saved only in this browser), reset button (F6) |

### Page layouts

Every page starts with the shared navigation bar. Below it, each page is laid out as follows.

- **Dashboard:** page title and "+ Add task" button on top, 4 summary cards in a row, then the 5 most urgent tasks.
- **Assignments:** "+ Add task" button, a filter row (course, status, search), then the Overdue, Upcoming and Done groups. Done is folded by default. Add and edit open the same form in a pop-up.
- **Courses:** one card per course with its color, name, "3 / 5 done" and a progress bar. An add course form sits at the bottom.
- **Calendar:** month title with previous and next buttons, then a 7-column grid. Each day shows up to 3 tasks as colored chips, and "+2 more" when there are more.
- **About:** what the service is, a 3-step how-to, a note that data stays in this browser, and the Reset button.

On a phone, the cards and filters stack into one column and the navigation folds into a menu button.

Each task row shows: a course color dot, the title, a small line with course name, due date and time and type (LMS or Personal), the D-day badge, the status button, and Edit and Delete buttons.

## 7. Technical Requirements

The site is a static website built with plain HTML, CSS and JavaScript. It needs no server, no build step and no framework.

| Item | Choice |
| --- | --- |
| Markup | HTML5 |
| Style | CSS3 with Flexbox and Grid, one shared style sheet |
| Logic | Vanilla JavaScript (ES6) |
| Data storage | Browser localStorage, saved as JSON |
| Version control | Git, new public GitHub repository (let-me-submit) |
| Deployment | Vercel (static site, auto deploy on every push) |
| Supported browsers | Latest Chrome, Safari and Edge, screens 360 px and wider |
| Tools | VS Code, Claude Code, Git |

No external JavaScript library is used. The only outside resource is the Pretendard web font, loaded from a CDN. All data is stored under one localStorage key, `letMeSubmit`, so Reset only has to clear that key.

**Data model**

```
course:     { id, name, color }
assignment: { id, title, courseId, due, type, status }
  due    = date and time as an ISO string, e.g. "2026-12-10T23:59"
  type   = "lms" or "personal"
  status = "todo", "doing" or "done"
```

**Sample data**

The first visit loads 5 courses and 14 tasks. Due dates are set relative to the day the site is first opened, so the demo always has overdue, due soon and later tasks, even when it is opened after the deadline of this assignment.

| Course | Color |
| --- | --- |
| Data Structures | #2563EB (blue) |
| Linear Algebra | #7C3AED (violet) |
| General Physics | #0891B2 (cyan) |
| AI Programming | #16A34A (green) |
| Team Project | #64748B (slate) |

| Title | Course | Type | Due | Status |
| --- | --- | --- | --- | --- |
| Assignment 2 | AI Programming | lms | Today − 8, 23:59 | done |
| Lab report 3 | General Physics | lms | Today − 5, 23:59 | done |
| Lab 6: Binary search tree | Data Structures | lms | Today − 1, 23:59 | todo |
| Lab report 5 | Data Structures | lms | Today + 1, 23:59 | todo |
| Problem set 9 | Linear Algebra | lms | Today + 2, 23:59 | doing |
| Physics HW 10 | General Physics | personal | Today + 4, 18:00 | todo |
| Assignment 3: Web project | AI Programming | lms | Today + 6, 23:59 | doing |
| Problem set 10 | Linear Algebra | lms | Today + 9, 23:59 | todo |
| Lab report 4 | General Physics | lms | Today + 10, 23:59 | todo |
| Exam review notes | AI Programming | personal | Today + 12, 20:00 | todo |
| Final presentation slides | Team Project | personal | Today + 13, 18:00 | todo |
| Final project | Data Structures | lms | Today + 16, 23:59 | todo |
| Final exam | Linear Algebra | personal | Today + 18, 09:00 | todo |
| Team meeting notes | Team Project | personal | Today + 20, 21:00 | todo |

With this data the Dashboard shows 12 left, 4 due this week, 1 overdue and 2 done, which matches the scenario in section 4.

**File structure**

```
let-me-submit/
  index.html
  assignments.html
  courses.html
  calendar.html
  about.html
  css/style.css
  js/storage.js      (load, save, sample data)
  js/common.js       (navigation, D-day helper)
  js/dashboard.js
  js/assignments.js
  js/courses.js
  js/calendar.js
  README.md
```

## 8. Design Requirements

The look is clean and card-based, with its own identity. The KENTECH logo, the school colors and the LMS screens are not copied.

**Colors**

| Role | Color | Hex |
| --- | --- | --- |
| Main (buttons, links, logo) | Deep teal | #0F766E |
| Overdue | Red | #DC2626 |
| Due within 3 days | Amber | #D97706 |
| Done | Gray | #9CA3AF |
| Background | Off-white | #F8FAFC |

**Logo and type**

- My own wordmark "LMS: Let Me Submit" with a small check mark icon, drawn in SVG.
- Font: Pretendard, with the system font as a fallback, so Korean and English both read well.

**Layout**

- Content width up to about 1100 px, centered.
- Cards in a grid on desktop, stacked in one column on a phone.

**Navigation**

- The same top bar on every page: the logo on the left links to the Dashboard, and the 5 page links sit on the right.
- The current page link is underlined in the main color.
- Below 768 px width, the links fold into a menu button that opens a dropdown.
- Every page is one click away from any other page.

**UX principles**

- Urgent first: the closest deadline is always at the top.
- One click to change a status.
- Never lose data by mistake: delete and reset ask for confirmation.
- Use terms students already know from the LMS (assignment, due date, course).
- Never rely on color alone: every color also has a text label such as "Overdue" or "D-2".

## 9. Milestones

The first version goes live on Vercel by Dec 8, so every later change is tested on the real site.

| Dates | Milestone | Output |
| --- | --- | --- |
| Dec 3 to 4 | Topic and PRD draft | This document |
| Dec 5 | PRD final | PRD checked against the 9 required parts |
| Dec 6 to 8 | Prototype and deploy | Dashboard, Assignments, localStorage, first Vercel URL |
| Dec 9 to 12 | Final implementation | Courses, Calendar, About, Should-have features |
| Dec 13 to 14 | Testing and bug fixes | Phone layout, edge cases (empty list, past dates) |
| Dec 15 | README and AI report | README with URL, AI development report draft |
| Dec 16 | Final deployment and PDF | Final version live on Vercel, all links checked, PRD and report saved as PDF |
| Dec 17 | Submit by 23:59 | Files and links uploaded to the LMS |
