import React from "react";
import "./CleaningSteps.css";

/* ── Derives a 0–100 quality score from results ── */
function computeQuality(steps, missing) {
  let score = 100;
  const before = missing?.before || {};
  const totalMissing = Object.values(before).reduce((a, b) => a + b, 0);

  // Penalise for steps
  score -= Math.min(steps.length * 3, 30);
  // Penalise for missing values
  if (totalMissing > 0) score -= Math.min(Math.floor(totalMissing / 5), 25);
  return Math.max(score, 10);
}

function QualityRing({ score }) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const fill = (score / 100) * circ;
  const color = score >= 75 ? "#22d3a5" : score >= 50 ? "#fbbf24" : "#f87171";

  return (
    <div className="quality-ring-wrap">
      <svg width="110" height="110" viewBox="0 0 110 110">
        {/* Track */}
        <circle cx="55" cy="55" r={r} fill="none" stroke="rgba(79,142,247,0.1)" strokeWidth="10" />
        {/* Progress */}
        <circle
          cx="55" cy="55" r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${fill} ${circ}`}
          strokeDashoffset={circ / 4}
          style={{ filter: `drop-shadow(0 0 8px ${color}88)`, transition: "stroke-dasharray 1s ease" }}
        />
        <text x="55" y="50" textAnchor="middle" fill={color} fontSize="20" fontWeight="800" fontFamily="Outfit, sans-serif">
          {score}
        </text>
        <text x="55" y="67" textAnchor="middle" fill="#8ea8cc" fontSize="10" fontFamily="Inter, sans-serif">
          / 100
        </text>
      </svg>
      <span className="quality-ring-label" style={{ color }}>
        {score >= 75 ? "High Quality" : score >= 50 ? "Fair Quality" : "Needs Attention"}
      </span>
    </div>
  );
}

function CleaningSteps({ steps = [], missing = {} }) {
  const missingBefore = missing?.before || {};
  const missingAfter  = missing?.after  || {};
  const colsWithMissing = Object.keys(missingBefore).filter(k => missingBefore[k] > 0);
  const qualityScore = computeQuality(steps, missing);

  return (
    <div className="dash-card cleaning-card">
      <h3 className="dash-card-title">🧹 Cleaning Audit Trail</h3>

      {steps.length === 0 ? (
        <p className="cleaning-empty">✅ No cleaning steps were needed.</p>
      ) : (
        <ul className="cleaning-list">
          {steps.map((step, i) => (
            <li key={i} className="cleaning-item">
              <span className="cleaning-item__dot" />
              <span className="cleaning-item__text">{step}</span>
            </li>
          ))}
        </ul>
      )}

      {/* Missing Values Table */}
      {colsWithMissing.length > 0 && (
        <div className="cleaning-missing">
          <div className="cleaning-missing__title">📋 Missing Values Summary</div>
          <div className="cleaning-missing__table">
            <div className="cleaning-missing__row cleaning-missing__row--header">
              <span>Column</span>
              <span>Before</span>
              <span>After</span>
            </div>
            {colsWithMissing.map((col, i) => (
              <div key={i} className="cleaning-missing__row">
                <span className="cleaning-missing__col">{col}</span>
                <span className="cleaning-missing__val cleaning-missing__val--bad">{missingBefore[col]}</span>
                <span className="cleaning-missing__val cleaning-missing__val--good">{missingAfter[col] ?? 0}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Data Quality Score ── */}
      <div className="quality-section">
        <div className="cleaning-missing__title" style={{ marginBottom: "1rem" }}>
          🏆 Data Quality Score
        </div>
        <QualityRing score={qualityScore} />

        {/* Quality breakdown bars */}
        <div className="quality-bars">
          <div className="quality-bar-row">
            <span className="quality-bar-label">Completeness</span>
            <div className="quality-bar-track">
              <div
                className="quality-bar-fill quality-bar-fill--cyan"
                style={{ width: `${Math.max(10, 100 - Object.values(missingBefore).reduce((a,b)=>a+b,0))}%` }}
              />
            </div>
          </div>
          <div className="quality-bar-row">
            <span className="quality-bar-label">Consistency</span>
            <div className="quality-bar-track">
              <div
                className="quality-bar-fill quality-bar-fill--purple"
                style={{ width: `${Math.max(20, 100 - steps.length * 5)}%` }}
              />
            </div>
          </div>
          <div className="quality-bar-row">
            <span className="quality-bar-label">Cleanliness</span>
            <div className="quality-bar-track">
              <div
                className="quality-bar-fill quality-bar-fill--green"
                style={{ width: `${qualityScore}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CleaningSteps;
