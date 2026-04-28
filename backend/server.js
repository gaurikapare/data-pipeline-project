const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Directories
const UPLOADS_DIR = path.join(__dirname, "uploads");
const RESULTS_DIR = path.join(__dirname, "results");
const CLEANED_DIR = path.join(__dirname, "cleaned");

// Ensure directories exist
[UPLOADS_DIR, RESULTS_DIR, CLEANED_DIR].forEach((dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// Multer Storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, UPLOADS_DIR);
  },
  filename: function (req, file, cb) {
    // Basic sanitize
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    cb(null, `${Date.now()}_${safeName}`);
  },
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV files are allowed!"), false);
    }
  }
});

// ------------------------------------
// POST /upload - Process CSV
// ------------------------------------
app.post("/upload", upload.single("csvFile"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded." });

  const uploadedFilename = req.file.filename;
  const inputPath = path.join(UPLOADS_DIR, uploadedFilename);

  // Define outputs
  const baseName = path.parse(uploadedFilename).name;
  const resultsFilename = `${baseName}_results.json`;
  const cleanedFilename = `${baseName}_cleaned.csv`;
  
  const resultsPath = path.join(RESULTS_DIR, resultsFilename);
  const cleanedPath = path.join(CLEANED_DIR, cleanedFilename);

  // Command: python process.py <input> <output_json> <output_csv>
  const pyCommand = `python process.py "${inputPath}" "${resultsPath}" "${cleanedPath}"`;

  exec(pyCommand, { cwd: __dirname }, (error, stdout, stderr) => {
    if (error) {
      console.error("Python script error:", stderr || error.message);
      return res.status(500).json({ error: "Data processing failed.", details: stderr });
    }

    fs.readFile(resultsPath, "utf8", (err, data) => {
      if (err) return res.status(500).json({ error: "Failed to read results JSON." });
      
      const resultsData = JSON.parse(data);
      res.json({
        success: true,
        message: "Data cleaned and analyzed successfully!",
        fileId: baseName, // Used by frontend to fetch results/downloads
        results: resultsData
      });
    });
  });
});

// ------------------------------------
// GET /results/:fileId - Fetch JSON
// ------------------------------------
app.get("/results/:fileId", (req, res) => {
  const fileId = req.params.fileId;
  const resultsPath = path.join(RESULTS_DIR, `${fileId}_results.json`);
  
  if (!fs.existsSync(resultsPath)) {
    return res.status(404).json({ error: "Results not found." });
  }

  res.sendFile(resultsPath);
});

// ------------------------------------
// GET /download/:fileId - Download cleaned CSV
// ------------------------------------
app.get("/download/:fileId", (req, res) => {
  const fileId = req.params.fileId;
  const cleanedPath = path.join(CLEANED_DIR, `${fileId}_cleaned.csv`);
  
  if (!fs.existsSync(cleanedPath)) {
    return res.status(404).json({ error: "Cleaned file not found." });
  }

  res.download(cleanedPath, "cleaned_data.csv");
});

app.get("/", (req, res) => {
  res.json({ message: "Smart Analytics Backend is running." });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
