import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:8000/benchmark';

const MODELS = [
  { id: 'whisper', name: 'OpenAI: Whisper (Local)', provider: 'OpenAI' },
  { id: 'openai', name: 'OpenAI: Whisper API', provider: 'OpenAI' },
  { id: 'deepgram', name: 'Deepgram: Nova-2', provider: 'Deepgram' },
  { id: 'gemini', name: 'Google: Gemini 2 Flash', provider: 'Google' },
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
  const [showDiff, setShowDiff] = useState(null);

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
            {Object.entries(results.runs).map(([serviceId, data]) => (
              <div key={serviceId} className="stat-card">
                <div className="model-name">{MODELS.find(m => m.id === serviceId)?.name || serviceId}</div>
                {data.error ? (
                  <div style={{ color: 'var(--error)' }}>Processing Failed</div>
                ) : (
                  <>
                    <div className="stat-value" style={{ color: 'var(--accent-color)' }}>
                      {(data.wer * 100).toFixed(1)}%
                    </div>
                    <div className="stat-label">Word Error Rate</div>
                    
                    {data.breakdown && (
                      <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
                        <div>
                          <div style={{ color: '#fff', fontSize: '0.9rem' }}>{data.breakdown.substitutions}</div>
                          <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#666' }}>Sub</div>
                        </div>
                        <div>
                          <div style={{ color: '#fff', fontSize: '0.9rem' }}>{data.breakdown.deletions}</div>
                          <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#666' }}>Del</div>
                        </div>
                        <div>
                          <div style={{ color: '#fff', fontSize: '0.9rem' }}>{data.breakdown.insertions}</div>
                          <div style={{ fontSize: '0.6rem', textTransform: 'uppercase', color: '#666' }}>Ins</div>
                        </div>
                      </div>
                    )}

                    <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                       <div>
                          <div className="stat-label">Speed</div>
                          <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>{data.duration}s</div>
                       </div>
                       <button 
                         className="gold-btn" 
                         style={{ padding: '0.4rem 0.8rem', fontSize: '0.7rem' }}
                         onClick={() => setShowDiff(showDiff === serviceId ? null : serviceId)}
                       >
                         {showDiff === serviceId ? 'Hide Text' : 'View Text'}
                       </button>
                    </div>

                    {showDiff === serviceId && data.breakdown?.alignment_blocks && (
                      <div className="transcript-comparison" style={{ 
                        marginTop: '1.5rem', 
                        padding: '1.5rem', 
                        background: '#0a0a0a', 
                        borderRadius: '12px', 
                        border: '1px solid var(--border-color)',
                        maxHeight: '700px',
                        overflowY: 'auto',
                        textAlign: 'left'
                      }}>
                        <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', fontSize: '0.7rem' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><i style={{ width: 8, height: 8, background: '#ff6b6b', borderRadius: '2px' }}></i> Sub/Del</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><i style={{ width: 8, height: 8, background: '#a4ffa4', borderRadius: '2px' }}></i> Insertion</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><i style={{ width: 8, height: 8, background: '#ccc', borderRadius: '2px' }}></i> Match</span>
                        </div>

                        {data.breakdown.alignment_blocks.map((block, blockIdx) => (
                          <div key={blockIdx} style={{ 
                            marginBottom: '2rem', 
                            padding: '1rem', 
                            background: '#111', 
                            borderRadius: '8px', 
                            borderLeft: '3px solid var(--accent-color)',
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '1rem 0.5rem'
                          }}>
                            {block.map((segment, segIdx) => {
                              let subColor = 'transparent';
                              let marker = '';
                              let refColor = '#888';
                              let hypColor = '#fff';

                              if (segment.type === 'substitute') {
                                subColor = 'rgba(255, 215, 0, 0.1)';
                                marker = 'SUB';
                                refColor = '#ffa4a4';
                                hypColor = '#ffd700';
                              } else if (segment.type === 'delete') {
                                marker = 'DEL';
                                refColor = '#ff6b6b';
                                hypColor = '#333';
                              } else if (segment.type === 'insert') {
                                marker = 'INS';
                                refColor = '#333';
                                hypColor = '#a4ffa4';
                              }

                              return (
                                <div key={segIdx} style={{ 
                                  display: 'flex', 
                                  flexDirection: 'column', 
                                  minWidth: '70px', 
                                  padding: '4px',
                                  borderRadius: '4px',
                                  background: subColor,
                                  fontSize: '0.85rem'
                                }}>
                                  <div style={{ color: refColor, fontWeight: 500, borderBottom: '1px solid #222', paddingBottom: '2px', marginBottom: '2px', whiteSpace: 'nowrap', textDecoration: segment.type === 'delete' ? 'line-through' : 'none' }}>
                                    {segment.ref || '[***]'}
                                  </div>
                                  <div style={{ color: hypColor, fontWeight: 600, whiteSpace: 'nowrap' }}>
                                    {segment.hyp || '[***]'}
                                  </div>
                                  {marker && (
                                    <div style={{ fontSize: '0.6rem', color: 'var(--accent-color)', marginTop: '2px', fontWeight: 'bold' }}>
                                      {marker}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </div>
                    )}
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

          <div className="status-box" style={{ marginTop: '4rem', textAlign: 'left', borderStyle: 'solid', borderColor: 'var(--border-color)' }}>
            <h3 style={{ color: 'var(--accent-color)', marginBottom: '1rem', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Calculation Methodology</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              Word Error Rate (WER) is calculated by aligning the model output with the manual ground truth (reference). 
              The formula used is:
            </p>
            <div style={{ background: '#000', padding: '1rem', borderRadius: '4px', textAlign: 'center', fontFamily: 'monospace', marginBottom: '1rem', border: '1px solid var(--border-color)' }}>
              WER = (Substitutions + Deletions + Insertions) / Total Reference Words
            </div>
            <ul style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '1.2rem' }}>
              <li style={{ marginBottom: '0.5rem' }}><strong>Substitutions:</strong> Words that were incorrectly transcribed (e.g. "cat" instead of "bat").</li>
              <li style={{ marginBottom: '0.5rem' }}><strong>Deletions:</strong> Words that were missed from the ground truth.</li>
              <li style={{ marginBottom: '0.5rem' }}><strong>Insertions:</strong> Hallucinated words that were not in the ground truth.</li>
              <li><strong>Hits:</strong> Perfectly matched words.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

export default Benchmark;
