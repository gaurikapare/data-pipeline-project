import React, { useEffect, useState } from "react";
import "./AISuggestions.css";

/* ─── Rule engine: generate suggestions from results ─── */
function generateSuggestions(results) {
  const suggestions = [];
  const summary = results.summary || {};
  const outliers = results.outliers || {};
  const columnTypes = results.column_types || {};
  const correlation = results.correlation || {};
  const missingBefore = results.missing_values?.before || {};
  const catValues = results.categorical_top_values || {};
  const stats = results.statistics || {};

  // 1. Missing data advice
  const highMissCols = Object.entries(missingBefore).filter(([, v]) => v > 5).map(([k]) => k);
  if (highMissCols.length > 0) {
    suggestions.push({
      icon: "⚠️",
      type: "warning",
      title: "High Missing-Value Columns Detected",
      body: `Columns "${highMissCols.slice(0, 3).join('", "')}" had significant missing data. Consider reviewing your data collection pipeline or applying domain-specific imputation.`,
    });
  }

  // 2. Duplicate rows
  if (summary.duplicate_rows_removed > 0) {
    suggestions.push({
      icon: "🔁",
      type: "info",
      title: "Duplicate Records Were Found",
      body: `${summary.duplicate_rows_removed} duplicate row(s) were removed. This may indicate issues in your ETL data ingestion process — consider adding deduplication at the source.`,
    });
  }

  // 3. Outlier advice
  const outlierCols = Object.entries(outliers);
  if (outlierCols.length > 0) {
    const worst = outlierCols.sort((a, b) => b[1] - a[1])[0];
    suggestions.push({
      icon: "📐",
      type: "warning",
      title: "Outlier Capping Recommended",
      body: `Column "${worst[0]}" has ${worst[1]} outlier(s) detected via IQR. Consider Winsorizing (capping at 5th–95th percentile) before feeding into ML models to prevent skew.`,
    });
  }

  // 4. Correlation insight
  const corrCols = Object.keys(correlation);
  const highCorrs = [];
  corrCols.forEach(c1 => {
    corrCols.forEach(c2 => {
      if (c1 !== c2 && Math.abs(correlation[c1]?.[c2] || 0) > 0.8) {
        if (!highCorrs.find(p => p.includes(c2) && p.includes(c1))) {
          highCorrs.push(`"${c1}" ↔ "${c2}"`);
        }
      }
    });
  });
  if (highCorrs.length > 0) {
    suggestions.push({
      icon: "🔗",
      type: "insight",
      title: "High Correlation Detected",
      body: `Strong correlation (>0.8) found: ${highCorrs.slice(0, 2).join(", ")}. Consider removing one of these features before training ML models to reduce multicollinearity.`,
    });
  }

  // 5. Numeric columns for ML
  const numericCols = Object.entries(columnTypes).filter(([, t]) => t.includes("float") || t.includes("int")).map(([k]) => k);
  if (numericCols.length >= 3) {
    suggestions.push({
      icon: "🤖",
      type: "success",
      title: "Dataset Suitable for ML Models",
      body: `${numericCols.length} numeric feature(s) detected. This dataset is a good candidate for regression, clustering (K-Means), or classification models. Normalise features before training.`,
    });
  }

  // 6. Datetime detected
  const datetimeCols = Object.entries(columnTypes).filter(([, t]) => t.includes("datetime")).map(([k]) => k);
  if (datetimeCols.length > 0) {
    suggestions.push({
      icon: "📅",
      type: "insight",
      title: "Time-Series Opportunity Identified",
      body: `Column "${datetimeCols[0]}" contains datetime data. Consider extracting features like day-of-week, month, and quarter, or applying ARIMA/Prophet for time-series forecasting.`,
    });
  }

  // 7. Categorical skew
  const skewedCats = Object.entries(catValues).filter(([, vals]) => {
    const counts = Object.values(vals);
    const max = Math.max(...counts);
    const total = counts.reduce((a, b) => a + b, 0);
    return total > 0 && max / total > 0.7;
  }).map(([k]) => k);
  if (skewedCats.length > 0) {
    suggestions.push({
      icon: "📊",
      type: "warning",
      title: "Skewed Category Distribution",
      body: `Column "${skewedCats[0]}" appears imbalanced — one category dominates >70% of values. This may cause model bias. Consider oversampling, undersampling, or class weighting.`,
    });
  }

  // 8. Size-based advice
  if (summary.cleaned_rows < 100) {
    suggestions.push({
      icon: "📦",
      type: "info",
      title: "Small Dataset Warning",
      body: `Only ${summary.cleaned_rows} rows after cleaning. Small datasets risk overfitting. Consider data augmentation, cross-validation with more folds, or collecting more data before modelling.`,
    });
  } else if (summary.cleaned_rows > 10000) {
    suggestions.push({
      icon: "🚀",
      type: "success",
      title: "Large Dataset — Leverage Distributed Tools",
      body: `With ${summary.cleaned_rows.toLocaleString()} rows, consider using Dask, Spark, or BigQuery for scalable processing beyond single-machine Pandas.`,
    });
  }

  // Fallback
  if (suggestions.length === 0) {
    suggestions.push({
      icon: "✅",
      type: "success",
      title: "Dataset Looks Clean",
      body: "No major issues detected. Your dataset appears to be in great shape — ready for analysis or model training.",
    });
  }

  return suggestions;
}

