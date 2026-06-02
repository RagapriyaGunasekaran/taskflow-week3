import { useState, useEffect, useCallback } from 'react';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import './App.css';

const API = 'http://localhost:5000';

const PRIO_ORDER = { High: 0, Medium: 1, Low: 2 };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [newTaskId, setNewTaskId] = useState(null);

  // Fetch all tasks on mount
  const fetchTasks = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch(`${API}/tasks`);
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      setError('Could not connect to server. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  // Add a task
  const handleAdd = async (formData) => {
    try {
      const res = await fetch(`${API}/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('Failed to add task');
      const newTask = await res.json();
      setTasks(prev => [newTask, ...prev]);
      setNewTaskId(newTask._id);
      setTimeout(() => setNewTaskId(null), 600);
    } catch (err) {
      alert('Error adding task: ' + err.message);
    }
  };

  // Toggle complete
  const handleToggle = async (id, completed) => {
    // Optimistic update
    setTasks(prev => prev.map(t => t._id === id ? { ...t, completed } : t));
    try {
      const res = await fetch(`${API}/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed }),
      });
      if (!res.ok) throw new Error();
    } catch {
      // Rollback on failure
      setTasks(prev => prev.map(t => t._id === id ? { ...t, completed: !completed } : t));
    }
  };

  // Update task text (Edit feature)
  const handleUpdateText = async (id, newText) => {
    // Optimistic update
    setTasks(prev => prev.map(t => t._id === id ? { ...t, text: newText } : t));
    try {
      const res = await fetch(`${API}/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newText }),
      });
      if (!res.ok) throw new Error();
    } catch {
      // Rollback on failure
      fetchTasks();
    }
  };

  // Delete task
  const handleDelete = async (id) => {
    // Optimistic update
    setTasks(prev => prev.filter(t => t._id !== id));
    try {
      const res = await fetch(`${API}/tasks/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
    } catch {
      fetchTasks(); // Rollback by re-fetching
    }
  };

  // Filter & sort
  const getFilteredTasks = () => {
    let list = [...tasks];
    if (statusFilter === 'active') list = list.filter(t => !t.completed);
    if (statusFilter === 'done') list = list.filter(t => t.completed);
    if (priorityFilter !== 'All') list = list.filter(t => t.priority === priorityFilter);
    if (sortBy === 'oldest') list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else if (sortBy === 'priority') list.sort((a, b) => PRIO_ORDER[a.priority] - PRIO_ORDER[b.priority]);
    else if (sortBy === 'due') list.sort((a, b) => (a.dueDate || 'z').localeCompare(b.dueDate || 'z'));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list;
  };

  const filtered = getFilteredTasks();
  const active = filtered.filter(t => !t.completed);
  const done = filtered.filter(t => t.completed);
  const totalDone = tasks.filter(t => t.completed).length;
  const pct = tasks.length === 0 ? 0 : Math.round((totalDone / tasks.length) * 100);
  const streak = Math.min(totalDone, 7);

  return (
    <div className="app">
      <div className="orb orb1" />
      <div className="orb orb2" />

      <header className="header">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div className="brand-name">Task<span>Flow</span></div>
        </div>
        <div className="header-stats">
          <div className="stat-pill"><b>{tasks.length}</b> Total</div>
          <div className="stat-pill"><b className="green">{totalDone}</b> Done</div>
          {streak > 0 && (
            <div className="streak-badge">🔥 <span>{streak}</span> day streak</div>
          )}
        </div>
      </header>

      <TaskForm onAdd={handleAdd} />

      <div className="filters">
        <div className="filter-row">
          <span className="filter-label">Status</span>
          {['all', 'active', 'done'].map(s => (
            <button
              key={s}
              className={`filter-btn ${statusFilter === s ? 'active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
          <span className="filter-label ml">Priority</span>
          {['All', 'High', 'Medium', 'Low'].map(p => (
            <button
              key={p}
              className={`filter-btn ${priorityFilter === p ? 'active' : ''}`}
              onClick={() => setPriorityFilter(p)}
            >
              {p === 'Medium' ? 'Med' : p}
            </button>
          ))}
        </div>
        <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="priority">By priority</option>
          <option value="due">By due date</option>
        </select>
      </div>

      <div className="progress-wrap">
        <div className="progress-meta">
          <span className="progress-label">Overall progress</span>
          <span className="progress-pct">{pct}%</span>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {loading && <div className="loading">Loading tasks…</div>}
      {error && <div className="error-msg">⚠️ {error}</div>}

      {!loading && !error && (
        <div className="task-list">
          {active.length === 0 && done.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">✦</div>
              <div className="empty-text">All clear!</div>
              <div className="empty-sub">Add your first task above to get started</div>
            </div>
          )}

          {/* For Active Tasks */}
{active.map(task => (
  <TaskItem
    key={task._id}
    task={task}
    isNew={task._id === newTaskId}
    onToggle={handleToggle}
    onDelete={handleDelete}
    onUpdateText={handleUpdateText} // Add this line
  />
))}

{/* For Completed Tasks */}
{done.map(task => (
  <TaskItem
    key={task._id}
    task={task}
    isNew={false}
    onToggle={handleToggle}
    onDelete={handleDelete}
    onUpdateText={handleUpdateText} // Add this line
  />
))}
          {done.length > 0 && (
            <>
              <div className="section-header">
                <div className="section-line" />
                <div className="section-label">Completed · {done.length}</div>
                <div className="section-line" />
              </div>
              {done.map(task => (
                <TaskItem
                  key={task._id}
                  task={task}
                  isNew={false}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}