import { useEffect, useMemo, useRef, useState } from 'react';
import { mountVanillaTodo } from './vanillaTodo';
import './App.css';

const FILTERS = ['all', 'pending', 'completed'];
const REACT_STORAGE_KEY = 'react-todo-items';

function readTodos(storageKey) {
  const savedTodos = localStorage.getItem(storageKey);

  if (!savedTodos) {
    return [];
  }

  try {
    return JSON.parse(savedTodos);
  } catch {
    return [];
  }
}

function createTodoId(prefix) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}`;
}

function getCounts(todos) {
  const completed = todos.filter((todo) => todo.completed).length;

  return {
    all: todos.length,
    pending: todos.length - completed,
    completed,
  };
}

function getVisibleTodos(todos, filter) {
  if (filter === 'pending') {
    return todos.filter((todo) => !todo.completed);
  }

  if (filter === 'completed') {
    return todos.filter((todo) => todo.completed);
  }

  return todos;
}

function ReactTodoBoard() {
  const [todos, setTodos] = useState(() => readTodos(REACT_STORAGE_KEY));
  const [task, setTask] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editText, setEditText] = useState('');

  useEffect(() => {
    localStorage.setItem(REACT_STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const counts = useMemo(() => getCounts(todos), [todos]);
  const visibleTodos = useMemo(() => getVisibleTodos(todos, filter), [todos, filter]);
  const progress = counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedTask = task.trim();

    if (!trimmedTask) {
      setError('Please enter a task before adding it.');
      return;
    }

    setTodos((currentTodos) => [
      { id: createTodoId('react'), text: trimmedTask, completed: false },
      ...currentTodos,
    ]);
    setTask('');
    setError('');
  }

  function toggleTodo(todoId) {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }

  function deleteTodo(todoId) {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== todoId));

    if (editingId === todoId) {
      setEditingId('');
      setEditText('');
    }
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setEditText(todo.text);
  }

  function saveEdit(event, todoId) {
    event.preventDefault();
    const trimmedText = editText.trim();

    if (!trimmedText) {
      return;
    }

    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === todoId ? { ...todo, text: trimmedText } : todo
      )
    );
    setEditingId('');
    setEditText('');
  }

  return (
    <section className="todo-board react-board" aria-labelledby="react-title">
      <div className="board-header">
        <div className="board-identity">
          <span className="board-mark">R</span>
          <span className="board-tag">React JS</span>
        </div>
        <div>
          <h2 id="react-title">React todo app</h2>
          <p>Components, hooks, JSX, and state-driven rendering.</p>
        </div>
      </div>

      <Stats counts={counts} />
      <ProgressRail progress={progress} label="React completion" />

      <form className="todo-form" onSubmit={handleSubmit}>
        <label htmlFor="react-task">New React task</label>
        <div className="form-row">
          <input
            id="react-task"
            value={task}
            onChange={(event) => {
              setTask(event.target.value);
              setError('');
            }}
            placeholder="Add a task with React..."
          />
          <button type="submit">Add</button>
        </div>
        {error && <p className="form-error">{error}</p>}
      </form>

      <FilterBar activeFilter={filter} counts={counts} onFilterChange={setFilter} />

      <TodoList
        todos={visibleTodos}
        editingId={editingId}
        editText={editText}
        onEditTextChange={setEditText}
        onSaveEdit={saveEdit}
        onStartEdit={startEdit}
        onToggle={toggleTodo}
        onDelete={deleteTodo}
      />
    </section>
  );
}

function VanillaTodoBoard() {
  const mountRef = useRef(null);

  useEffect(() => {
    return mountVanillaTodo(mountRef.current);
  }, []);

  return (
    <section className="todo-board vanilla-board" aria-labelledby="vanilla-title">
      <div className="board-header">
        <div className="board-identity">
          <span className="board-mark">V</span>
          <span className="board-tag">Vanilla JS</span>
        </div>
        <div>
          <h2 id="vanilla-title">Vanilla todo app</h2>
          <p>Plain DOM rendering, dataset actions, and browser events.</p>
        </div>
      </div>
      <div ref={mountRef} />
    </section>
  );
}

function ProgressRail({ progress, label }) {
  return (
    <div className="progress-rail" aria-label={`${label}: ${progress}%`}>
      <span style={{ width: `${progress}%` }} />
      <strong>{progress}%</strong>
    </div>
  );
}

function Stats({ counts }) {
  return (
    <div className="stats-grid" aria-label="Task totals">
      <span>
        <strong>{counts.all}</strong>
        Total
      </span>
      <span>
        <strong>{counts.pending}</strong>
        Pending
      </span>
      <span>
        <strong>{counts.completed}</strong>
        Done
      </span>
    </div>
  );
}

function FilterBar({ activeFilter, counts, onFilterChange }) {
  return (
    <div className="filter-bar" aria-label="Task filters">
      {FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          className={activeFilter === filter ? 'active' : ''}
          onClick={() => onFilterChange(filter)}
        >
          {filter}
          <span>{counts[filter]}</span>
        </button>
      ))}
    </div>
  );
}

function TodoList({
  todos,
  editingId,
  editText,
  onEditTextChange,
  onSaveEdit,
  onStartEdit,
  onToggle,
  onDelete,
}) {
  if (todos.length === 0) {
    return <p className="empty-state">No tasks in this view.</p>;
  }

  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <li key={todo.id} className={todo.completed ? 'todo-item completed' : 'todo-item'}>
          {editingId === todo.id ? (
            <form className="edit-form" onSubmit={(event) => onSaveEdit(event, todo.id)}>
              <input
                value={editText}
                onChange={(event) => onEditTextChange(event.target.value)}
                aria-label={`Edit ${todo.text}`}
                autoFocus
              />
              <button type="submit">Save</button>
              <button type="button" onClick={() => onStartEdit({ id: '', text: '' })}>
                Cancel
              </button>
            </form>
          ) : (
            <>
              <button
                type="button"
                className="status-button"
                onClick={() => onToggle(todo.id)}
                aria-label={`Mark ${todo.text} as ${todo.completed ? 'pending' : 'completed'}`}
              >
                {todo.completed ? 'Done' : 'Todo'}
              </button>
              <span className="todo-text">{todo.text}</span>
              <div className="todo-actions">
                <button type="button" onClick={() => onStartEdit(todo)}>
                  Edit
                </button>
                <button type="button" className="danger" onClick={() => onDelete(todo.id)}>
                  Delete
                </button>
              </div>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

function App() {
  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="hero-panel">
          <div>
            <span className="app-kicker">Todo app rebuild</span>
            <h1>Vanilla JS and React JS</h1>
            <p>Two working todo apps on one screen, each with its own engine and matching workflow.</p>
          </div>
          <div className="hero-meter" aria-hidden="true">
            <span>JS</span>
            <strong>2</strong>
            <small>builds</small>
          </div>
        </div>
      </header>

      <div className="app-grid">
        <ReactTodoBoard />
        <VanillaTodoBoard />
      </div>
    </main>
  );
}

export default App;
