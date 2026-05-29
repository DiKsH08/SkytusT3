function TodoItem({ todo, isEditing, editText, onEditTextChange, onSaveEdit }) {
  function handleEditSubmit(event) {
    event.preventDefault();
    onSaveEdit(todo.id);
  }

  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      {isEditing ? (
        <form className="edit-form" onSubmit={handleEditSubmit}>
          <input
            type="text"
            value={editText}
            onChange={(event) => onEditTextChange(event.target.value)}
            aria-label={`Edit ${todo.text}`}
            autoFocus
          />
          <button type="submit">Save</button>
          <button type="button" data-action="cancel-edit" data-id={todo.id}>
            Cancel
          </button>
        </form>
      ) : (
        <>
          <button
            type="button"
            className="status-toggle"
            data-action="toggle"
            data-id={todo.id}
            aria-label={`Mark ${todo.text} as ${todo.completed ? 'pending' : 'completed'}`}
          >
            {todo.completed ? 'Done' : 'Todo'}
          </button>
          <span className="todo-text">{todo.text}</span>
          <span className="todo-badge">{todo.completed ? 'Completed' : 'In progress'}</span>
          <div className="todo-actions">
            <button type="button" data-action="edit" data-id={todo.id}>
              Edit
            </button>
            <button type="button" className="danger" data-action="delete" data-id={todo.id}>
              Delete
            </button>
          </div>
        </>
      )}
    </li>
  );
}

export default TodoItem;
