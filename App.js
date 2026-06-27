return (
  <div className="container">
    <div className="card">
      <h1 className="title">Motor Monitoring System</h1>

      <p className="subtitle">
        Upload motor image for monitoring and analysis
      </p>

      <button className="upload-btn" onClick={handleButtonClick}>
        Upload Picture
      </button>

      <input
        type="file"
        accept="image/*"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: "none" }}
      />
    </div>
  </div>
);