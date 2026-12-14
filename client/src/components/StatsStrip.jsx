// items: [{ label: 'Revenue', value: '₹12,000' }, ...]
export default function StatsStrip({ items }) {
  return (
    <div className="stats">
      {items.map((it) => (
        <div className="stat" key={it.label}>
          <div className="value">{it.value}</div>
          <div className="label">{it.label}</div>
        </div>
      ))}
    </div>
  );
}
