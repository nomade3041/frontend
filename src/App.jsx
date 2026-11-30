import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Plus,
  Trash2,
  Pencil,
  ListTodo,
  Sparkles,
  Moon,
  Sun
} from "lucide-react";

import { api } from "./services/api";

export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("taskly-theme") === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("taskly-theme", theme);
    } catch {
      // The selected theme still works for this session if storage is unavailable.
    }
  }, [theme]);

  async function loadTasks() {
    try {
      setError("");
      const data = await api.getTasks();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, []);

  async function addTask(e) {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      const task = await api.createTask(title.trim());
      setTasks((prev) => [task, ...prev]);
      setTitle("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleTask(task) {
    try {
      const updated = await api.updateTask(task.id, {
        completed: !task.completed
      });

      setTasks((prev) =>
        prev.map((item) =>
          item.id === task.id ? updated : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(id) {
    try {
      await api.deleteTask(id);

      setTasks((prev) =>
        prev.filter((task) => task.id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function editTask(task) {
    const newTitle = window.prompt("Editar tarefa:", task.title);

    if (!newTitle?.trim()) return;

    try {
      const updated = await api.updateTask(task.id, {
        title: newTitle.trim()
      });

      setTasks((prev) =>
        prev.map((item) =>
          item.id === task.id ? updated : item
        )
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.length - completed;

  const visibleTasks = useMemo(() => {
    if (filter === "active") {
      return tasks.filter((t) => !t.completed);
    }

    if (filter === "done") {
      return tasks.filter((t) => t.completed);
    }

    return tasks;
  }, [tasks, filter]);

  const progress = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  return (
    <main className="container">
      <header className="header">
        <div className="logo">
          <ListTodo size={25} />
          <span>Anota Desk<span className="purple">.</span></span>
        </div>

        <div className="header-actions">
          <span className="header-label">
            ORGANIZE SEU DIA
          </span>

          <button
            className="theme-toggle"
            type="button"
            onClick={() => setTheme((current) => current === "light" ? "dark" : "light")}
            aria-label={`Ativar tema ${theme === "light" ? "escuro" : "claro"}`}
            title={`Ativar tema ${theme === "light" ? "escuro" : "claro"}`}
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </header>

      <section className="hero">
        <span className="eyebrow">
          <Sparkles size={14} /> UMA TAREFA DE CADA VEZ
        </span>

        <h1>
          Menos bagunça.
          <br />
          <span>Mais organizado.</span>
        </h1>

        <p>
          Organize suas ideias e transforme seus planos.
        </p>
      </section>

      <section className="dashboard">
        <div className="overview">
          <div>
            <span className="section-label">VISÃO GERAL</span>
            <h2>Seu dia em foco</h2>
            <p>{pending} tarefas pendentes</p>
          </div>

          <div className="progress">
            <strong>{progress}%</strong>
            <span>concluído</span>
          </div>
        </div>

        <div className="stats">
          <div className="stat">
            <span>Total</span>
            <strong>{tasks.length}</strong>
          </div>

          <div className="stat">
            <span>Pendentes</span>
            <strong>{pending}</strong>
          </div>

          <div className="stat">
            <span>Concluídas</span>
            <strong>{completed}</strong>
          </div>
        </div>

        <div className="task-card">
          <div className="task-header">
            <div>
              <span className="section-label">SUA LISTA</span>
              <h2>Minhas tarefas</h2>
            </div>

            <span className="count">
              {tasks.length} itens
            </span>
          </div>

          <form className="add-form" onSubmit={addTask}>
            <input
              type="text"
              placeholder="O que você precisa fazer?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={180}
            />

            <button type="submit" disabled={!title.trim()}>
              <Plus size={18} />
              Adicionar
            </button>
          </form>

          {error && (
            <p className="error">{error}</p>
          )}

          <div className="filters">
            <button
              className={filter === "all" ? "selected" : ""}
              onClick={() => setFilter("all")}
            >
              Todas
            </button>

            <button
              className={filter === "active" ? "selected" : ""}
              onClick={() => setFilter("active")}
            >
              Pendentes
            </button>

            <button
              className={filter === "done" ? "selected" : ""}
              onClick={() => setFilter("done")}
            >
              Concluídas
            </button>
          </div>

          <div className="task-list">
            {loading ? (
              <p className="empty">Carregando tarefas...</p>
            ) : visibleTasks.length === 0 ? (
              <p className="empty">
                Nenhuma tarefa encontrada.
              </p>
            ) : (
              visibleTasks.map((task) => (
                <div className="task" key={task.id}>
                  <button
                    className={`check ${task.completed ? "checked" : ""}`}
                    onClick={() => toggleTask(task)}
                    aria-label="Alternar conclusão"
                  >
                    {task.completed && <Check size={15} />}
                  </button>

                  <span
                    className={task.completed ? "done" : ""}
                  >
                    {task.title}
                  </span>

                  <div className="actions">
                    <button
                      onClick={() => editTask(task)}
                      aria-label="Editar"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => deleteTask(task.id)}
                      aria-label="Excluir"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <footer className="task-footer">
            {completed} de {tasks.length} concluídas
          </footer>
        </div>
      </section>

      <footer className="footer">
        ORGANIZE O AGORA. CONSTRUA O DEPOIS.
      </footer>
    </main>
  );
}
