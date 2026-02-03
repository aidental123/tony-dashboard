# Tony Dashboard 🦞

A simple Kanban-style project management board for Western Surgical & Sedation.

## Features

- **4 columns**: Backlog, In Progress, In Review, Done
- **Drag & drop** tasks between columns
- **Create, edit, delete** tasks
- **Due date tracking** with visual indicators (overdue = red, due soon = yellow)
- **Persistent storage** using browser localStorage
- **Keyboard shortcuts**: `Ctrl+N` for new task, `Esc` to close modal

## How to Run

### Option 1: Direct File (Simplest)
Just open `index.html` in your browser:
```bash
open index.html  # macOS
xdg-open index.html  # Linux
start index.html  # Windows
```

### Option 2: Local Server (Recommended)
Using Python:
```bash
cd ~/tony-dashboard
python3 -m http.server 8080
```
Then open http://localhost:8080

Using Node.js:
```bash
npx serve .
```

## Data Storage

Tasks are stored in your browser's localStorage under the key `tony-dashboard-tasks`. 

To export your data, open browser console and run:
```javascript
console.log(localStorage.getItem('tony-dashboard-tasks'));
```

To import data:
```javascript
localStorage.setItem('tony-dashboard-tasks', 'YOUR_JSON_DATA_HERE');
location.reload();
```

## Tech Stack

- Pure HTML5, CSS3, JavaScript (no frameworks)
- CSS Grid & Flexbox for layout
- Native Drag & Drop API
- localStorage for persistence

---

Built by Tony 🦞 for Heath @ Western Surgical & Sedation
