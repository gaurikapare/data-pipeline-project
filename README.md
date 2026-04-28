# ☁️ DataNimbus: Smart CSV Analytics & Visualization Platform

DataNimbus is a professional-grade, full-stack data intelligence platform designed to transform messy raw data into structured insights instantly. Powered by a robust **Python/Pandas** backend and a modern **React** frontend, it automates the heavy lifting of data cleaning while providing deep analytical visualizations.

---

## 🌟 Key Features

### 🔐 Secure Intelligence
- **Cloud-Themed Authentication**: Personalized user sessions with animated Login and Signup flows.
- **Enterprise Aesthetics**: Premium dark-mode UI with glassmorphism, glowing accents, and smooth transitions.

### 🧹 Automated Data Cleaning (The "Cloud" Engine)
Our sophisticated Python pipeline handles the "dirty work" automatically:
- **Intelligent Imputation**: Fills missing numeric values with means and categorical data with modes.
- **Outlier Detection**: Uses the Interquartile Range (IQR) method to flag and handle statistical anomalies.
- **Type Standardization**: Automatically detects and converts datatypes (Numeric, Datetime, String).
- **Format Cleaning**: Standardizes column names (lowercase, underscores) and strips whitespace/formatting errors.
- **Deduplication**: Automatically identifies and removes duplicate records.

### 📊 Rich Analytical Dashboard
- **Interactive Visualizations**: High-performance charts using **Recharts** (Bar, Line, Pie, Radar).
- **Cleaning Audit**: A step-by-step log of every transformation performed on your data.
- **AI-Powered Insights**: A custom rule engine that gives "smart" advice on dataset health, ML suitability, and time-series opportunities.
- **Data Preview**: Dynamic data tables with type identification for immediate inspection.
- **One-Click Export**: Download your fully cleaned dataset as a CSV, ready for production use.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Recharts, Axios, Lucide-style Icons, CSS Modern Grid/Flexbox |
| **Backend** | Node.js, Express, Multer (File Uploads) |
| **Processing** | Python 3.x, Pandas (Data Science Core), NumPy |
| **Styling** | Vanilla CSS (Custom Design System with Glassmorphism) |

---

## 🏗️ Project Architecture

```text
data-pipeline-project/
├── backend/
│   ├── server.js          # Express API server (Handles uploads & orchestration)
│   ├── process.py         # The Python "Heart" (Cleaning & Analytics Logic)
│   ├── uploads/           # Storage for incoming raw data
│   ├── results/           # Processed JSON analysis metadata
│   └── cleaned/           # Final cleaned CSV files for download
├── frontend/
│   ├── src/
│   │   ├── App.js         # Core Dashboard Layout & State
│   │   ├── components/    # Modular UI (Auth, AISuggestions, Charts, etc.)
│   │   └── App.css        # Global Branding & Aesthetic definitions
└── sample_data.csv        # Example dataset for quick testing
```

---

## 🚀 Getting Started

### 1️⃣ Prerequisites
- **Node.js** (v16+)
- **Python** (v3.8+)
- **NPM** (Included with Node)

### 2️⃣ Installation

**Backend Setup:**
```bash
cd backend
npm install
# Ensure pandas is installed for Python
pip install pandas numpy
```

**Frontend Setup:**
```bash
cd frontend
npm install
```

### 3️⃣ Running the Application

1. **Start Backend (Port 5000):**
   ```bash
   cd backend
   npm run dev
   ```
   *Expect: 🚀 Backend server is running at http://localhost:5000*

2. **Start Frontend (Port 3000):**
   ```bash
   cd frontend
   npm start
   ```

---

## 📡 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/upload` | `POST` | Accepts a multipart CSV file. Triggers the Python pipeline. |
| `/download/:id` | `GET` | Streams the cleaned version of the specified file. |

---

## 💡 How the Pipeline Works

1. **Upload**: User drops a CSV onto the dashboard.
2. **Transfer**: Express receives it via Multer and stores it in `uploads/`.
3. **Trigger**: The server spawns a Python child process running `process.py`.
4. **Clean**: Pandas reads the file, handles NaNs, outliers, and type conversion.
5. **Analyze**: The script calculates correlations, counts categorical distributions, and generates stats.
6. **Persistence**: A cleaned CSV and a result JSON are saved.
7. **Response**: The frontend receives the JSON and renders the interactive dashboard.

---

*Made with ❤️ for Data Enthusiasts*
