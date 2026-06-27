import React, { useState, useEffect, useRef } from 'react';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('landing'); // 'landing' | 'dashboard'
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  // Telemetry sensor states
  const [rpm, setRpm] = useState(1450);
  const [temperature, setTemperature] = useState(60.0);
  const [vibration, setVibration] = useState(0.8);
  const [sound, setSound] = useState(55);
  const [voltages, setVoltages] = useState({ A: 230, B: 229, C: 231 });

  // Simulate real-time updates every 3 seconds
  useEffect(() => {
    if (currentPage !== 'dashboard') return;

    const interval = setInterval(() => {
      // Fluctuate RPM slightly
      setRpm(prev => prev + Math.floor((Math.random() - 0.5) * 12));
      
      // Fluctuate Temperature slightly
      setTemperature(prev => {
        const newVal = prev + (Math.random() - 0.5) * 0.6;
        return parseFloat(newVal.toFixed(1));
      });

      // Fluctuate Vibration slightly
      setVibration(prev => {
        const newVal = prev + (Math.random() - 0.5) * 0.08;
        return parseFloat(Math.max(0.1, newVal).toFixed(2));
      });

      // Fluctuate Sound Level slightly
      setSound(prev => Math.max(30, Math.min(100, prev + Math.floor((Math.random() - 0.5) * 6))));

      // Fluctuate Voltages slightly
      setVoltages(prev => ({
        A: Math.round(prev.A + (Math.random() - 0.5) * 2),
        B: Math.round(prev.B + (Math.random() - 0.5) * 2),
        C: Math.round(prev.C + (Math.random() - 0.5) * 2)
      }));

    }, 3000);

    return () => clearInterval(interval);
  }, [currentPage]);

  // Handle file input click
  const handleBoxClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Process file choice
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  // Navigators
  const navigateToDashboard = () => {
    setCurrentPage('dashboard');
  };

  const navigateToLanding = () => {
    setCurrentPage('landing');
    setSelectedFile(null); // Clear file when returning
  };

  // Status checkers based on baseline thresholds
  const getRpmStatus = () => {
    if (rpm === 0) return 'fault';
    if (rpm < 1200 || rpm > 1600) return 'warning';
    return 'healthy';
  };

  const getTempStatus = () => {
    if (temperature >= 75) return 'fault';
    if (temperature >= 62) return 'warning';
    return 'healthy';
  };

  const getVibrationStatus = () => {
    if (vibration >= 1.5) return 'fault';
    if (vibration >= 1.0) return 'warning';
    return 'healthy';
  };

  const getSoundStatus = () => {
    if (sound >= 80) return 'fault';
    if (sound >= 65) return 'warning';
    return 'healthy';
  };

  const getPowerStatus = () => {
    const avg = (voltages.A + voltages.B + voltages.C) / 3;
    const devA = Math.abs(voltages.A - avg);
    const devB = Math.abs(voltages.B - avg);
    const devC = Math.abs(voltages.C - avg);
    const maxDev = Math.max(devA, devB, devC);
    
    if (maxDev > 15) return 'fault';
    if (maxDev > 6) return 'warning';
    return 'healthy';
  };

  return (
    <>
      {/* PAGE 1: LANDING PAGE */}
      {currentPage === 'landing' && (
        <div className="landing-page">
          <h1 className="landing-title">Motor Monitoring System</h1>
          
          <div className="upload-container">
            <span className="upload-label">Upload your QR here</span>
            
            <div 
              className="upload-box" 
              onClick={handleBoxClick}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <rect x="7" y="7" width="3" height="3"></rect>
                <rect x="14" y="7" width="3" height="3"></rect>
                <rect x="7" y="14" width="3" height="3"></rect>
                <path d="M14 14h3v3h-3z"></path>
              </svg>
              <span className="upload-box-text">Choose file / Drag QR here</span>
              <span className="upload-box-subtext">Supports PNG, JPG, or SVG images</span>
            </div>

            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: 'none' }}
            />

            {selectedFile && (
              <div className="file-selected-info">
                ✓ QR Selected: {selectedFile.name}
              </div>
            )}
          </div>

          <button 
            className="btn-primary" 
            onClick={navigateToDashboard}
            disabled={!selectedFile}
            title={!selectedFile ? "Please select or drag a QR code first" : ""}
          >
            Go to Dashboard
          </button>
        </div>
      )}

      {/* PAGE 2: DASHBOARD PAGE */}
      {currentPage === 'dashboard' && (
        <div className="dashboard-page">
          <header className="dashboard-header">
            <h1 className="dashboard-title">Motor Monitoring Dashboard</h1>
            <button className="btn-back" onClick={navigateToLanding}>
              ← Back to Upload
            </button>
          </header>

          <div className="dashboard-grid">
            {/* CARD 1: RPM (A3144) */}
            <div className="sensor-card">
              <div className="sensor-label">RPM (A3144)</div>
              <div className="sensor-value">{rpm} RPM</div>
              <div className="sensor-meta">Hall speed sensor reading</div>
              <span className={`status-badge status-${getRpmStatus()}`}>
                {getRpmStatus().toUpperCase()}
              </span>
            </div>

            {/* CARD 2: Temperature (DS18B20) */}
            <div className="sensor-card">
              <div className="sensor-label">Temperature (DS18B20)</div>
              <div className="sensor-value">{temperature} °C</div>
              <div className="sensor-meta">Stator casing thermometer</div>
              <span className={`status-badge status-${getTempStatus()}`}>
                {getTempStatus().toUpperCase()}
              </span>
            </div>

            {/* CARD 3: Vibration (KX134) */}
            <div className="sensor-card">
              <div className="sensor-label">Vibration (KX134)</div>
              <div className="sensor-value">{vibration} g</div>
              <div className="sensor-meta">3-axis accelerometer output</div>
              <span className={`status-badge status-${getVibrationStatus()}`}>
                {getVibrationStatus().toUpperCase()}
              </span>
            </div>

            {/* CARD 4: Sound Level (INMP441) */}
            <div className="sensor-card">
              <div className="sensor-label">Sound Level (INMP441)</div>
              <div className="sensor-value">{sound} dB</div>
              <div className="sensor-meta">MEMS microphone amplitude</div>
              <span className={`status-badge status-${getSoundStatus()}`}>
                {getSoundStatus().toUpperCase()}
              </span>
            </div>

            {/* CARD 5: Power System (3x PZEM004T) */}
            <div className="sensor-card" style={{ gridColumn: 'span 1' }}>
              <div className="sensor-label">Power System (PZEM004T ×3)</div>
              <div style={{ marginTop: '10px' }}>
                <div className="voltage-row">
                  <span className="voltage-phase" style={{ color: '#dc2626' }}>Phase A (R)</span>
                  <span className="voltage-val">{voltages.A} V</span>
                </div>
                <div className="voltage-row">
                  <span className="voltage-phase" style={{ color: '#d97706' }}>Phase B (Y)</span>
                  <span className="voltage-val">{voltages.B} V</span>
                </div>
                <div className="voltage-row">
                  <span className="voltage-phase" style={{ color: '#2563eb' }}>Phase C (B)</span>
                  <span className="voltage-val">{voltages.C} V</span>
                </div>
              </div>
              <span className={`status-badge status-${getPowerStatus()}`} style={{ marginTop: '16px' }}>
                {getPowerStatus().toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
