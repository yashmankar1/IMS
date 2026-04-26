const StatCard = ({ label, value, hint }) => (
  <article className="stat-card">
    <p>{label}</p>
    <h3>{value}</h3>
    <small>{hint}</small>
  </article>
);

export default StatCard;
