"use client";

import { useState } from "react";

export default function DocumentUpload({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      // Check file type
      const allowedTypes = [
        'text/plain',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'text/markdown'
      ];
      
      if (allowedTypes.includes(selectedFile.type)) {
        setFile(selectedFile);
        setMessage("");
      } else {
        setMessage("Please select a valid file type (PDF, DOC, DOCX, TXT, or MD)");
        setFile(null);
      }
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage("Please select a file first");
      return;
    }

    setUploading(true);
    setMessage("");

    try {
      const formData = new FormData();
      formData.append('document', file);

      const response = await fetch('http://localhost:8080/ingest', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setMessage("✅ Document uploaded successfully! You can now search for content from this document.");
        setFile(null);
        if (onUploadSuccess) {
          onUploadSuccess();
        }
      } else {
        setMessage(`❌ Error: ${data.error || 'Upload failed'}`);
      }
    } catch (error) {
      setMessage("❌ Error connecting to server. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        📄 Upload Document
      </h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Document
          </label>
          <input
            type="file"
            onChange={handleFileChange}
            accept=".pdf,.doc,.docx,.txt,.md"
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            disabled={uploading}
          />
        </div>

        {file && (
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Selected file:</strong> {file.name}
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Size: {(file.size / 1024).toFixed(2)} KB
            </p>
          </div>
        )}

        {message && (
          <div className={`p-3 rounded-lg ${
            message.includes('✅') 
              ? 'bg-green-50 text-green-800' 
              : message.includes('❌') 
                ? 'bg-red-50 text-red-800'
                : 'bg-blue-50 text-blue-800'
          }`}>
            {message}
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || uploading}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {uploading ? "Uploading..." : "Upload Document"}
        </button>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        <p><strong>Supported formats:</strong> PDF, DOC, DOCX, TXT, MD</p>
        <p><strong>Note:</strong> Documents will be processed and made searchable</p>
      </div>
    </div>
  );
}
