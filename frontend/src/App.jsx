import { useEffect, useState } from 'react';
import { api } from './api.js';

const FILTERS = {
  all: () => true,
  active: (t) => !t.completed,
  completed: (t) => t.completed,
};

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const run = async (fn) => {
    setError('');
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    run(async () => setTodos(await api.list())).finally(() => setLoading(false));
  }, []);

  const addTodo = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    run(async () => {
      const todo = await api.create(title);
      setTodos((prev) => [todo, ...prev]);
      setTitle('');
    });
  };

  const updateTodo = (id, changes) =>
    run(async () => {
      const updated = await api.update(id, changes);
      setTodos((prev) => prev.map((t) => (t.id === id ? updated : t)));
    });

  const deleteTodo = (id) =>
    run(async () => {
      await api.remove(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    });

  const startEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.title);
  };

  const saveEdit = async () => {
    const text = editText.trim();
    const original = todos.find((t) => t.id === editingId);
    if (text && original && text !== original.title) await updateTodo(editingId, { title: text });
    setEditingId(null);
  };

  const visible = todos.filter(FILTERS[filter]);
  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <main className="app">
      <h1>Todos</h1>

      <form className="add-form" onSubmit={addTodo}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          aria-label="New todo"
          autoFocus
        />
        <button type="submit" disabled={!title.trim()}>Add</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="filters">
        {Object.keys(FILTERS).map((f) => (
          <button
            key={f}
            className={filter === f ? 'active' : ''}
            onClick={() => setFilter(f)}
          >
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="empty">Loading…</p>
      ) : visible.length === 0 ? (
        <p className="empty">Nothing here.</p>
      ) : (
        <ul className="todo-list">
          {visible.map((todo) => (
            <li key={todo.id} className={todo.completed ? 'done' : ''}>
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() => updateTodo(todo.id, { completed: !todo.completed })}
                aria-label={`Mark "${todo.title}" ${todo.completed ? 'incomplete' : 'complete'}`}
              />
              {editingId === todo.id ? (
                <input
                  className="edit"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                  onBlur={saveEdit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') saveEdit();
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  autoFocus
                />
              ) : (
                <span className="title" onDoubleClick={() => startEdit(todo)} title="Double-click to edit">
                  {todo.title}
                </span>
              )}
              <button className="delete" onClick={() => deleteTodo(todo.id)} aria-label="Delete">
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <footer>
        {remaining} item{remaining === 1 ? '' : 's'} left
      </footer>
    </main>
  );
}
