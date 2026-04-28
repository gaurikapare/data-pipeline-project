import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from "recharts";

/* ── Shared dark tooltip ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "rgba(17,24,39,0.97)",
        border: "1px solid rgba(79,142,247,0.28)",
        borderRadius: "10px",
        padding: "10px 14px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
        backdropFilter: "blur(8px)"
      }}>
        <p style={{ color: "#f0f6ff", fontWeight: 700, margin: 0, fontSize: "0.88rem" }}>
          {label || payload[0].name}
        </p>
        <p style={{ color: "#38d9f5", fontWeight: 600, margin: "4px 0 0", fontSize: "0.95rem" }}>
          {payload[0].value}
        </p>
      </div>
    );
  }
  return null;
};

const COLORS = ["#4f8ef7", "#7c5cfc", "#38d9f5", "#22d3a5", "#fbbf24", "#f87171"];
const axisStyle = { fill: "#8ea8cc", fontSize: 12, fontFamily: "Inter, sans-serif" };
const gridColor = "rgba(79,142,247,0.08)";

/* ── Column Type Donut ── */
function ColumnTypePie({ columnTypes }) {
  const counts = { Numeric: 0, Text: 0, DateTime: 0 };
  Object.values(columnTypes || {}).forEach((t) => {
    if (t.includes("float") || t.includes("int")) counts.Numeric++;
    else if (t.includes("datetime")) counts.DateTime++;
    else counts.Text++;
  });
  const data = Object.entries(counts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  if (!data.length) return null;

  const PIE_COLORS = { Numeric: "#38d9f5", Text: "#7c5cfc", DateTime: "#fbbf24" };

  const renderLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.55;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    return percent > 0.05 ? (
      <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central"
        fontSize={12} fontWeight={700}>
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    ) : null;
  };

  return (
    <div className="dash-card">
      <h3 className="dash-card-title">🧮 Column Type Distribution</h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderLabel}
            outerRadius={95}
            innerRadius={50}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={PIE_COLORS[entry.name] || COLORS[0]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={(value) => (
              <span style={{ color: "#c4d9f0", fontSize: "0.82rem", fontWeight: 500 }}>{value}</span>
            )}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ── Top Categorical Values Horizontal Bar ── */
function TopCategoryChart({ categoricalTopValues }) {
  const cats = Object.keys(categoricalTopValues || {});
  if (!cats.length) return null;

  // Use the first categorical column that has data
  const col = cats[0];
  const raw = categoricalTopValues[col] || {};
  const data = Object.entries(raw)
    .map(([name, value]) => ({ name: String(name).slice(0, 18), value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  if (!data.length) return null;

  return (
    <div className="dash-card">
      <h3 className="dash-card-title">📊 Top Values — <em style={{ fontWeight: 400, color: "#8ea8cc" }}>{col}</em></h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 4, right: 16, left: 8, bottom: 4 }}
        >
          <defs>
            <linearGradient id="gradCat" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7c5cfc" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#38d9f5" stopOpacity={0.95} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
          <XAxis type="number" tick={axisStyle} axisLine={false} tickLine={false} />
          <YAxis
            type="category"
            dataKey="name"
            tick={{ ...axisStyle, fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={90}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(79,142,247,0.06)" }} />
          <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={22}>
            {data.map((_, i) => <Cell key={i} fill="url(#gradCat)" />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ── Statistics Summary Chart ── */
function StatisticsChart({ statistics }) {
  if (!statistics || !statistics.mean) return null;
  const meanData = Object.entries(statistics.mean || {})
    .filter(([, v]) => Number.isFinite(v))
    .map(([name, value]) => ({ name: String(name).slice(0, 14), mean: parseFloat(value.toFixed(2)) }))
    .slice(0, 8);

  if (!meanData.length) return null;

  return (
    <div className="dash-card">
      <h3 className="dash-card-title">📈 Mean Values by Column</h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={meanData} margin={{ top: 8, right: 8, left: -22, bottom: 24 }}>
          <defs>
            <linearGradient id="gradMean" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3a5" stopOpacity={1} />
              <stop offset="100%" stopColor="#4f8ef7" stopOpacity={0.8} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
          <XAxis
            dataKey="name"
            tick={{ ...axisStyle, fontSize: 10 }}
            axisLine={false}
            tickLine={false}
            angle={-25}
            textAnchor="end"
            interval={0}
          />
          <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(79,142,247,0.06)" }} />
          <Bar dataKey="mean" radius={[8, 8, 0, 0]} barSize={36} maxBarSize={52}>
            {meanData.map((_, i) => <Cell key={i} fill="url(#gradMean)" />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ── Main Charts Component ── */
function Charts({ results }) {
  const outliersData = Object.keys(results.outliers || {}).map(col => ({
    name: col,
    outliers: results.outliers[col]
  }));

  const missingBefore = results.missing_values?.before || {};
  const missingData = Object.keys(missingBefore)
    .filter(c => missingBefore[c] > 0)
    .map(col => ({ name: col, missing: missingBefore[col] }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", height: "100%" }}>

      {/* Chart 1 — Missing Values */}
      {missingData.length > 0 && (
        <div className="dash-card">
          <h3 className="dash-card-title">📉 Missing Values Replaced</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={missingData} margin={{ top: 8, right: 8, left: -22, bottom: 18 }}>
              <defs>
                <linearGradient id="gradMissing" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38d9f5" stopOpacity={1} />
                  <stop offset="100%" stopColor="#4f8ef7" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(79,142,247,0.06)" }} />
              <Bar dataKey="missing" radius={[8, 8, 0, 0]} barSize={36} maxBarSize={52}>
                {missingData.map((_, i) => <Cell key={i} fill="url(#gradMissing)" />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Chart 2 — Outliers */}
      {outliersData.length > 0 ? (
        <div className="dash-card">
          <h3 className="dash-card-title">⚠️ Outliers Detected (IQR Rule)</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={outliersData} margin={{ top: 8, right: 8, left: -22, bottom: 18 }}>
              <defs>
                <linearGradient id="gradOutlier" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f87171" stopOpacity={1} />
                  <stop offset="100%" stopColor="#7c5cfc" stopOpacity={0.8} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(79,142,247,0.06)" }} />
              <Bar dataKey="outliers" radius={[8, 8, 0, 0]} barSize={36} maxBarSize={52}>
                {outliersData.map((_, i) => <Cell key={i} fill="url(#gradOutlier)" />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="dash-card" style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "80px" }}>
          <p style={{ color: "#22d3a5", fontSize: "0.9rem", fontWeight: 500 }}>
            ✅ No excessive outliers found in numeric columns.
          </p>
        </div>
      )}

      {/* Chart 3 — Column Type Distribution (Donut) */}
      <ColumnTypePie columnTypes={results.column_types} />

      {/* Chart 4 — Mean Values per Column */}
      <StatisticsChart statistics={results.statistics} />

      {/* Chart 5 — Top Categorical Values */}
      <TopCategoryChart categoricalTopValues={results.categorical_top_values} />

    </div>
  );
}

export default Charts;
