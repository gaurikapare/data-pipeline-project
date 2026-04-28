// ============================================================
// ResultCard.js - Statistic Card Component
// ============================================================
// This component displays the describe() statistics for a
// single numeric column in a clean, styled card layout.
// ============================================================

import React from "react";
import "./ResultCard.css";

function ResultCard({ columnName, stats }) {
  // Define labels and icons for each statistic
  const statItems = [
    { key: "count", label: "Count", icon: "#️⃣" },
    { key: "mean", label: "Mean", icon: "📊" },
    { key: "std", label: "Std Dev", icon: "📐" },
    { key: "min", label: "Min", icon: "⬇️" },
    { key: "25%", label: "25th %", icon: "📉" },
    { key: "50%", label: "Median", icon: "➡️" },
    { key: "75%", label: "75th %", icon: "📈" },
    { key: "max", label: "Max", icon: "⬆️" },
  ];

  return (
    <div className="result-card">
      {/* Card Header with column name */}
      <div className="result-card__header">
        <span className="result-card__header-icon">📋</span>
        <h3 className="result-card__title">{columnName}</h3>
      </div>

      {/* Stats Grid */}
      <div className="result-card__stats">
        {statItems.map(({ key, label, icon }) => {
          // Only show stats that exist for this column
          if (stats[key] === undefined) return null;

          return (
            <div key={key} className="result-card__stat-row">
              <span className="result-card__stat-label">
                <span className="result-card__stat-icon">{icon}</span>
                {label}
              </span>
              <span className="result-card__stat-value">
                {typeof stats[key] === "number"
                  ? stats[key].toLocaleString(undefined, {
                      maximumFractionDigits: 2,
                    })
                  : stats[key]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ResultCard;
