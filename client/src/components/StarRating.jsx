// Display mode: <StarRating value={4} />   Input mode: <StarRating value={r} onChange={setR} />
export default function StarRating({ value = 0, onChange }) {
  if (!onChange) {
    const full = Math.round(value);
    return <span className="stars" title={`${value} / 5`}>{'★'.repeat(full)}{'☆'.repeat(5 - full)}</span>;
  }
  return (
    <span className="star-input">
      {[1, 2, 3, 4, 5].map((n) => (
        <button type="button" key={n} className={n <= value ? 'on' : ''} onClick={() => onChange(n)} aria-label={`${n} star`}>★</button>
      ))}
    </span>
  );
}
