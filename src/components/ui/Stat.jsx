/** Small labelled readout used on the homepage cards. */
export default function Stat({ label, value }) {
  return (
    <span className="stat">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </span>
  );
}
