# ✦ TaskFlow - MERN Stack App

A beautiful full-stack task and productivity management system built with the MERN stack, featuring a custom ambient-glow dark theme interface.

![TaskFlow Screenshot](screenshot.png)

## 🚀 Features
- ➕ **Dynamic Task Management:** Add new tasks, toggle execution status, or delete items instantly.
- ✏️ **Inline Text Editing:** Seamlessly edit and update task details with live persistence directly inside your database[cite: 3].
- 🔥 **Gamified Analytics:** Live progress bars tracking completion percentages alongside active day-streak indicators.
- 🎯 **Advanced Filter & Sort:** Filter task matrices smoothly by completion status or priority tiers, or sort by urgency/timeline.
- 📅 **Smart Due Dates:** Automated date parsing engine flagging cards directly as *Today*, *Tomorrow*, or *Overdue*.
- ⚡ **Optimistic UI Updates:** State changes reflect immediately on the screen for a snappy experience, automatically rolling back only if a server error occurs.

## 🛠️ Tech Stack
| Frontend | Backend | Database |
|---|---|---|
| React.js | Node.js | MongoDB Atlas |
| Context / Hooks | Express.js | Mongoose |
| Vanilla CSS3 | Dotenv & CORS | Document Validation |

## 📁 Repository Structure

```text
taskflow/
├── backend/
│   ├── .env                  # Environment tokens (Git-ignored)
│   ├── package.json          # Server runtime dependencies
│   └── server.js             # Express routing matrix & DB connection setup
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   │   ├── TaskForm.jsx  # Input control matrix
    │   │   └── TaskItem.jsx  # Individual item renderer
    │   ├── App.js            # Frontend state engine
    │   ├── App.css           # Global custom theme rules
    │   └── index.js          # DOM rendering bridge
    └── package.json          # Client-side dependencies
⚙️ Setup & Installation
Backend Configuration
Bash
cd backend
npm install
# Ensure you create your .env file with PORT and MONGO_URI
npm start
Frontend Configuration
Bash
cd frontend
npm install
npm start
🔗 Links
GitHub Repository: https://github.com/RagapriyaGunasekaran/taskflow-week3