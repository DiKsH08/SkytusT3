import { useEffect, useMemo, useState } from 'react';
import './App.css';
import TodoList from './components/TodoList';

const STORAGE_KEY = 'todo-items';
const FILTERS = ['all', 'pending', 'completed'];

function readTodos() {
  const savedTodos = localStorage.getItem(STORAGE_KEY);

  if (!savedTodos) {
    return [];
  }

  try {
    return JSON.parse(savedTodos);
  } catch {
    return [];
  }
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

function createTodoId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `todo-${crypto.randomUUID()}`;
  }

  return `todo-${Date.now()}`;
}

function App() {
  const [todos, setTodos] = useState(readTodos);
  const [task, setTask] = useState('');
  const [filter, setFilter] = useState('all');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editText, setEditText] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const counts = useMemo(() => getCounts(todos), [todos]);
  const visibleTodos = useMemo(() => getVisibleTodos(todos, filter), [todos, filter]);

  function handleAddTodo(event) {
    event.preventDefault();
    const trimmedTask = task.trim();

    if (!trimmedTask) {
      setError('Please enter a task before adding it.');
      return;
    }

    setTodos((currentTodos) => [
      { id: createTodoId(), text: trimmedTask, completed: false },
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
      cancelEdit();
    }
  }

  function startEdit(todo) {
    setEditingId(todo.id);
    setEditText(todo.text);
  }

  function cancelEdit() {
    setEditingId('');
    setEditText('');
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
    cancelEdit();
  }

  function clearCompleted() {
    setTodos((currentTodos) => currentTodos.filter((todo) => !todo.completed));
    if (editingId) {
      cancelEdit();
    }
  }

  return (
    <main className="app-shell">
      <div className="app-card">
        <header className="app-header">
          <p className="eyebrow">Minimal Todo</p>
          <h1>Stay organized in one simple view</h1>
          <p>Manage tasks with fast input, smart filters, and saved progress. Everything lives in a single centered card.</p>
        </header>

        <form className="todo-form" onSubmit={handleAddTodo}>
          <label htmlFor="todo-task" className="visually-hidden">
            Add a new task
          </label>
          <input
            id="todo-task"
            value={task}
            onChange={(event) => {
              setTask(event.target.value);
              setError('');
            }}
            placeholder="Add a new task..."
          />
          <button type="submit">Add task</button>
        </form>

        {error && <p className="form-error">{error}</p>}

        <div className="stats-row">
          <div className="stat">
            <span>{counts.all}</span>
            <small>Total</small>
          </div>
          <div className="stat">
            <span>{counts.pending}</span>
            <small>Pending</small>
          </div>
          <div className="stat">
            <span>{counts.completed}</span>
            <small>Completed</small>
          </div>
        </div>

        <div className="toolbar-row">
          <div className="filter-row" aria-label="Task filters">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                className={filter === item ? 'active' : ''}
                onClick={() => setFilter(item)}
              >
                {item}
                <span>{counts[item]}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="clear-button"
            onClick={clearCompleted}
            disabled={counts.completed === 0}
          >
            Clear completed
          </button>
        </div>

        <TodoList
          todos={visibleTodos}
          editingId={editingId}
          editText={editText}
          onEditTextChange={setEditText}
          onSaveEdit={saveEdit}
          onCancelEdit={cancelEdit}
          onStartEdit={startEdit}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
        />
      </div>
    </main>
  );
}

export default App;
