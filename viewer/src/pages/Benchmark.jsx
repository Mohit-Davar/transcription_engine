import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:8000/benchmark';

const MODELS = [
  { id: 'whisper', name: 'OpenAI: Whisper (Local)', provider: 'OpenAI' },
  { id: 'openai', name: 'OpenAI: Whisper API', provider: 'OpenAI' },
  { id: 'deepgram', name: 'Deepgram: Nova-2', provider: 'Deepgram' },
  { id: 'gemini', name: 'Google: Gemini 1.5 Flash', provider: 'Google' },
  { id: 'sarvam', name: 'Sarvam AI: Saaras v3', provider: 'Sarvam' },
  { id: 'smallestai', name: 'Smallest AI: Pulse', provider: 'SmallestAI' },
  { id: 'cohere', name: 'Cohere: Command R', provider: 'Cohere' },
  { id: 'liquid', name: 'Liquid AI: LFM 2.5', provider: 'Liquid' },
];

function Benchmark() {
  const [url, setUrl] = useState('');
  const [selectedModels, setSelectedModels] = useState(['openai', 'gemini']);
  const [taskId, setTaskId] = useState(null);
  const [status, setStatus] = useState(null); 
  const [results, setResults] = useState(null);
  const [videoInfo, setVideoInfo] = useState(null);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (url && (url.includes('youtube.com') || url.includes('youtu.be'))) {
        fetchVideoInfo(url);
      } else {
        setVideoInfo(null);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [url]);

  const fetchVideoInfo = async (videoUrl) => {
    setIsChecking(true);
    setVideoInfo(null);
    try {
      const resp = await fetch(`${API_BASE}/info?url=${encodeURIComponent(videoUrl)}`);
      const data = await resp.json();
      setVideoInfo(data);
    } catch (err) {
      console.error('Info fetch failed:', err);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    let interval;
    if (taskId && status === 'processing') {
      interval = setInterval(checkStatus, 2000);
    }
    return () => clearInterval(interval);
  }, [taskId, status]);

  const checkStatus = async () => {
    try {
      const resp = await fetch(`${API_BASE}/status/${taskId}`);
      const data = await resp.json();
      if (data.status === 'completed') {
        setStatus('completed');
        setResults(data.results);
      } else if (data.status === 'failed') {
        setStatus('failed');
      }
    } catch (err) {
      console.error('Polling error:', err);
    }
  };

  const startBenchmark = async () => {
    if (!url) return;
    setStatus('processing');
    setResults(null);
    try {
      const resp = await fetch(`${API_BASE}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ youtube_url: url, services: selectedModels })
      });
      const data = await resp.json();
      setTaskId(data.task_id);
    } catch (err) {
      setStatus('failed');
    }
  };

  const toggleModel = (id) => {
    setSelectedModels(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  return (
    <div className="benchmark-container">
      <h1 className="page-title">Benchmarks</h1>

      <div className="form-group">
        <label>YouTube Source</label>
        <div className="input-container">
          <input 
            type="text" 
            placeholder="Paste URL..." 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={status === 'processing'}
          />
          <button 
            className="gold-btn" 
            onClick={startBenchmark}
            disabled={status === 'processing' || !url || selectedModels.length === 0 || isChecking}
          >
            {status === 'processing' ? 'Comparing...' : 'Run Comparison'}
          </button>
        </div>
        
        {isChecking && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>Analyzing source metadata...</div>}
        
        {videoInfo && (
          <div className="status-box" style={{ marginTop: '1rem', borderStyle: 'dashed' }}>
             <p style={{ color: videoInfo.has_manual_captions ? 'var(--accent-color)' : 'var(--text-secondary)' }}>
                {videoInfo.has_manual_captions 
                  ? "✓ Verified Manual Captions Available" 
                  : "⚠ Only Auto-generated Captions Found (Lower accuracy for metrics)"}
             </p>
          </div>
        )}
      </div>

      <div className="form-group">
        <label>Select Models</label>
        <div className="model-selector">
          {MODELS.map(model => (
            <div 
              key={model.id} 
              className={`chip ${selectedModels.includes(model.id) ? 'active' : ''}`}
              onClick={() => status !== 'processing' && toggleModel(model.id)}
            >
              {model.name}
            </div>
          ))}
        </div>
      </div>

      {status === 'processing' && (
        <div className="status-box">
          <div className="loader"></div>
          <p style={{ marginTop: '1.5rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.8rem' }}>Processing model outputs...</p>
        </div>
      )}

      {results && (
        <div className="results-view" style={{ animation: 'fadeIn 0.5s ease' }}>
          <h2 style={{ marginBottom: '2.5rem', textAlign: 'center' }}>Benchmark Results: {results.title}</h2>
          
          <div className="stats-grid">
            {Object.entries(results.runs).map(([name, data]) => (
              <div key={name} className="stat-card">
                <div className="model-name">{MODELS.find(m => m.id === name)?.name || name}</div>
                {data.error ? (
                  <div style={{ color: 'var(--error)' }}>Processing Failed</div>
                ) : (
                  <>
                    <div className="stat-value" style={{ color: 'var(--accent-color)' }}>
                      {(data.wer * 100).toFixed(1)}%
                    </div>
                    <div className="stat-label">Word Error Rate</div>
                    <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
                       <div>
                          <div className="stat-label">Latency</div>
                          <div style={{ fontWeight: 600 }}>{data.duration}s</div>
                       </div>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Provider</th>
                <th>WER</th>
                <th>CER</th>
                <th>Processing Time</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(results.runs).map(([name, data]) => (
                <tr key={name}>
                  <td style={{ fontWeight: 600 }}>{MODELS.find(m => m.id === name)?.name || name}</td>
                  <td>{data.error ? '-' : `${(data.wer * 100).toFixed(2)}%`}</td>
                  <td>{data.error ? '-' : `${(data.cer * 100).toFixed(2)}%`}</td>
                  <td>{data.error ? '-' : `${data.duration}s`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Benchmark;
