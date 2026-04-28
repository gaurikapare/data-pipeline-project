import React from "react";
import "./CloudInfo.css";

const features = [
  {
    icon: "☁️",
    title: "Cloud-Native Processing",
    desc: "Your data is processed in real-time on the cloud. No install needed — just upload and go.",
    color: "#4f8ef7",
  },
  {
    icon: "🔒",
    title: "Secure & Private",
    desc: "Files are processed in isolated sessions and never permanently stored. Your data stays yours.",
    color: "#7c5cfc",
  },
  {
    icon: "⚡",
    title: "Instant Results",
    desc: "Powered by a Python/Pandas pipeline, results appear in seconds — even for large datasets.",
    color: "#38d9f5",
  },
  {
    icon: "🧹",
    title: "Auto Cleaning Engine",
    desc: "Handles missing values, outliers, type conversion, and duplicates intelligently — all automated.",
    color: "#22d3a5",
  },
  {
    icon: "📊",
    title: "Rich Analytics",
    desc: "Interactive charts, correlation matrices, and statistical summaries generated from your data.",
    color: "#fbbf24",
  },
  {
    icon: "📥",
    title: "Export Ready",
    desc: "Download your cleaned CSV instantly. Ready to use in Excel, Python, R, or any BI tool.",
    color: "#f87171",
  },
];

const stats = [
  { value: "50MB", label: "Max File Size" },
  { value: "99%", label: "Cleaning Accuracy" },
  { value: "<3s", label: "Avg Process Time" },
  { value: "∞", label: "Files You Can Clean" },
];

function CloudInfo() {
  return (
    <section className="cloud-info" id="about-cloud">
      {/* Section Header */}
      <div className="cloud-info__header">
        <div className="cloud-info__badge">☁️ About the Platform</div>
        <h2 className="cloud-info__title">
          Why <span className="cloud-info__gradient-text">DataNimbus?</span>
        </h2>
        <p className="cloud-info__subtitle">
          A fully cloud-powered data intelligence platform. Upload messy CSVs,
          get clean structured data and insights — instantly.
        </p>
      </div>

      {/* Stats Bar */}
      <div className="cloud-stats">
        {stats.map((s, i) => (
          <div key={i} className="cloud-stat">
            <span className="cloud-stat__value">{s.value}</span>
            <span className="cloud-stat__label">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Feature Grid */}
      <div className="cloud-features">
        {features.map((f, i) => (
          <div className="cloud-feature-card" key={i} style={{ "--card-color": f.color }}>
            <div className="cloud-feature-card__glow" />
            <div className="cloud-feature-card__icon">{f.icon}</div>
            <h3 className="cloud-feature-card__title">{f.title}</h3>
            <p className="cloud-feature-card__desc">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* Cloud Architecture visual */}
      <div className="cloud-arch">
        <div className="cloud-arch__inner">
          <div className="cloud-arch__step">
            <div className="cloud-arch__step-icon">📁</div>
            <div className="cloud-arch__step-label">Upload CSV</div>
          </div>
          <div className="cloud-arch__arrow">→</div>
          <div className="cloud-arch__step">
            <div className="cloud-arch__step-icon">☁️</div>
            <div className="cloud-arch__step-label">Cloud Pipeline</div>
          </div>
          <div className="cloud-arch__arrow">→</div>
          <div className="cloud-arch__step">
            <div className="cloud-arch__step-icon">🧹</div>
            <div className="cloud-arch__step-label">Auto Clean</div>
          </div>
          <div className="cloud-arch__arrow">→</div>
          <div className="cloud-arch__step">
            <div className="cloud-arch__step-icon">📊</div>
            <div className="cloud-arch__step-label">Analytics</div>
          </div>
          <div className="cloud-arch__arrow">→</div>
          <div className="cloud-arch__step">
            <div className="cloud-arch__step-icon">📥</div>
            <div className="cloud-arch__step-label">Export</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default CloudInfo;
