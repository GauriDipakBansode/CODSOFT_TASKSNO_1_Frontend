export default function ContentSection({ headingId, title, items, renderItem, onDelete, children }) {
  return (
    <section className="builder-section" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {items.length === 0 ? (
        <p className="builder-empty">Nothing added yet.</p>
      ) : (
        <ul className="builder-list">
          {items.map((item) => (
            <li key={item.id}>
              <div>{renderItem(item)}</div>
              <button type="button" onClick={() => onDelete(item)} aria-label={`Delete ${item.title || item.name || item.platform || item.institution || item.company}`}>
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
      {children}
    </section>
  );
}
