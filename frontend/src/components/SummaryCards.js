import React from "react";

function SummaryCards({ summary }) {
  const cards = [
    { icon: "📄", value: summary.original_rows,         label: "Rows Before"      },
    { icon: "✨", value: summary.cleaned_rows,          label: "Rows After"       },
    { icon: "🗑️", value: summary.removed_rows,          label: "Rows Dropped"     },
    { icon: "🪄", value: summary.missing_values_filled, label: "Missing Filled"   },
    { icon: "🔗", value: summary.duplicate_rows_removed,label: "Duplicates Removed"},
    { icon: "📐", value: summary.cleaned_columns,       label: "Columns Kept"     },
  ];

  return (
    <div className="stats-overview" style={{ marginBottom: "1.25rem" }}>
      {cards.map((c, i) => (
        <div className="stat-card" key={i}>
          <div className="stat-card__icon">{c.icon}</div>
          <div className="stat-card__value">{c.value ?? "—"}</div>
          <div className="stat-card__label">{c.label}</div>
        </div>
      ))}
    </div>
  );
}

export default SummaryCards;
