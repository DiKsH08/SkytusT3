const FILTERS = ['all', 'completed', 'pending'];

function TodoFilters({ activeFilter, onFilterChange, counts }) {
  return (
    <div className="filter-group" aria-label="Task filters">
      {FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          className={activeFilter === filter ? 'active' : ''}
          onClick={() => onFilterChange(filter)}
        >
          <span>{filter}</span>
          <span className="filter-count">{counts[filter]}</span>
        </button>
      ))}
    </div>
  );
}

export default TodoFilters;
