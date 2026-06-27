import React, { useState, useEffect, useRef } from 'react';
import jsQR from 'jsqr';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('landing'); // 'landing' | 'dashboard' | 'addDevice'
  const [selectedFile, setSelectedFile] = useState(null);
  const [deviceId, setDeviceId] = useState(null);
  const [qrError, setQrError] = useState(null);
  const fileInputRef = useRef(null);

  // NEW: Add Device form states
  const [newDeviceId, setNewDeviceId] = useState('');
  const [newDeviceName, setNewDeviceName] = useState('');
  const [newDeviceLocation, setNewDeviceLocation] = useState('');
  const [generatedQr, setGeneratedQr] = useState(null);
  const [generatedUrl, setGeneratedUrl] = useState(null);
  const [addDeviceError, setAddDeviceError] = useState(null);

  // Telemetry sensor states
  const [rpm, setRpm] = useState(null);
  const [temperature, setTemperature] = useState(null);
  const [vibration, setVibration] = useState(null);
  const [sound, setSound] = useState(null);
  const [voltages, setVoltages] = useState({ A: null, B: null, C: null });

  // Decode the uploaded QR image into a deviceId
  const decodeQrFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        const code = jsQR(imageData.data, imageData.width, imageData.height);

        if (code) {
          const url = code.data;
          const extractedId = url.split('/dashboard/')[1];

          if (extractedId) {
            setDeviceId(extractedId);
            setQrError(null);
          } else {
            setQrError('QR code does not match expected format');
          }
        } else {
          setQrError('Could not read QR code from this image');
        }
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  // Fetch real sensor data, repeatedly, once deviceId is known
  useEffect(() => {
    if (currentPage !== 'dashboard' || !deviceId) return;

    const fetchLatest = () => {
      fetch(`https://motor-monitoring-website-1.onrender.com/device/${deviceId}/latest`)
        .then(res => res.json())
        .then(data => {
          if (!data) return;
          setRpm(data.rpm);
          setTemperature(data.temperature);
          setVibration(data.vibration);
          setSound(data.sound);
          setVoltages({ A: data.voltageA, B: data.voltageB, C: data.voltageC });
        })
        .catch(err => console.log(err));
    };

    fetchLatest();
    const interval = setInterval(fetchLatest, 3000);
    return () => clearInterval(interval);
  }, [currentPage, deviceId]);

  const handleBoxClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      decodeQrFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      setSelectedFile(file);
      decodeQrFile(file);
    }
  };

  const navigateToDashboard = () => {
    setCurrentPage('dashboard');
  };

  const navigateToLanding = () => {
    setCurrentPage('landing');
    setSelectedFile(null);
    setDeviceId(null);
    setQrError(null);
  };

  // NEW: Navigate to Add Device page
  const navigateToAddDevice = () => {
    setCurrentPage('addDevice');
    setNewDeviceId('');
    setNewDeviceName('');
    setNewDeviceLocation('');
    setGeneratedQr(null);
    setGeneratedUrl(null);
    setAddDeviceError(null);
  };

  // NEW: Register device + fetch its QR
  const handleAddDevice = async () => {
    if (!newDeviceId || !newDeviceName) {
      setAddDeviceError('Device ID and name are required');
      return;
    }

    try {
      const addRes = await fetch('https://motor-monitoring-website-1.onrender.com/device/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceId: newDeviceId,
          name: newDeviceName,
          location: newDeviceLocation
        })
      });

      if (!addRes.ok) {
        const errText = await addRes.text();
        setAddDeviceError(errText);
        return;
      }

      const qrRes = await fetch(`https://motor-monitoring-website-1.onrender.com/device/${newDeviceId}/qr`);
      const qrData = await qrRes.json();

      setGeneratedQr(qrData.qrImage);
      setGeneratedUrl(qrData.dashboardUrl);
      setAddDeviceError(null);
    } catch (err) {
      console.log(err);
      setAddDeviceError('Server error while adding device');
    }
  };

  // Status checkers
  const getRpmStatus = () => {
    if (rpm === null) return 'healthy';
    if (rpm === 0) return 'fault';
    if (rpm < 1200 || rpm > 1600) return 'warning';
    return 'healthy';
  };

  const getTempStatus = () => {
    if (temperature === null) return 'healthy';
    if (temperature >= 75) return 'fault';
    if (temperature >= 62) return 'warning';
    return 'healthy';
  };

  const getVibrationStatus = () => {
    if (vibration === null) return 'healthy';
    if (vibration >= 1.5) return 'fault';
    if (vibration >= 1.0) return 'warning';
    return 'healthy';
  };

  const getSoundStatus = () => {
    if (sound === null) return 'healthy';
    if (sound >= 80) return 'fault';
    if (sound >= 65) return 'warning';
    return 'healthy';
  };

  const getPowerStatus = () => {
    if (voltages.A === null) return 'healthy';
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

            {selectedFile && !qrError && (
              <div className="file-selected-info">
                ✓ QR Selected: {selectedFile.name} {deviceId && `→ Device: ${deviceId}`}
              </div>
            )}

            {qrError && (
              <div className="file-selected-info" style={{ color: '#dc2626' }}>
                ✗ {qrError}
              </div>
            )}
          </div>

          <button
            className="btn-primary"
            onClick={navigateToDashboard}
            disabled={!deviceId}
            title={!deviceId ? "Please upload a valid device QR code first" : ""}
          >
            Go to Dashboard
          </button>

          {/* NEW: Link to Add Device page */}
          <button
            className="btn-back"
            style={{ marginTop: '14px' }}
            onClick={navigateToAddDevice}
          >
            + Register New Device / Generate QR
          </button>
        </div>
      )}

      {/* NEW PAGE: ADD DEVICE / GENERATE QR */}
      {currentPage === 'addDevice' && (
        <div className="landing-page">
          <h1 className="landing-title">Register New Device</h1>

          <div className="upload-container">
            <input
              placeholder="Device ID (e.g. MOTOR-001)"
              value={newDeviceId}
              onChange={e => setNewDeviceId(e.target.value)}
              style={{ marginBottom: '10px', padding: '8px', width: '100%' }}
            />
            <input
              placeholder="Device Name"
              value={newDeviceName}
              onChange={e => setNewDeviceName(e.target.value)}
              style={{ marginBottom: '10px', padding: '8px', width: '100%' }}
            />
            <input
              placeholder="Location"
              value={newDeviceLocation}
              onChange={e => setNewDeviceLocation(e.target.value)}
              style={{ marginBottom: '10px', padding: '8px', width: '100%' }}
            />

            <button className="btn-primary" onClick={handleAddDevice}>
              Add Device & Generate QR
            </button>

            {addDeviceError && (
              <div className="file-selected-info" style={{ color: '#dc2626' }}>
                ✗ {addDeviceError}
              </div>
            )}

            {generatedQr && (
              <div className="file-selected-info">
                <img src={generatedQr} alt="Device QR" style={{ marginTop: '14px', width: '200px' }} />
                <p>{generatedUrl}</p>
                <a href={generatedQr} download={`${newDeviceId}-qr.png`}>Download QR</a>
              </div>
            )}
          </div>

          <button className="btn-back" onClick={navigateToLanding}>
            ← Back to Upload
          </button>
        </div>
      )}

      {/* PAGE 2: DASHBOARD PAGE */}
      {currentPage === 'dashboard' && (
        <div className="dashboard-page">
          <header className="dashboard-header">
            <h1 className="dashboard-title">Motor Monitoring Dashboard — {deviceId}</h1>
            <button className="btn-back" onClick={navigateToLanding}>
              ← Back to Upload
            </button>
          </header>

          <div className="dashboard-grid">
            <div className="sensor-card">
              <div className="sensor-label">RPM (A3144)</div>
              <div className="sensor-value">{rpm ?? '--'} RPM</div>
              <div className="sensor-meta">Hall speed sensor reading</div>
              <span className={`status-badge status-${getRpmStatus()}`}>
                {getRpmStatus().toUpperCase()}
              </span>
            </div>

            <div className="sensor-card">
              <div className="sensor-label">Temperature (DS18B20)</div>
              <div className="sensor-value">{temperature ?? '--'} °C</div>
              <div className="sensor-meta">Stator casing thermometer</div>
              <span className={`status-badge status-${getTempStatus()}`}>
                {getTempStatus().toUpperCase()}
              </span>
            </div>

            <div className="sensor-card">
              <div className="sensor-label">Vibration (KX134)</div>
              <div className="sensor-value">{vibration ?? '--'} g</div>
              <div className="sensor-meta">3-axis accelerometer output</div>
              <span className={`status-badge status-${getVibrationStatus()}`}>
                {getVibrationStatus().toUpperCase()}
              </span>
            </div>

            <div className="sensor-card">
              <div className="sensor-label">Sound Level (INMP441)</div>
              <div className="sensor-value">{sound ?? '--'} dB</div>
              <div className="sensor-meta">MEMS microphone amplitude</div>
              <span className={`status-badge status-${getSoundStatus()}`}>
                {getSoundStatus().toUpperCase()}
              </span>
            </div>

            <div className="sensor-card" style={{ gridColumn: 'span 1' }}>
              <div className="sensor-label">Power System (PZEM004T ×3)</div>
              <div style={{ marginTop: '10px' }}>
                <div className="voltage-row">
                  <span className="voltage-phase" style={{ color: '#dc2626' }}>Phase A (R)</span>
                  <span className="voltage-val">{voltages.A ?? '--'} V</span>
                </div>
                <div className="voltage-row">
                  <span className="voltage-phase" style={{ color: '#d97706' }}>Phase B (Y)</span>
                  <span className="voltage-val">{voltages.B ?? '--'} V</span>
                </div>
                <div className="voltage-row">
                  <span className="voltage-phase" style={{ color: '#2563eb' }}>Phase C (B)</span>
                  <span className="voltage-val">{voltages.C ?? '--'} V</span>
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