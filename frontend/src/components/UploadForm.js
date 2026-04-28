import React, { useRef } from "react";
import axios from "axios";
import "./UploadForm.css"; // Reuse existing css

function UploadForm({ onLoadStart, onComplete, onError, isLoading, apiUrl }) {
  const fileInputRef = useRef(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("csvFile", file);

    onLoadStart();

    try {
      const response = await axios.post(`${apiUrl}/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      onComplete(response.data);
    } catch (error) {
      const errorMsg = error.response?.data?.error || "Upload failed. Check backend.";
      onError(errorMsg);
    }
  };

  return (
    <div className="upload-form">
      <div 
        className="upload-form__dropzone"
        onClick={() => fileInputRef.current.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".csv"
          className="upload-form__input"
        />
        
        {isLoading ? (
          <div className="upload-form__prompt">
            <div className="upload-form__spinner"></div>
            <p className="upload-form__prompt-text mt-3">Processing Data...</p>
            <p className="upload-form__prompt-hint">Cleansing records, inferring types, detecting outliers.</p>
          </div>
        ) : (
          <div className="upload-form__prompt">
            <div className="upload-form__prompt-icon">📁</div>
            <p className="upload-form__prompt-text">Upload messy CSV file to begin</p>
            <p className="upload-form__prompt-hint">Max file size 50MB</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default UploadForm;
