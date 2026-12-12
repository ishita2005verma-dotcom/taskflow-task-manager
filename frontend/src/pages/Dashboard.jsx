import React from "react";
import { useEffect, useMemo, useState } from "react";
import api from "../api";

const emptyForm = { title: "", description: "", dueDate: "" };

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || '{"name":"there"}');
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadTasks() {
    setLoading(true);
    try {
      const { data } = await api.get("/tasks", { params: { status: filter, search } });
      setTasks(data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks.");
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        window.location.href = "/login";
      }
    } finally { setLoading(false); }
  }

  useEffect(() => { loadTasks(); }, [filter, search]);

  const completedCount = useMemo(() => tasks.filter(t => t.completed).length, [tasks]);

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function saveTask(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editingId) await api.put(`/tasks/${editingId}`, payload);
      else await api.post("/tasks", payload);
      setForm(emptyForm);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task.");
    }
  }

  function editTask(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleTask(task) {
    try {
      await api.put(`/tasks/${task._id}`, { completed: !task.completed });
      await loadTasks();
    } catch (err) { setError(err.response?.data?.message || "Could not update task."); }
  }

  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try { await api.delete(`/tasks/${id}`); await loadTasks(); }
    catch (err) { setError(err.response?.data?.message || "Could not delete task."); }
  }

  function cancelEdit() { setEditingId(null); setForm(emptyForm); }

  return (
    <main className="dashboard">
      <section className="welcome-row">
        <div>
          <div className="eyebrow">YOUR WORKSPACE</div>
          <h1>Good day, {user.name?.split(" ")[0] || "there"} <span>✦</span></h1>
          <p className="muted">Small steps add up. What would you like to get done?</p>
        </div>
        <div className="stats-card">
          <span className="stats-number">{tasks.length}</span>
          <span className="stats-label">Tasks in this view</span>
        </div>
      </section>

      {error && <div className="alert">{error}</div>}

      <section className="content-grid">
        <aside className="panel create-panel">
          <div className="panel-heading">
            <div><div className="eyebrow">{editingId ? "MAKE CHANGES" : "NEW ITEM"}</div><h2>{editingId ? "Edit task" : "Create a task"}</h2></div>
          </div>
          <form onSubmit={saveTask} className="form">
            <label>Task title<input name="title" value={form.title} onChange={change} placeholder="e.g. Prepare project report" required maxLength="120" /></label>
            <label>Description <span className="optional">(optional)</span><textarea name="description" value={form.description} onChange={change} placeholder="Add a few details..." rows="4" maxLength="1000" /></label>
            <label>Due date <span className="optional">(optional)</span><input type="date" name="dueDate" value={form.dueDate} onChange={change} /></label>
            <button className="button button-primary full">{editingId ? "Save changes" : "+ Add task"}</button>
            {editingId && <button type="button" className="button button-ghost full" onClick={cancelEdit}>Cancel edit</button>}
          </form>
        </aside>

        <section className="panel task-panel">
          <div className="task-header">
            <div><div className="eyebrow">OVERVIEW</div><h2>Your tasks</h2></div>
            <span className="completion-pill">{completedCount} completed</span>
          </div>
          <input className="search-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks by title..." />
          <div className="filters">
            {["all", "active", "completed"].map(item => (
              <button key={item} className={`filter-button ${filter === item ? "selected" : ""}`} onClick={() => setFilter(item)}>
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>

          {loading ? <p className="empty-state">Loading tasks...</p> :
            tasks.length === 0 ? (
              <div className="empty-state"><div className="empty-icon">✧</div><strong>No tasks found</strong><p>Add a task or try another filter.</p></div>
            ) : (
              <div className="task-list">
                {tasks.map(task => (
                  <article className={`task-item ${task.completed ? "is-complete" : ""}`} key={task._id}>
                    <button className={`check-button ${task.completed ? "checked" : ""}`} onClick={() => toggleTask(task)} aria-label={task.completed ? "Mark active" : "Mark completed"}>{task.completed ? "✓" : ""}</button>
                    <div className="task-copy">
                      <h3>{task.title}</h3>
                      {task.description && <p>{task.description}</p>}
                      {task.dueDate && <span className="due-date">Due {new Date(task.dueDate).toLocaleDateString()}</span>}
                    </div>
                    <div className="task-actions">
                      <button onClick={() => editTask(task)} aria-label="Edit task" title="Edit">✎</button>
                      <button onClick={() => deleteTask(task._id)} aria-label="Delete task" title="Delete">×</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
        </section>
      </section>
      <footer className="footer">TaskFlow · Make space for meaningful work.</footer>
    </main>
  );
}
