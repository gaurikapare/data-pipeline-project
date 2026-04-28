import React, { useState } from "react";
import axios from "axios";
import AuthPage from "./components/AuthPage";
import UploadForm from "./components/UploadForm";
import SummaryCards from "./components/SummaryCards";
import Charts from "./components/Charts";
import DataTable from "./components/DataTable";
import CleaningSteps from "./components/CleaningSteps";
import DatasetDetails from "./components/DatasetDetails";
import AISuggestions from "./components/AISuggestions";
import CloudInfo from "./components/CloudInfo";
import "./App.css";

const API_URL = "http://localhost:5000";

function App() {
  const [user, setUser] = useState(null);
  const [fileId, setFileId] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  /* ---- Auth handlers ---- */
  const handleLogin = (userName) => setUser(userName);
  const handleLogout = () => {
    setUser(null);
    setResults(null);
    setFileId(null);
    setMessage("");
  };

  /* ---- Upload handlers ---- */
  const handleUploadComplete = (data) => {
    setLoading(false);
    setResults(data.results);
    setFileId(data.fileId);
    setMessage("✅ Data cleaning complete! Your dataset is ready.");
    setMessageType("success");
  };

  const handleUploadError = (err) => {
    setLoading(false);
    setMessage(err);
    setMessageType("error");
  };

  const handleLoadingStart = () => {
    setLoading(true);
    setMessage("");
    setResults(null);
    setFileId(null);
  };

  const handleDownload = () => {
    if (!fileId) return;
    window.open(`${API_URL}/download/${fileId}`, "_blank");
  };

  /* ---- Show Auth page if not logged in ---- */
  if (!user) return <AuthPage onLogin={handleLogin} />;

  /* ---- Main Dashboard ---- */
  return (
    <div className="app">
      {/* Subtle background grid */}
      <div className="app-bg-grid" />

      {/* ── Top Navigation Bar ── */}
      <nav className="navbar">
        <div className="navbar__inner">
          <div className="navbar__brand">
            <span className="navbar__brand-icon">☁️</span>
            <span className="navbar__brand-name">DataNimbus</span>
          </div>

          <div className="navbar__links">
            <a href="#dashboard" className="navbar__link">Dashboard</a>
            <a href="#about-cloud" className="navbar__link">About Cloud</a>
          </div>

          <div className="navbar__right">
            <div className="navbar__user">
              <span className="navbar__avatar">{user.charAt(0).toUpperCase()}</span>
              <span className="navbar__username">{user}</span>
            </div>
            <button id="logout-btn" className="navbar__logout" onClick={handleLogout} title="Logout">
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero Header ── */}
      <header className="hero" id="dashboard">
        <div className="hero__glow hero__glow--left" />
        <div className="hero__glow hero__glow--right" />
        <div className="hero__content">
          <div className="hero__badge">
            <span className="hero__badge-dot" />
            Cloud Engine Active
          </div>
          <h1 className="hero__title">
            Smart CSV Data Cleaning
            <span className="hero__title-accent"> & Analytics</span>
          </h1>
          <p className="hero__subtitle">
            Welcome back, <strong>{user}</strong>! Upload your messy dataset and let the cloud
            automatically impute, clean, and generate insights.
          </p>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="main-container">
        {/* Upload Zone */}
        <UploadForm
          onLoadStart={handleLoadingStart}
          onComplete={handleUploadComplete}
          onError={handleUploadError}
          isLoading={loading}
          apiUrl={API_URL}
        />

        {/* Status Message */}
        {message && (
          <div className={`status-message status-message--${messageType}`}>
            <span>{message}</span>
          </div>
        )}

        {/* Dashboard Results */}
        {results && (
          <div className="dashboard" id="results">
            <div className="dashboard-header">
              <div>
                <h2 className="dashboard-header__title">Dashboard Overview</h2>
                <p className="dashboard-header__sub">Cleaning complete — explore your insights below</p>
              </div>
              <button className="btn-download" onClick={handleDownload} title="Download Cleaned CSV">
                <span>⬇️</span> Download Cleaned Data
              </button>
            </div>

            {/* Summary Stats */}
            <SummaryCards summary={results.summary} />

            <div className="dashboard-grid">
              {/* Cleaning Audit */}
              <div className="dashboard-side">
                <CleaningSteps steps={results.cleaning_steps} missing={results.missing_values} />
                <DatasetDetails results={results} user={user} />
              </div>
              {/* Charts */}
              <div className="dashboard-main">
                <Charts results={results} />
              </div>
            </div>

            {/* Data Table Preview */}
            <DataTable sampleData={results.sample_data} columnTypes={results.column_types} />
          </div>
        )}

        {/* ── Smart AI Suggestions ── */}
        {results && <AISuggestions results={results} />}

        {/* ── About Cloud Section ── */}
        <CloudInfo />
      </main>

      {/* ── Footer ── */}
      <footer className="footer">
        <p>☁️ <strong>DataNimbus</strong> — Smart CSV Analytics Platform</p>
        <p className="footer__sub">Built with React · Python · Pandas · Recharts</p>
      </footer>
    </div>
  );
}

export default App;
