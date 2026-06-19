export default function FilterBar({ filter, setFilter, counts }) {
  const filters = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'active', label: 'Active', count: counts.active },
    { key: 'completed', label: 'Completed', count: counts.completed },
  ]

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {filters.map(({ key, label, count }) => (
        <button
          key={key}
          onClick={() => setFilter(key)}
          className={`chip ${filter === key ? 'active' : ''}`}
        >
          {label}
          <span
            style={{
              marginLeft: '0.35rem',
              background: filter === key ? 'rgba(255,255,255,0.25)' : 'var(--border)',
              color: filter === key ? '#fff' : 'var(--text-muted)',
              borderRadius: '99px',
              padding: '0 0.45rem',
              fontSize: '0.75rem',
              fontWeight: 700,
            }}
          >
            {count}
          </span>
        </button>
      ))}
    </div>
  )
}
