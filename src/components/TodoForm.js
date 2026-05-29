import { useState } from 'react';

function TodoForm({ onAddTodo, error, onInputChange }) {
  const [task, setTask] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    const wasAdded = onAddTodo(task);

    if (wasAdded) {
      setTask('');
    }
  }

  function handleChange(event) {
    setTask(event.target.value);
    onInputChange();
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <label htmlFor="todo-input">New task</label>
      <div className="todo-form__row">
        <input
          id="todo-input"
          type="text"
          value={task}
          onChange={handleChange}
          placeholder="Plan the next small win..."
        />
        <button type="submit">Add</button>
      </div>
      {error && <p className="form-error">{error}</p>}
    </form>
  );
}

export default TodoForm;
