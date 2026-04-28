import React from "react";
import "./DataTable.css";

function DataTable({ sampleData = [], columnTypes = {} }) {
  if (!sampleData.length) return null;
  const columns = Object.keys(sampleData[0]);

  const getTypeBadge = (col) => {
    const t = (columnTypes[col] || "").toLowerCase();
    if (t.includes("float") || t.includes("int"))  return { label: "NUM", cls: "badge--num" };
    if (t.includes("datetime"))                     return { label: "DATE", cls: "badge--date" };
    return { label: "TXT", cls: "badge--txt" };
  };

  return (
    <div className="dash-card data-table-card">
      <h3 className="dash-card-title">
        🔍 Data Preview
        <span className="data-table__count">First {sampleData.length} rows</span>
      </h3>
      <div className="data-table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {columns.map(col => {
                const badge = getTypeBadge(col);
                return (
                  <th key={col} className="data-table__th">
                    <div className="data-table__th-inner">
                      <span>{col}</span>
                      <span className={`data-table__badge ${badge.cls}`}>{badge.label}</span>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sampleData.map((row, i) => (
              <tr key={i} className="data-table__tr">
                {columns.map(col => (
                  <td key={col} className="data-table__td">
                    {row[col] === null || row[col] === undefined || row[col] === "nan"
                      ? <span className="data-table__null">null</span>
                      : String(row[col])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
