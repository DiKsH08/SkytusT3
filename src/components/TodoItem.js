function TodoItem({
  todo,
  isEditing,
  editText,
  onEditTextChange,
  onSaveEdit,
  onCancelEdit,
  onStartEdit,
  onToggle,
  onDelete,
}) {
  return (
    <li className={`todo-item ${todo.completed ? 'completed' : ''}`}>
      {isEditing ? (
        <form className="edit-form" onSubmit={(event) => onSaveEdit(event, todo.id)}>
          <input
            value={editText}
            onChange={(event) => onEditTextChange(event.target.value)}
            aria-label={`Edit ${todo.text}`}
            autoFocus
          />
          <div className="edit-actions">
            <button type="submit">Save</button>
            <button type="button" className="secondary" onClick={onCancelEdit}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <label className="task-check">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo.id)}
              aria-label={`Mark ${todo.text} as ${todo.completed ? 'pending' : 'completed'}`}
            />
            <span className="task-label">{todo.text}</span>
          </label>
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
  );
}

export default TodoItem;
