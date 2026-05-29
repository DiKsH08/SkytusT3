function TodoStats({ counts }) {
  const progress = counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100);
  const progressStyle = {
    background: `conic-gradient(#12b981 ${progress}%, rgba(255, 255, 255, 0.18) 0)`,
  };

  return (
    <div className="todo-stats">
      <div className="progress-meter" style={progressStyle} aria-label={`${progress}% complete`}>
        <div>
          <strong>{progress}%</strong>
          <span>complete</span>
        </div>
      </div>
      <div className="stat-grid">
        <p>
          <strong>{counts.all}</strong> total
        </p>
        <p>
          <strong>{counts.pending}</strong> pending
        </p>
        <p>
          <strong>{counts.completed}</strong> done
        </p>
      </div>
    </div>
  );
}

export default TodoStats;
