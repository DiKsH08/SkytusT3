import TodoItem from './TodoItem';

function TodoList({
  todos,
  editingId,
  editText,
  onListAction,
  onEditTextChange,
  onSaveEdit,
}) {
  if (todos.length === 0) {
    return (
      <div className="empty-state">
        <span>0</span>
        <p>No tasks match this filter.</p>
      </div>
    );
  }

  return (
    <ul className="todo-list" onClick={onListAction}>
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          isEditing={editingId === todo.id}
          editText={editText}
          onEditTextChange={onEditTextChange}
          onSaveEdit={onSaveEdit}
        />
      ))}
    </ul>
  );
}

export default TodoList;
