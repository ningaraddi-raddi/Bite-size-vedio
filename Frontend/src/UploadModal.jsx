import React, { useState } from 'react';
import './App.css'; 

const UploadModal = ({ onClose, onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Coding');
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file || !title) return;

    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("category", category);

    try {
      const response = await fetch('http://localhost:8000/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (response.ok) {
        onUploadSuccess();
        onClose();
      } else {
        alert("Upload failed");
      }
    } catch (error) {
      alert("Error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="glass-card">
        <h3>Upload Reel 📹</h3>
        <p>Share your knowledge in 60 seconds.</p>
        
        <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <input 
            className="form-input"
            type="text" 
            placeholder="What is this lesson about?" 
            value={title}
            onChange={e => setTitle(e.target.value)}
          />

          <select 
              className="form-select"
              value={category} 
              onChange={e => setCategory(e.target.value)}
          >
              <option value="Coding">Coding</option>
              <option value="Design">Design</option>
              <option value="Business">Business</option>
          </select>

          <div style={{position: 'relative'}}>
            <input 
              type="file" 
              accept="video/*"
              id="file-upload"
              onChange={e => setFile(e.target.files[0])}
              style={{display: 'none'}}
            />
            <label htmlFor="file-upload" className="file-input">
                {file ? file.name : "Tap to Select Video"}
            </label>
          </div>

          <button type="submit" className="primary-btn" disabled={uploading}>
            {uploading ? "Uploading..." : "Post Reel"}
          </button>
          
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
};

export default UploadModal;