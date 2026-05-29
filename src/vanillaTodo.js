const FILTERS = ['all', 'pending', 'completed'];
const STORAGE_KEY = 'vanilla-todo-items';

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

function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function createTodoId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `vanilla-${crypto.randomUUID()}`;
  }

  return `vanilla-${Date.now()}`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[character];
  });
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

export function mountVanillaTodo(rootElement) {
  let todos = readTodos();
  let filter = 'all';
  let editingId = '';
  let editText = '';
  let error = '';

  function render() {
    const counts = getCounts(todos);
    const visibleTodos = getVisibleTodos(todos, filter);
    const progress = counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100);

    rootElement.innerHTML = `
      <div class="stats-grid" aria-label="Task totals">
        <span><strong>${counts.all}</strong>Total</span>
        <span><strong>${counts.pending}</strong>Pending</span>
        <span><strong>${counts.completed}</strong>Done</span>
      </div>

      <div class="progress-rail" aria-label="Vanilla completion: ${progress}%">
        <span style="width: ${progress}%"></span>
        <strong>${progress}%</strong>
      </div>

      <form class="todo-form" data-vanilla-form>
        <label for="vanilla-task">New Vanilla task</label>
        <div class="form-row">
          <input id="vanilla-task" name="task" placeholder="Add a task with vanilla JS..." />
          <button type="submit">Add</button>
        </div>
        ${error ? `<p class="form-error">${escapeHtml(error)}</p>` : ''}
      </form>

      <div class="filter-bar" aria-label="Task filters">
        ${FILTERS.map(
          (item) => `
            <button type="button" class="${filter === item ? 'active' : ''}" data-filter="${item}">
              ${item}
              <span>${counts[item]}</span>
            </button>
          `
        ).join('')}
      </div>

      ${
        visibleTodos.length === 0
          ? '<p class="empty-state">No tasks in this view.</p>'
          : `<ul class="todo-list">
              ${visibleTodos
                .map((todo) =>
                  editingId === todo.id
                    ? `
                      <li class="todo-item">
                        <form class="edit-form" data-edit-form="${todo.id}">
                          <input value="${escapeHtml(editText)}" aria-label="Edit ${escapeHtml(
                        todo.text
                      )}" />
                          <button type="submit">Save</button>
                          <button type="button" data-action="cancel">Cancel</button>
                        </form>
                      </li>
                    `
                    : `
                      <li class="${todo.completed ? 'todo-item completed' : 'todo-item'}">
                        <button
                          type="button"
                          class="status-button"
                          data-action="toggle"
                          data-id="${todo.id}"
                          aria-label="Mark ${escapeHtml(todo.text)} as ${
                        todo.completed ? 'pending' : 'completed'
                      }"
                        >
                          ${todo.completed ? 'Done' : 'Todo'}
                        </button>
                        <span class="todo-text">${escapeHtml(todo.text)}</span>
                        <div class="todo-actions">
                          <button type="button" data-action="edit" data-id="${todo.id}">Edit</button>
                          <button type="button" class="danger" data-action="delete" data-id="${
                            todo.id
                          }">Delete</button>
                        </div>
                      </li>
                    `
                )
                .join('')}
            </ul>`
      }
    `;

    const activeEditInput = rootElement.querySelector('[data-edit-form] input');

    if (activeEditInput) {
      activeEditInput.focus();
      activeEditInput.setSelectionRange(activeEditInput.value.length, activeEditInput.value.length);
    }
  }

  function updateTodos(nextTodos) {
    todos = nextTodos;
    saveTodos(todos);
    render();
  }

  function handleSubmit(event) {
    const form = event.target.closest('[data-vanilla-form]');

    if (!form) {
      return;
    }

    event.preventDefault();
    const formData = new FormData(form);
    const task = String(formData.get('task') || '').trim();

    if (!task) {
      error = 'Please enter a task before adding it.';
      render();
      return;
    }

    error = '';
    updateTodos([{ id: createTodoId(), text: task, completed: false }, ...todos]);
  }

  function handleEditSubmit(event) {
    const form = event.target.closest('[data-edit-form]');

    if (!form) {
      return;
    }

    event.preventDefault();
    const todoId = form.dataset.editForm;
    const nextText = form.querySelector('input').value.trim();

    if (!nextText) {
      return;
    }

    editingId = '';
    editText = '';
    updateTodos(
      todos.map((todo) => (todo.id === todoId ? { ...todo, text: nextText } : todo))
    );
  }

  function handleClick(event) {
    const filterButton = event.target.closest('[data-filter]');
    const actionButton = event.target.closest('[data-action]');

    if (filterButton) {
      filter = filterButton.dataset.filter;
      render();
      return;
    }

    if (!actionButton) {
      return;
    }

    const { action, id } = actionButton.dataset;

    if (action === 'toggle') {
      updateTodos(
        todos.map((todo) =>
          todo.id === id ? { ...todo, completed: !todo.completed } : todo
        )
      );
    }

    if (action === 'edit') {
      const todo = todos.find((item) => item.id === id);
      editingId = id;
      editText = todo ? todo.text : '';
      render();
    }

    if (action === 'delete') {
      if (editingId === id) {
        editingId = '';
        editText = '';
      }

      updateTodos(todos.filter((todo) => todo.id !== id));
    }

    if (action === 'cancel') {
      editingId = '';
      editText = '';
      render();
    }
  }

  function handleInput(event) {
    const editForm = event.target.closest('[data-edit-form]');

    if (event.target.id === 'vanilla-task') {
      error = '';
    }

    if (editForm) {
      editText = event.target.value;
    }
  }

  rootElement.addEventListener('submit', handleSubmit);
  rootElement.addEventListener('submit', handleEditSubmit);
  rootElement.addEventListener('click', handleClick);
  rootElement.addEventListener('input', handleInput);
  render();

  return function unmountVanillaTodo() {
    rootElement.removeEventListener('submit', handleSubmit);
    rootElement.removeEventListener('submit', handleEditSubmit);
    rootElement.removeEventListener('click', handleClick);
    rootElement.removeEventListener('input', handleInput);
  };
}
