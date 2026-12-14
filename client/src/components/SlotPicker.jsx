export default function SlotPicker({ slots, selected, onSelect }) {
  if (!slots.length) return <p className="muted">No slots for this day.</p>;
  return (
    <div className="slots">
      {slots.map((s) => (
        <button
          type="button"
          key={s.slot}
          className={`slot ${selected === s.slot ? 'selected' : ''}`}
          disabled={!s.available}
          onClick={() => onSelect(s.slot)}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