/* ─── Individual Suggestion Card ─── */
function SuggestionCard({ s, index }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), index * 120);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <div className={`ai-card ai-card--${s.type} ${visible ? "ai-card--visible" : ""}`}>
      <div className={`ai-card__stripe ai-card__stripe--${s.type}`} />
      <div className="ai-card__icon">{s.icon}</div>
      <div className="ai-card__body">
        <div className="ai-card__title">{s.title}</div>
        <div className="ai-card__text">{s.body}</div>
      </div>
      <div className={`ai-card__badge ai-card__badge--${s.type}`}>
        {s.type === "success" ? "✓ Good" : s.type === "warning" ? "⚠ Action" : s.type === "insight" ? "💡 Insight" : "ℹ Info"}
      </div>
    </div>
  );
}

/* ─── Main Component ─── */
function AISuggestions({ results }) {
  const [typing, setTyping] = useState(true);
  const suggestions = generateSuggestions(results);

  useEffect(() => {
    const t = setTimeout(() => setTyping(false), 900);
    return () => clearTimeout(t);
  }, []);

  return (
    <section className="ai-section">
      {/* Header */}
      <div className="ai-header">
        <div className="ai-header__left">
          <div className="ai-header__icon-wrap">
            <span className="ai-header__icon">🧠</span>
            <span className="ai-header__pulse" />
          </div>
          <div>
            <div className="ai-header__badge">AI Analysis Engine</div>
            <h2 className="ai-header__title">
              Smart Suggestions
              {typing && <span className="ai-cursor">|</span>}
            </h2>
            <p className="ai-header__sub">
              {suggestions.length} insight{suggestions.length !== 1 ? "s" : ""} generated from your dataset
            </p>
          </div>
        </div>
        <div className="ai-header__stat">
          <span className="ai-header__stat-value">{suggestions.length}</span>
          <span className="ai-header__stat-label">Total Insights</span>
        </div>
      </div>

      {/* Legend */}
      <div className="ai-legend">
        <span className="ai-legend-item ai-legend-item--success">✓ Good</span>
        <span className="ai-legend-item ai-legend-item--warning">⚠ Action Required</span>
        <span className="ai-legend-item ai-legend-item--insight">💡 Insight</span>
        <span className="ai-legend-item ai-legend-item--info">ℹ Info</span>
      </div>

      {/* Cards Grid */}
      <div className="ai-cards">
        {suggestions.map((s, i) => (
          <SuggestionCard key={i} s={s} index={i} />
        ))}
      </div>
    </section>
  );
}

export default AISuggestions;
