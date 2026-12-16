export default function Availability({ copies }) {
  if (copies <= 0) return <span className="pill pill-out">Unavailable</span>;
  if (copies <= 2) return <span className="pill pill-low">{copies} left</span>;
  return <span className="pill pill-in">{copies} available</span>;
}
